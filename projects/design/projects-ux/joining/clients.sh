# usage: clients.sh <plain|new-oid> <port>. Needs, in $TMPDIR/join: server2.ts (server.ts here), clients/jj/jj, clients/node_modules/isomorphic-git.
MODE=$1; P=$2; R=$TMPDIR/join/w-seen; rm -rf $R; mkdir -p $R; cd $R
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@t.invalid GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@t.invalid GIT_TERMINAL_PROMPT=0 JJ_CONFIG=$R/jj.toml
printf '[user]\nname="t"\nemail="t@t.invalid"\n[ui]\npaginate="never"\ncolor="never"\n' > jj.toml
git init -q --bare -b main real.git; git clone -q real.git seed 2>/dev/null; (cd seed; echo 1 > code; git add .; git commit -qm code1; git push -q origin main)
git clone -q real.git bot
say(){ (cd $R/bot; git pull -q --ff-only; mkdir -p issues; echo "$1" > issues/$1.md; git add .; git commit -qm "Comment $1"; git push -q origin main; git rev-parse HEAD >> $R/marks; cd $R; ); }
code(){ echo "$1" >> code; git commit -qam "$1"; }
node $TMPDIR/join/server2.ts $R $MODE $P & S=$!; trap "kill $S" EXIT; while [ ! -f up ]; do sleep .1; done
V(){ echo http://$1:x@127.0.0.1:$P/real.git; }; U=$(V a)
t(){ echo; echo "## $*"; }
end(){ git -C $R/real.git ls-tree -r --name-only main | tr '\n' ' '; echo; }
git clone -q $U a; cd a
t "git, comment landed, never fetched"; say a1; code c2; git push origin main 2>&1 | grep -v '^To'; git status -sb | head -1
t "git, again without pulling"; code c3; git push origin main 2>&1 | grep -v '^To'
t "git, fetched the comment but not merged (an editor's autofetch)"; say a2; git fetch -q; code c4; git push origin main 2>&1 | grep -v '^To'
t "... and after the pull git asks for"; git pull -q --rebase; git push origin main 2>&1 | grep -v "^To"
t "git pull --ff-only, then push"; git pull --ff-only 2>&1 | tail -1; code c5; git push origin main 2>&1 | grep -v '^To'
t "git fetch; what does it look like"; git fetch 2>&1 | tail -1; git status -sb | head -1
t "git pull --rebase with a local commit, then push"; code c6; git pull -q --rebase 2>&1 | tail -1; git push origin main 2>&1 | grep -v '^To'
t "git, someone else's code really is ahead"; git clone -q $(V o) $R/o; (cd $R/o; git config user.name o; echo x > other; git add .; git commit -qm other; git push -q origin main 2>&1); code c7; git push origin main 2>&1 | grep -E 'rejected|->' ; git pull -q --rebase; git push origin main 2>&1 | grep -E 'rejected|->'
t "git --force-with-lease, comment fetched"; say a3; git fetch -q; git commit -q --amend -m c7b; git push --force-with-lease origin main 2>&1 | grep -E 'rejected|->'
t "shallow clone, then push"; git clone -q --depth 1 $(V sh) $R/sh; (cd $R/sh; say a4; code c8; git push origin main 2>&1 | grep -E 'rejected|->|rror')
t "the same shallow clone, again after another comment"; say a4b; (cd $R/sh; code c9; git push origin main 2>&1 | grep -E 'rejected|->|rror')
end
JJ=$TMPDIR/join/clients/jj/jj
t "jj, never fetched the comment"; $JJ --quiet git clone --colocate $(V j) $R/j 2>&1 | tail -2; cd $R/j; say a5; echo j1 > jf; $JJ --quiet commit -m j1; $JJ --quiet bookmark set main -r @- ; $JJ git push --bookmark main 2>&1 | tail -4
t "jj, again without fetching"; echo j2 > jf; $JJ --quiet commit -m j2; $JJ --quiet bookmark set main -r @-; $JJ git push --bookmark main 2>&1 | tail -4
t "jj, fetched the comment and built on it"; say a6; $JJ git fetch 2>&1 | tail -2; $JJ --quiet new main@origin 2>&1; echo j3 > jf; $JJ --quiet commit -m j3; $JJ --quiet bookmark set -B main -r @- ; $JJ git push --bookmark main 2>&1 | tail -5
t "jj, fetch and try that again"; $JJ git fetch 2>&1 | tail -2;  $JJ git push --bookmark main 2>&1 | tail -5
t "isomorphic-git, never fetched, then again"; git clone -q $(V i) $R/i; say a7; cd $R/i; cat > $TMPDIR/join/clients/iso.cjs <<'J'
const git=require("isomorphic-git"),http=require("isomorphic-git/http/node"),fs=require("fs");const [dir,url]=process.argv.slice(2);
const u=new URL(url);git.push({fs,http,dir,url:u.origin+u.pathname,onAuth:()=>({username:u.username,password:"x"}),remote:"origin",ref:"main"}).then(r=>console.log(JSON.stringify(r)),e=>console.log("ERR",e.code,e.message));
J
code i1; node $TMPDIR/join/clients/iso.cjs $R/i $(V i); code i2; node $TMPDIR/join/clients/iso.cjs $R/i $(V i)
t "log"; cd $R; git -C real.git log --first-parent --oneline main | cut -c1-60 | head -40; git -C real.git fsck 2>&1 | grep -v dangling; end; git -C real.git rev-list --count main; git -C real.git show main:code | tr '\n' ' '
