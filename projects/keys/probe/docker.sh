#!/bin/bash
# The probe in Docker here: docker build -t keys-probe:dev . && ./docker.sh
cd "$(dirname "$0")" || exit 1
N=keys-probe-$$; W=$(mktemp -d "${TMPDIR:-/tmp}/keys.XXXX")
trap 'docker rm -f $N-door $N >/dev/null 2>&1; docker network rm $N >/dev/null 2>&1; rm -rf "$W"' EXIT
openssl req -x509 -newkey rsa:2048 -nodes -days 2 -subj "/CN=made-up authority" -keyout "$W/ca.key" -out "$W/ca.crt" -addext "basicConstraints=critical,CA:TRUE" -addext "keyUsage=critical,keyCertSign" 2>/dev/null
openssl req -newkey rsa:2048 -nodes -subj "/CN=door" -keyout "$W/srv.key" -out "$W/srv.csr" 2>/dev/null
printf 'subjectAltName=DNS:www.example.com,DNS:api.cloudflare.com\nbasicConstraints=CA:FALSE\nextendedKeyUsage=serverAuth\nsubjectKeyIdentifier=hash\nauthorityKeyIdentifier=keyid\n' > "$W/ext"
openssl x509 -req -days 2 -in "$W/srv.csr" -CA "$W/ca.crt" -CAkey "$W/ca.key" -CAcreateserial -extfile "$W/ext" -out "$W/srv.crt" 2>/dev/null
chmod a+r "$W"/*
docker network create "$N" >/dev/null
docker run -d --name "$N-door" --network "$N" --network-alias www.example.com --network-alias api.cloudflare.com -e CHALLENGE="${CHALLENGE:-1}" -v "$W:/w:ro" -v "$PWD:/p:ro" node:24-trixie-slim node /p/docker-door.ts >/dev/null
sleep 2
run() { echo "== $1"; shift; docker run --rm --name "$N" --network "$N" -v "$W/ca.crt:/etc/cloudflare/certs/cloudflare-containers-ca.crt:ro" -v "$PWD:/p:ro" --entrypoint bash "$@"; }
[ -n "$ONLY" ] || run "nothing added" keys-probe:dev /probe/tools.sh
[ -n "$ONLY" ] || run "system store" keys-probe:dev /probe/trust.sh bash /probe/tools.sh
run "system store and variables" -e BUNDLE=1 keys-probe:dev /probe/trust.sh bash /probe/tools.sh
docker logs "$N-door" 2>&1 | grep -v ready | awk '{print $1,$2,$3,$4,$5}' | sort | uniq -c
