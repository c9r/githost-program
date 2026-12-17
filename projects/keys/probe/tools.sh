#!/bin/bash
# Which programs get through an intercepted HTTPS connection, sending a made-up key.
# Run inside a container whose calls to $HOST and api.cloudflare.com are answered by door.ts's `answer`.
# Prints one line each: ok|FAIL <tool> <what it said when it failed>. Every answer holds "door-ok" only
# when the stand-in arrived where it belongs.
HOST=${HOST:-www.example.com}; K=${K:-standin_made_up_key}
cd "$(mktemp -d)" || exit 1
# WANT: what proves the answer got through, where a program's own errors could say door-ok.
t() { local name=$1; shift; local out; out=$(timeout 25 bash -c "$*" 2>&1 </dev/null)
  if grep -q -- "${WANT:-door-ok}" <<<"$out"; then echo "ok    $name"; else echo "FAIL  $name  $(tr '\n' ' ' <<<"$out" | tail -c 260)"; fi; }
export HOST K
t curl            'curl -sS -H "Authorization: Bearer $K" https://$HOST/v1/me'
t wget            'wget -qO- --header="Authorization: Bearer $K" https://$HOST/v1/me'
t git-header      'git -c http.extraHeader="Authorization: Bearer $K" ls-remote https://$HOST/repo.git'
printf '#!/bin/sh\ncase "$1" in User*) echo x;; *) echo "$K";; esac\n' > ask; chmod +x ask
t git-password    'GIT_ASKPASS=$PWD/ask git ls-remote https://$HOST/repo.git'
t git-in-url      'git ls-remote https://x:$K@$HOST/repo.git'
t node-fetch      'node -e "fetch(\"https://$HOST/v1/me\",{headers:{authorization:\"Bearer $K\"}}).then(r=>r.text()).then(console.log)"'
t node-https      'node -e "require(\"https\").get(\"https://$HOST/v1/me\",{headers:{authorization:\"Bearer $K\"}},r=>r.pipe(process.stdout))"'
echo "//$HOST/npm/:_authToken=\${K}" > .npmrc
t npm             'npm whoami --registry=https://$HOST/npm/'
t python-urllib   'python3 -c "import urllib.request as u;print(u.urlopen(u.Request(\"https://$HOST/v1/me\",headers={\"Authorization\":\"Bearer $K\"})).read())"'
t python-requests '/probe/venv/bin/python -c "import requests;print(requests.get(\"https://$HOST/v1/me\",headers={\"Authorization\":\"Bearer $K\"}).text)"'
t python-httpx    '/probe/venv/bin/python -c "import httpx;print(httpx.get(\"https://$HOST/v1/me\",headers={\"Authorization\":\"Bearer $K\"}).text)"'
t python-aiohttp  '/probe/venv/bin/python -c "
import aiohttp,asyncio
async def m():
  async with aiohttp.ClientSession() as s:
    async with s.get(\"https://$HOST/v1/me\",headers={\"Authorization\":\"Bearer $K\"}) as r: print(await r.text())
asyncio.run(m())"'
WANT='1\.2\.3' t pip             '/probe/venv/bin/pip index versions door-ok --index-url https://x:$K@$HOST/simple/'
WANT='door-ok==1\.2\.3' t uv              'uv pip install --dry-run --python /probe/venv/bin/python --index-url https://x:$K@$HOST/simple/ door-ok; true'
t gh              'GH_HOST=$HOST GH_ENTERPRISE_TOKEN=$K gh api v1/me'
t bun             'bun -e "console.log(await (await fetch(\"https://$HOST/v1/me\",{headers:{authorization:\"Bearer $K\"}})).text())"'
t deno            'deno eval "console.log(await (await fetch(\"https://$HOST/v1/me\",{headers:{authorization:\"Bearer $K\"}})).text())"'
t wrangler        'CLOUDFLARE_API_TOKEN=$K CLOUDFLARE_ACCOUNT_ID=0123456789abcdef0123456789abcdef WRANGLER_SEND_METRICS=false wrangler whoami'
