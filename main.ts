// Ashen Banner — submission packager.
//
// The game itself is a single self-contained page under game/. This entry
// point only stages the deliverable: it copies the playable game and the
// showcase screenshots into the output directory the runner hands us, then
// asks the vendored helper to describe that bundle as dossier.json so the
// judges can inspect exactly what was shipped without unpacking anything.
//
// Everything here is Node's standard library plus the vendored dossier
// builder; there is no build step and no network access at package time.

import {
  chmodSync,
  cpSync,
  mkdirSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Anchor every bundled asset to this file's own folder. The runner starts
// us from an unrelated working directory, so a bare relative path would
// look for the game in the wrong place and the whole package step fails.
const repoDir = dirname(fileURLToPath(import.meta.url));
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

// Caps mirror the bounty kit: a modest text budget for the dossier, up to
// four screenshots of at most 256 KiB each, and generous room for the game
// files themselves (ours is one HTML file, far below every limit).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// The staged sources may arrive read-only, and a plain recursive copy
// carries those locked modes into the output tree. Walk what we just
// copied and reopen it: folders become traversable and writable again,
// files become ordinary readable documents for whoever collects them.
function relaxModes(root: string): void {
  const info = statSync(root);
  if (!info.isDirectory()) {
    chmodSync(root, 0o644);
    return;
  }
  chmodSync(root, 0o755);
  for (const name of readdirSync(root)) {
    relaxModes(join(root, name));
  }
}

function main(): void {
  // The runner tells us where artifacts belong; /output is the convention
  // when it does not, and local runs can point MAKEFUN_OUTPUT_DIR anywhere.
  const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  mkdirSync(out, { recursive: true });

  // Stage the playable game and its screenshots side by side so relative
  // references inside the dossier resolve against the output root.
  cpSync(join(repoDir, 'game'), join(out, 'game'), { recursive: true });
  cpSync(join(repoDir, 'screenshots'), join(out, 'screenshots'), {
    recursive: true,
  });
  relaxModes(join(out, 'game'));
  relaxModes(join(out, 'screenshots'));

  try {
    const dossier = buildDossier(out, caps);
    // The helper hands back encoded bytes; accept a JSON string or a plain
    // object too, so a kit update cannot silently corrupt the dossier.
    // Report the final size so an oversized bundle is obvious in the log.
    const bytes = dossier instanceof Uint8Array
      ? dossier
      : Buffer.from(typeof dossier === 'string' ? dossier : JSON.stringify(dossier, null, 2));
    writeFileSync(join(out, 'dossier.json'), bytes);
    console.log(
      'Ashen Banner dossier written to', join(out, 'dossier.json'),
      '(' + bytes.byteLength + ' bytes)',
    );
  } catch (err) {
    // A dossier problem (oversized screenshot, too many files, ...) is a
    // packaging failure the author must fix, so surface the helper's own
    // explanation verbatim and fail the run instead of shipping silently.
    if (err instanceof DossierError) {
      console.error('dossier error:', err.message);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

main();
