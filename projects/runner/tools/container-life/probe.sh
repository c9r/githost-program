#!/bin/sh
# Writes down its own life through http://gateway.internal, which the Worker answers and keeps outside
# the container: a beat each second, a long poll held like githostd's `take`, and every signal.
# ONTERM=stay goes on after SIGTERM, so the last beat says when it was really killed.
BOOT=$(head -c 6 /dev/urandom | od -An -tx1 | tr -d ' \n')
G=http://gateway.internal
say() { curl -s -m 10 -o /dev/null -X POST "$G/event?boot=$BOOT&kind=$1&detail=$2"; }
say boot "image$IMAGE_VERSION"

# A process of its own session, as Claude Code is beside githostd: does it hear SIGTERM too?
setsid sh -c '
  trap "curl -s -m 10 -o /dev/null -X POST \"'$G'/event?boot='$BOOT'&kind=term-other&detail=\"" TERM
  while :; do sleep 1; done' &

# The long poll: what breaks it, and how long until one works again.
(
  trap '' TERM
  bad=0
  while :; do
    s=$(date +%s)
    code=$(curl -s -m 40 -o /dev/null -w '%{http_code}:%{exitcode}' "$G/wait?s=25")
    if [ "$code" != "200:0" ]; then
      [ $bad = 0 ] && since=$s; bad=$((bad+1)); last=$code; sleep 1
    elif [ $bad != 0 ]; then
      say poll-failed "$bad-tries,$last,after$(($(date +%s)-since))s"; bad=0
    fi
  done
) &

TERMED=
trap 'TERMED=1; say term ""; [ "$ONTERM" = exit ] && exit 0' TERM
n=0; bad=0
while :; do
  n=$((n+1))
  code=$(curl -s -m 5 -o /dev/null -w '%{http_code}:%{exitcode}' -X POST "$G/beat?boot=$BOOT&n=$n&t=$(date +%s)")
  if [ "$code" != "200:0" ]; then bad=$((bad+1)); last=$code
  elif [ $bad != 0 ]; then say beat-failed "$bad-times,$last"; bad=0; fi
  sleep 1 & wait $!
done
