# From platform: changes platform made in search's code

Lead lets platform change search's code when platform's work requires it. Each entry records what changed, why, and what search may want to decide.

## 2026-12-11, plat-d1: code results labeled by repository (githost proposal/plat-d1/reds dfd2da75)

**Symptom.** The web suite's axe check `landmark-unique` failed on `/search?q=toolkit&type=code`: two regions both named "Matches in README.md", the first inside `article[aria-label="atlas: README.md"]`. It failed only under load.

**What it was.** It wasn't a stale index entry. The two results were `acceptance/atlas` and its fork `critic/atlas-fork`, created by an earlier web check, with the same blob at the same commit. I confirmed it by waiting for the fork's index in the suite and dumping `/api/v3/search/code?q=toolkit`, which then returns both. The fork is indexed `INDEX_DELAY_S` (10 s) after its `repository created` event. At low load the suite reaches the search check before then, so only atlas is listed. Under load the suite runs slower, the fork is in the results, and the regions collide. The manifests, segments and the engine's shadowing were correct, and nothing needed deduping. Two results for the same (repo, path) never appeared.

**Change.**
- `apps/web/src/pages/search/index.astro`: each code result's article is labeled `${full_name}: ${path}`, and its region `Matches in ${full_name}/${path}`. Before, they were `${name}` and the path alone, which also collide for two repositories with the same name under different owners.
- `tests/web/run.mjs`: the code-search check also waits for `critic/atlas-fork`'s index, so it always sees both results, and checks both labels.

**For search to decide.** GitHub's code search, as I understand it, leaves forks out unless asked (`fork:true`), and githost's includes them. That's a product call I left alone.
