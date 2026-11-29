#!/usr/bin/env node
// Clone Electro Darna's catalogue into Palas Electro, straight from Convex (no feed key, no Cloudinary).
//
//   node scripts/import-darna.mjs            import every active product not yet cloned
//   node scripts/import-darna.mjs --limit 20 import at most 20 (pilot)
//
// 1. Reads Electro Darna PRODUCTION read-only: `npx convex run catalogShare:list --prod`, run in ../electro-darna
//    with that project's own CLI login. Nothing is written there. Snapshot saved in backups/darna/.
// 2. Writes to Palas only through `electrodarna:importItems` (deploy key from .env.local). Photos are copied
//    into Palas's Convex file storage. Already-cloned products are skipped, so the script can be re-run.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const PALAS_DEPLOYMENT = "adventurous-chicken-250";
const CHUNK = 10;

const args = process.argv.slice(2);
const limit = args.includes("--limit") ? Number(args[args.indexOf("--limit") + 1]) : Infinity;

const env = readFileSync(".env.local", "utf8");
const deployKey = (env.match(/^CONVEX_DEPLOY_KEY=['"]?([^'"\n#]+)/m) ?? [])[1]?.trim();
if (!deployKey?.includes(PALAS_DEPLOYMENT)) {
  console.error(`Refusing to run: .env.local must hold the deploy key of ${PALAS_DEPLOYMENT}.`);
  process.exit(1);
}

const run = (cwd, extraEnv, ...a) => {
  const childEnv = { ...process.env, ...extraEnv };
  if (!extraEnv.CONVEX_DEPLOY_KEY) delete childEnv.CONVEX_DEPLOY_KEY;
  return execFileSync("npx", ["convex", ...a], { cwd, encoding: "utf8", maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"], env: childEnv });
};

console.log("Reading Electro Darna production catalogue (read-only)…");
const all = JSON.parse(run("../electro-darna", {}, "run", "catalogShare:list", "{}", "--prod"));
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
mkdirSync("backups/darna", { recursive: true });
writeFileSync(`backups/darna/${stamp}-catalogue.json`, JSON.stringify(all, null, 1));

const active = all.filter((p) => p.isActive).slice(0, limit);
console.log(`${all.length} products on Electro Darna, ${active.length} active selected. Snapshot: backups/darna/${stamp}-catalogue.json`);

const total = { created: 0, skipped: 0, images: 0, failed: [] };
for (let i = 0; i < active.length; i += CHUNK) {
  const items = active.slice(i, i + CHUNK);
  const res = JSON.parse(run(".", { CONVEX_DEPLOY_KEY: deployKey }, "run", "electrodarna:importItems", JSON.stringify({ items, status: "ACTIVE" })));
  total.created += res.created;
  total.skipped += res.skipped;
  total.images += res.images;
  total.failed.push(...res.failed);
  console.log(`  ${Math.min(i + CHUNK, active.length)}/${active.length}: +${res.created} created, ${res.skipped} skipped, ${res.images} photos${res.failed.length ? `, FAILED: ${res.failed.join("; ")}` : ""}`);
}
console.log(`Done: ${total.created} created, ${total.skipped} already cloned, ${total.images} photos copied, ${total.failed.length} failed.`);
