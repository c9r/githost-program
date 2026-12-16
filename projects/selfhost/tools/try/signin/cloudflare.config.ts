// The trial githost's sign-in provider, deployed by ../up.ts, which names its host and client.
import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./index.ts" with { type: "cf-worker" };

const { TRY_NAME = "", TRY_HOST = "" } = process.env;
export default defineConfig({
  worker: {
    name: `${TRY_NAME}-signin`,
    entrypoint,
    compatibilityDate: "2026-12-01",
    workersDev: false,
    previewUrls: false,
    domains: [`signin.${TRY_HOST}`],
    env: {
      ISSUER: bindings.text(`https://signin.${TRY_HOST}`),
      CLIENT_ID: bindings.text("githost"),
      REDIRECT: bindings.text(`https://${TRY_HOST}/signin/oidc/callback`),
      CLIENT_SECRET: bindings.secret(),
      PASSPHRASE: bindings.secret(),
      SIGNING_JWK: bindings.secret(),
    },
  },
});
