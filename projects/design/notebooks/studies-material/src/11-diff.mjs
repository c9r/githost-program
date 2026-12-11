import { layers } from "./kit.mjs";
const stone = layers({ ground: "oklch(0.925 0.009 75)", sheet: "#fff", glass: "rgb(252 250 246 / .7)" });
const B = `:root{--font-sans:"S bricolage-grotesque",sans-serif}table.code{font-size:13px!important}table.code td{line-height:20px!important}`;
const noBox = `section.file{border:0!important;border-radius:16px!important;background:oklch(0.985 0.004 75)!important;box-shadow:inset 0 0 0 1px oklch(0.9 0.006 75);overflow:hidden}section.file > :first-child{background:transparent!important;border:0!important}`;
const thread = `tr.note .thread{border:0!important;border-radius:14px!important;background:#fff!important;box-shadow:0 0 0 1px rgb(30 20 10 / .07),0 6px 20px -10px rgb(30 20 10 / .3)}tr.note .thread-reply{background:transparent!important;border:0!important}`;
const threadInset = `tr.note > td{background:oklch(0.955 0.008 75)!important}tr.note .thread{border:0!important;border-left:3px solid oklch(0.62 0.12 45)!important;border-radius:0!important;background:transparent!important}`;
export default {
  id: "11-diff", title: "11 The diff and its threads: lines vs tone; a comment lifted off the code vs set into it",
  page: "/acceptance/atlas/pull/11/files", scroll: 250, clip: { x: 150, y: 80, w: 1140, h: 520 }, cols: 2, base: stone + B,
  variants: [
    { label: "bordered file box, bordered thread (today's structure)", css: "" },
    { label: "file as a tonal well, no borders", css: noBox },
    { label: "well + thread lifted as a paper slip (shadow)", css: noBox + thread },
    { label: "well + thread set into the code (tone + edge bar)", css: noBox + threadInset },
  ],
};
