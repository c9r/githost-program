// scale-line: print "pid ppid rss footprint name" for every process this sandbox may inspect
// (its own descendants), since ps/top are setuid and refused. Build: cc -O2 -o pidrss pidrss.c
#include <libproc.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/resource.h>
int main(void) {
  int n = proc_listallpids(NULL, 0);
  pid_t *pids = calloc(n + 64, sizeof(pid_t));
  n = proc_listallpids(pids, (n + 64) * sizeof(pid_t));
  for (int i = 0; i < n; i++) {
    struct proc_bsdinfo bi;
    if (proc_pidinfo(pids[i], PROC_PIDTBSDINFO, 0, &bi, sizeof bi) != sizeof bi) continue;
    struct rusage_info_v2 ru;
    if (proc_pid_rusage(pids[i], RUSAGE_INFO_V2, (rusage_info_t *)&ru) != 0) continue;
    printf("%d %d %llu %llu %s\n", pids[i], bi.pbi_ppid, ru.ri_resident_size, ru.ri_phys_footprint, bi.pbi_name);
  }
  return 0;
}
