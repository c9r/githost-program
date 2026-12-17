# The door on Cloudflare, with made-up keys and services

*keys-door, 2026-12-15. What it found is in ../notebooks/door.md.*

githost's own swap code (the `githost` clone beside this repository, on `proposal/keys-door/1`) in front of made-up services, with
one container. Every route needs the run key, which `run.sh` makes up and keeps in `$TMPDIR/door-probe.env`.

```
docker tag <an amd64 build of ../probe/Dockerfile> keys-probe:amd64
./run.sh deploy                       # signs in as sh-cfdeploy wrote down; https://probe-keys-door.githost.ai
./run.sh start                        # then, a few seconds later:
./run.sh exec 'bash /probe/tools.sh'  # a shell in the container, as an agent would have
./run.sh 'take?of=NPM_TOKEN'          # take a key away; give?of= puts it back
./run.sh 'list?of=log'                # what went through the door
./time.sh                             # what a call costs
./run.sh stop
./run.sh delete                       # then delete the container application and its image, and list them
```

Still up on 2026-12-15, for the attackers. It isn't githost: nothing of githost's is bound to it.
