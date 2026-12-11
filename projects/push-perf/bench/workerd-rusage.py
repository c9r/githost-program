#!/usr/bin/env python3
"""Stand-in for workerd (MINIFLARE_WORKERD_PATH) that runs the real one ($WORKERD_REAL) and every
second writes its CPU time so far to $WRAP_OUT.<pid> (libproc's proc_pid_rusage: the sandbox
blocks `ps`, and serve SIGKILLs the group, so an at-exit report would be lost). Signals forwarded."""
import ctypes, os, signal, subprocess, sys, threading, time
real, out = os.environ["WORKERD_REAL"], os.environ.get("WRAP_OUT", "/dev/null/x")
lib = ctypes.CDLL("/usr/lib/libproc.dylib")
class RU(ctypes.Structure):  # rusage_info_v0 (prefix)
    _fields_ = [("uuid", ctypes.c_uint8 * 16), ("user", ctypes.c_uint64), ("system", ctypes.c_uint64), ("rest", ctypes.c_uint64 * 20)]
class TI(ctypes.Structure):  # proc_taskinfo
    _fields_ = [(n, ctypes.c_uint64) for n in ("vsz", "rss", "user", "system", "tuser", "tsystem")] + [(n, ctypes.c_int32) for n in ("policy", "faults", "pageins", "cow", "msgsent", "msgrecv", "sysmach", "sysunix", "csw", "threads", "running", "prio")]
class TB(ctypes.Structure):
    _fields_ = [("numer", ctypes.c_uint32), ("denom", ctypes.c_uint32)]
tb = TB(); ctypes.CDLL("/usr/lib/libSystem.dylib").mach_timebase_info(ctypes.byref(tb))
args = sys.argv[1:]
if os.environ.get("WRAP_NO_INSPECTOR"):  # experiment: workerd without its devtools inspector
    args = [a for a in args if not a.startswith("--inspector-addr")]
p = subprocess.Popen([real] + args, pass_fds=(3,))
for s in (signal.SIGTERM, signal.SIGINT, signal.SIGHUP):
    signal.signal(s, lambda n, f: p.send_signal(n))
name = next((a.split("=")[1] for a in sys.argv if a.startswith("--socket-addr")), "?")
t0 = time.time()
def sample():
    while p.poll() is None:
        ru = RU()
        if lib.proc_pid_rusage(p.pid, 0, ctypes.byref(ru)) == 0:
            u, s = (x * tb.numer / tb.denom / 1e9 for x in (ru.user, ru.system))
            ti = TI(); lib.proc_pidinfo(p.pid, 4, ctypes.c_uint64(0), ctypes.byref(ti), ctypes.sizeof(ti))
            if out.startswith("/dev/null"): time.sleep(1); continue
            with open(f"{out}.{p.pid}", "a") as f:
                f.write(f"{time.time():.1f} workerd {p.pid} {name}: user {u:.2f} s sys {s:.2f} s, syscalls {ti.sysunix}, csw {ti.csw}, threads {ti.threads}, rss {ti.rss >> 20} MiB, after {time.time() - t0:.0f} s\n")
        time.sleep(1)
threading.Thread(target=sample, daemon=True).start()
code = p.wait()
sys.exit(code if code >= 0 else 128 - code)
