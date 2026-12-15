// The popup battery over githost's real pages, in Chromium and WebKit, desktop and phone.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { DESK, PHONE, probePopup, save, closeAll, type Eng, type PopupSpec, type View } from "./lib.ts";
const seed = JSON.parse(readFileSync(join(process.env.TMPDIR!, "audit", "seed", "seed.json"), "utf8")) as { issues?: Record<string, number>; pulls?: Record<string, number>; reviews: Record<string, number> };
const issue = `/acceptance/atlas/issues/${seed.issues?.diacritics}`;
const pull = `/acceptance/atlas/pull/${seed.reviews.reverse}`;
const MID: View = { w: 900, h: 800 };
const board = "/acceptance/orbit/projects/board";
const specs: PopupSpec[] = [
  { id: "drawer", path: "/", root: ".drawer", panel: ".drawer-panel", views: [PHONE, MID] },
  { id: "create-menu", path: "/", root: ".create-menu", panel: ".menu-panel", views: [DESK, PHONE] },
  { id: "avatar-menu", path: "/", root: ".avatar-menu", panel: ".menu-panel", views: [DESK, PHONE] },
  { id: "clone-menu", path: "/acceptance/atlas", root: ".clone-menu", panel: ".menu-panel", views: [DESK, PHONE] },
  { id: "branch-picker", path: "/acceptance/atlas", root: "details[data-bpick]", panel: ".bpick-panel", views: [DESK, PHONE] },
  { id: "board-move", path: board, root: ".board-move", panel: ".board-move-menu", views: [DESK, PHONE] },
  { id: "board-col-rename", path: board, root: ".col-edit", panel: ".col-edit-form", views: [DESK, PHONE] },
  { id: "board-add-column", path: board, root: ".board-add", panel: ".board-add-form", views: [DESK, PHONE] },
  { id: "reactions-picker", path: issue, root: ".react-more", panel: ".react-panel", views: [DESK, PHONE] },
  { id: "sidebar-edit-labels", path: issue, root: ".side-edit", panel: "form", views: [DESK, PHONE] },
  { id: "settings-pick", path: "/settings/profile", root: ".settings-pick", panel: "nav", views: [PHONE] },
  { id: "docs-contents", path: "/docs/using/pull-requests", root: ".docs-contents", panel: "nav, ul, div", views: [PHONE] },
  { id: "thread-reply", path: pull, root: ".thread-reply", panel: "form", views: [DESK] },
];
const only = process.argv[2]?.split(",");
const rows = [];
for (const s of specs.filter((s) => !only || only.includes(s.id)))
  for (const e of ["chromium", "webkit"] as Eng[])
    for (const v of s.views) {
      const r = await probePopup(e, s, v);
      console.log(JSON.stringify(r));
      rows.push(r);
    }
save(only ? `components-${only.join("_")}` : "components", rows);
await closeAll();
