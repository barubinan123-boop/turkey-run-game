// Gobble Dash — boot: find the canvas, build the game, stage a screenshot
// when the page carries ?shot=, and expose the game for debugging.
// One file, one job: wiring, no game logic.

import { Game } from './game.js'
import { stageShot } from './shots.js'

const canvas = document.getElementById('game')
const params = new URLSearchParams(window.location.search)
const shot = params.get('shot')
const seed = params.get('seed')

const game = new Game(canvas, shot)
if (seed) {
  // A seed on the URL re-rolls the farm for a fresh run.
  game.newGame(Number(seed))
}
if (shot) {
  stageShot(game, shot)
}
window.__game = game
