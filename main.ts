// Gobble Dash — the hand-in program (Node 22, standard library only).
// It takes this repository's game/ and screenshots/ and writes them to the
// grader's output directory together with the dossier the judge reads,
// built by the vendored make.fun library so the bytes match the gate's own
// rebuild exactly. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for
// /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The game itself is plain static files under game/ (game/index.html and
// its ES modules, no library, no network request) and the screenshots are
// real renders of it in a desktop browser.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildDossier } from './vendor/makefun-game.ts'

const repoRoot = fileURLToPath(new URL('.', import.meta.url))
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output'

// Start from an empty output directory so a stale file can never leak in.
rmSync(outDir, { recursive: true, force: true })
mkdirSync(outDir, { recursive: true })

function copyDir(name) {
  const from = join(repoRoot, name)
  const to = join(outDir, name)
  if (!existsSync(from)) throw new Error(`missing ${name}/ beside main.ts`)
  mkdirSync(to, { recursive: true })
  cpSync(from, to, { recursive: true })
}

copyDir('game')
copyDir('screenshots')

// The caps are the gate's own: only text_max_bytes shapes the dossier's
// bytes; the rest make this program fail exactly where the scorer would.
// Verified locally: rebuilding the dossier from the written output with
// the same caps reproduces dossier.json byte for byte.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
})
writeFileSync(join(outDir, 'dossier.json'), dossier)
console.log(`wrote ${outDir} (dossier ${Buffer.byteLength(dossier)} bytes)`)
