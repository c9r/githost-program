// A throwaway: nothing here is githost's. README.md has how to run it and how to delete it.
import { bindings, defineConfig, defineContainer, exports } from "cf/config";

const container = defineContainer({
  name: "probe-keys-door",
  schedulingPolicy: "durable-object",
  images: { probe: { dockerfile: "./Dockerfile", buildContext: "." } },
});

export default defineConfig({
  containers: [container],
  worker: {
    name: "probe-keys-door",
    compatibilityDate: "2026-12-01",
    compatibilityFlags: ["nodejs_compat", "global_fetch_strictly_public"],
    entrypoint: "worker/index.ts",
    // The sandbox agents run in reaches githost.ai and not workers.dev (sh-cfdeploy agreed to the name).
    domains: ["probe-keys-door.githost.ai"],
    workersDev: false,
    previewUrls: false,
    observability: { enabled: true },
    env: {
      RUN_KEY: bindings.secret(),
      SEED: bindings.secret(),
      OPENS: bindings.secret(),
      SEALS: bindings.secret(),
    },
    exports: {
      Probe: exports.durableObject({ storage: "sqlite", container }),
      Keys: exports.durableObject({ storage: "sqlite" }),
    },
  },
});
