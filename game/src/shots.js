// Gobble Dash — staged states for the screenshots.
// One file, one job: put the game into a real, mid-play moment (or the
// title / end screen) from a fixed seed, by running the game's own update
// code for a few scripted ticks, then freeze it so the frame holds still.
// Nothing here draws: the renderer draws the staged state like any run.

import { VIEW_W, WORLD_W } from './config.js'

const FIXED_SEED = 20261127

function scriptedTicks(game, ticks, axisFn) {
  const dt = 1 / 60
  for (let i = 0; i < ticks; i++) {
    const a = axisFn(i)
    const inMud = game.world.inMud(game.turkey.x, game.turkey.y)
    game.turkey.update(dt, a.x, a.y, false, inMud, game.world)
    const zi = game.world.zoneIndex(game.turkey.x)
    game.farmer.update(dt, game.turkey, game.world, zi)
    game.knives.update(dt, zi, game.turkey.x)
    game.time += dt
  }
  game.distance = Math.max(game.distance, game.turkey.x / 10)
  game.camX = Math.max(0, Math.min(WORLD_W - VIEW_W, game.turkey.x - VIEW_W * 0.42))
}

function stageKitchenChase(game) {
  game.newGame(FIXED_SEED)
  game.state = 'playing'
  game.turkey.reset(3400, 470)
  game.turkey.facing = 1
  game.farmer.reset(3150, 540)
  game.farmer.state = 'chase'
  game.farmer.lastSeen = { x: 3400, y: 470 }
  game.farmer.alertBubble = 1.0
  game.score = 1240
  game.time = 83
  game.distance = 298
  game.lives = 2
  game.cornEaten = 14
  game.zoneAnnounced = 2
  game.objective = 'Reach the Freedom Gate — don’t get caught!'
  // Eat the corn behind the turkey so the trail reads as progress.
  for (const c of game.world.corn) if (c.x < 3350) c.taken = true
  // Two knives already screaming across the kitchen, one more telegraphed.
  game.knives.knives.push(
    { x: 3300, y: 300, vx: -560, spin: 1.2, spinSpeed: 11 },
    { x: 2700, y: 560, vx: 560, spin: 2.4, spinSpeed: 9 },
  )
  game.knives.warnings.push({ y: 420, fromLeft: true, t: 0.6, x: 0 })
  game.knives.timer = 1.4
  // The turkey dashes right, dodging, for a short burst of real play.
  scriptedTicks(game, 25, (i) => ({ x: 1, y: i % 30 < 15 ? -0.35 : 0.35 }))
  game.turkey.dashTime = 0.12
  game.turkey.dashCooldown = 0.7
  game.frozen = true
}

function stageFarmyard(game) {
  game.newGame(FIXED_SEED)
  game.state = 'playing'
  game.turkey.reset(360, 500)
  game.farmer.reset(950, 560)
  game.farmer.patrolMin = 760
  game.farmer.patrolMax = 1140
  game.score = 120
  game.time = 24
  game.distance = 43
  game.lives = 3
  game.cornEaten = 3
  game.zoneAnnounced = 0
  for (const c of game.world.corn) if (c.x < 330) c.taken = true
  scriptedTicks(game, 12, () => ({ x: 1, y: 0 }))
  game.frozen = true
}

function stageTitle(game) {
  game.newGame(FIXED_SEED)
  game.state = 'title'
  game.best = 2480
  game.frozen = true
}

function stageEscaped(game) {
  game.newGame(FIXED_SEED)
  game.state = 'end'
  game.result = 'escaped'
  game.score = 2480
  game.time = 132
  game.distance = 372
  game.cornEaten = 19
  game.best = 2480
  game.lives = 2
  game.turkey.reset(3700, 560)
  game.farmer.reset(3400, 560)
  game.camX = WORLD_W - VIEW_W
  for (const c of game.world.corn) c.taken = true
  game.frozen = true
}

export function stageShot(game, mode) {
  if (mode === 'play') stageKitchenChase(game)
  else if (mode === 'yard') stageFarmyard(game)
  else if (mode === 'start') stageTitle(game)
  else if (mode === 'end') stageEscaped(game)
  else game.state = 'title'
}
