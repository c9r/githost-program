#!/bin/sh
# bounded.sh SECONDS CMD...: run CMD and send it SIGTERM (which gate.mjs and
# serve trap, so their children and dirs are cleaned up) after SECONDS; then
# SIGKILL 60 s later if it is still alive. SIGTERM/INT/HUP to this wrapper are
# passed on as SIGTERM. Exits with CMD's status (128+n if it died of signal n).
# Why not `perl -e 'alarm shift; exec @ARGV'`: that delivers SIGALRM, which
# gate.mjs does not trap, so it dies without cleaning up. Never TaskStop a
# gate: SIGKILL skips every trap and orphans workerd/serve/runner.
# web-review, 2026-12-10.
exec perl -e '
  my $t = shift;
  my $p = fork // die "fork: $!";
  if (!$p) { exec @ARGV or die "exec $ARGV[0]: $!" }
  my $term = sub { kill TERM => $p };
  $SIG{TERM} = $SIG{INT} = $SIG{HUP} = $term;
  $SIG{ALRM} = sub {
    print STDERR "bounded: $t s elapsed, sending SIGTERM\n";
    kill TERM => $p;
    $SIG{ALRM} = sub { kill KILL => $p };
    alarm 60;
  };
  alarm $t;
  while (waitpid($p, 0) == -1) { last unless $!{EINTR} }
  exit($? & 127 ? 128 + ($? & 127) : $? >> 8);
' "$@"
