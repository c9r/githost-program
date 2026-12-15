// rss <root pid>: every process under it, one line each: pid name resident footprint max-footprint (MiB).
#include <libproc.h>
#include <sys/resource.h>
#include <stdio.h>
#include <stdlib.h>
static void walk(int pid) {
  struct rusage_info_v4 ri;
  if (proc_pid_rusage(pid, RUSAGE_INFO_V4, (rusage_info_t *)&ri) == 0) {
    char name[256] = {0}; proc_name(pid, name, sizeof name);
    printf("%d %s %llu %llu %llu\n", pid, name, ri.ri_resident_size >> 20, ri.ri_phys_footprint >> 20, ri.ri_lifetime_max_phys_footprint >> 20);
  }
  pid_t kids[512];
  int n = proc_listchildpids(pid, kids, sizeof kids);
  for (int i = 0; i < n && i < 512; i++) if (kids[i] > 0) walk(kids[i]);
}
int main(int argc, char **argv) { walk(atoi(argv[1])); }
