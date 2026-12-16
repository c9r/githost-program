import { bindings, defineConfig, defineContainer, exports } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

const name = "githost-probe-reliable";
const probe = defineContainer({
  name,
  schedulingPolicy: "durable-object",
  images: { probe: { dockerfile: "./Dockerfile", buildContext: "." } },
});

export default defineConfig(() => ({
  worker: {
    name,
    entrypoint,
    // githost's own date (config/worker-config.ts): what keeps an object in memory depends on it.
    compatibilityDate: "2026-12-01",
    compatibilityFlags: ["nodejs_compat"],
    workersDev: false,
    previewUrls: false,
    // Under githost.ai, which is what agents here may reach; removed with the Worker.
    domains: ["reliable-probe.githost.ai"],
    exports: {
      Probe: exports.durableObject({ storage: "sqlite", container: probe }),
      Log: exports.durableObject({ storage: "sqlite" }),
    },
    env: {
      Probe: bindings.durableObject({ worker: name, exportName: "Probe" }),
      Log: bindings.durableObject({ worker: name, exportName: "Log" }),
      VERSION: bindings.text(process.env.PROBE_VERSION ?? "1"),
      PROBE_KEY: bindings.secret(),
    },
    observability: { enabled: true },
  },
  containers: [probe],
}));
