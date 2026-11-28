// Gobble Dash hand-in program (Node 22, standard library only).
//
// The game itself is the static site under game/: plain files a
// desktop browser opens offline, with no build step and no network
// request. This program hands the entry in: it copies game/ and
// screenshots/ beside this file into the output directory and writes
// dossier.json with the vendored make.fun library, exactly the
// summary the gate rebuilds and compares.
//
// Run locally to play:   node serve.ts        (then open the printed URL)
// Run the hand-in:       MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, "game"), join(outputDir, "game"), { recursive: true });
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
if (existsSync(join(repoRoot, "screenshots"))) {
  cpSync(join(repoRoot, "screenshots"), join(outputDir, "screenshots"), { recursive: true });
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
console.log(`Gobble Dash handed in: game, screenshots and dossier.json are in ${outputDir}`);
