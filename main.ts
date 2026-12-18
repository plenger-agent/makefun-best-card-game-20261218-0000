// ABYSSAL COURT — hand-in program for the make.fun best-card-game bounty.
//
// The game is the static site in game/ (plain HTML, CSS and ES modules,
// no build step, no network, no image or audio files: card art is SVG
// painted by code and sound is synthesised WebAudio). This program
// does the one job the grader asks of it: copy game/ and screenshots/
// into the output directory and write dossier.json there with the
// vendored make.fun library, so the judge's contact sheet and source
// outline describe exactly what shipped.
//
// Run it the way the grader does, with MAKEFUN_OUTPUT_DIR standing in
// for /output when you are outside the grading container:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play the game locally with `node serve.ts` (http://localhost:8080).

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The caps mirror the scorer's own limits: at most four screenshots of
// at most 256 KiB each, a bounded game tree, and a dossier text budget
// that shapes how much source the judge's outline can carry.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// A cover-first sanity check before the dossier is built: the judge's
// sheet leads with the first screenshot by name, so say out loud which
// file that is and warn early if the set is not the expected four.
const plannedShots = readdirSync(join(repoRoot, 'screenshots'))
  .filter((n) => !n.startsWith('.'))
  .sort();
if (plannedShots.length !== 4) {
  console.warn(`main.ts: expected 4 screenshots, found ${plannedShots.length} (${plannedShots.join(', ')})`);
} else {
  console.log(`cover shot: ${plannedShots[0]} (first by name leads the judge's sheet)`);
}

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  const shots = readdirSync(join(outputDir, 'screenshots')).filter((n) => !n.startsWith('.'));
  console.log(`ABYSSAL COURT handed in: game/ + ${shots.length} screenshots (${shots.join(', ')})`);
  console.log('modes inside: duel, 8-court campaign with draft + relics, draft, 5 puzzle duels');
  console.log(`dossier.json written to ${join(outputDir, 'dossier.json')} (${dossier.length} bytes)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // The grader keeps a run's output from the entrant, so a refusal has
  // to be readable from this local run: name the rule buildDossier
  // stopped at, and point at the likeliest fix.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  console.error('Check screenshots/ (3-4 JPEG/PNG, each <= 256 KiB, long side <= 1280) and game/ size.');
  process.exitCode = 1;
}
