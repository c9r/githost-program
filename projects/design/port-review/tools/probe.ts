// probe.ts <path>...: the status of each path on $PORT_BASE (or $MAIN_BASE with --main), for a quick check
// that a seeded serve answers what a comparison will render.
const args = process.argv.slice(2);
const base = args.includes("--main") ? process.env.MAIN_BASE : process.env.PORT_BASE;
for (const p of args.filter((a) => a !== "--main")) {
  const r = await fetch(`${base}${p}`, { redirect: "manual" }).catch((e: unknown) => ({ status: String(e) }));
  console.log(`${r.status} ${p}`);
}
