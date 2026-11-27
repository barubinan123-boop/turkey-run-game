// Gobble Dash — the game itself: states, the loop, collisions, scoring,
// difficulty and the rules that turn a run into a win or a catch.
// One file, one job: orchestrate the world, the actors and the renderer.

import { GAME, VIEW_H, VIEW_W, WORLD_W, ZONES } from './config.js'
import { SoundBank } from './audio.js'
import { Input } from './input.js'
import { World } from './world.js'
import { Farmer, KnifeStorm, Turkey } from './entities.js'
import { Renderer } from './render.js'

export class Game {
  constructor(canvas, shotMode) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.renderer = new Renderer(this.ctx)
    this.input = new Input(canvas)
    this.sounds = new SoundBank()
    this.shotMode = shotMode || null
    this.best = 0
    try {
      this.best = Number(localStorage.getItem('gobble-dash-best') || 0) || 0
    } catch {
      this.best = 0
    }
    this.state = 'title'
    this.time = 0
    this.score = 0
    this.distance = 0
    this.lives = GAME.startLives
    this.cornEaten = 0
    this.result = null
    this.toast = null
    this.toastTimer = 0
    this.camX = 0
    this.frozen = false // screenshot staging freezes play; render keeps animating.
    this.objective = 'Reach the Freedom Gate — don’t get caught!'
    this.newGame()
    this.lastTick = performance.now()
    requestAnimationFrame((t) => this.frame(t))
  }

  newGame(seed) {
    this.world = new World(seed ?? Math.floor(Math.random() * 1e9))
    this.turkey = new Turkey(90, 560)
    this.farmer = new Farmer(620, 560)
    this.knives = new KnifeStorm(this.world.seed)
    this.time = 0
    this.score = 0
    this.distance = 0
    this.lives = GAME.startLives
    this.cornEaten = 0
    this.result = null
    this.toast = null
    this.toastTimer = 0
    this.camX = 0
    this.zoneAnnounced = 0
    this.objective = 'Reach the Freedom Gate — don’t get caught!'
  }

  startRun() {
    this.newGame()
    this.state = 'playing'
    this.sounds.unlock()
    this.sounds.startMusic()
    this.showToast('RUN! The oven is on — reach the Freedom Gate!')
  }

  showToast(msg, seconds = 2.6) {
    this.toast = msg
    this.toastTimer = seconds
  }

  frame(now) {
    const dt = Math.min(0.05, (now - this.lastTick) / 1000)
    this.lastTick = now
    this.update(dt)
    this.render()
    this.input.endFrame()
    requestAnimationFrame((t) => this.frame(t))
  }

  update(dt) {
    if (this.frozen) return
    if (this.state === 'title') {
      if (this.input.consume('enter') || this.input.consume(' ')) this.startRun()
      const click = this.input.consumeClick()
      if (click && click.y > 540 && click.y < 640) this.startRun()
      return
    }
    if (this.state === 'end') {
      if (this.input.consume('r') || this.input.consume('enter') || this.input.consume(' ')) {
        this.state = 'title'
      }
      const click = this.input.consumeClick()
      if (click && click.y > 660 && click.y < 760) this.state = 'title'
      return
    }
    // Playing.
    this.time += dt
    this.toastTimer = Math.max(0, this.toastTimer - dt)
    if (this.toastTimer <= 0) this.toast = null

    const axis = this.input.axis()
    let ax = axis.x
    let ay = axis.y
    if (this.input.moveTarget && ax === 0 && ay === 0) {
      const wx = this.input.moveTarget.x + this.camX
      const wy = this.input.moveTarget.y
      const dx = wx - this.turkey.x
      const dy = wy - this.turkey.y
      const d = Math.hypot(dx, dy)
      if (d < 12) {
        this.input.moveTarget = null
      } else {
        ax = dx / d
        ay = dy / d
      }
    }
    const dashPressed = this.input.consume('shift')
    const dashEvent = this.turkey.update(dt, ax, ay, dashPressed || this.input.dashHeld(), this.world.inMud(this.turkey.x, this.turkey.y), this.world)
    if (dashEvent === 'dash') this.sounds.dash()

    if (this.input.consume(' ')) {
      if (this.turkey.gobble()) {
        this.sounds.gobble()
        const dist = Math.hypot(this.farmer.x - this.turkey.x, this.farmer.y - this.turkey.y)
        if (dist < 260) {
          this.farmer.stunFor(1.6)
          this.showToast('GOBBLE! Farmer Bram is startled!')
        } else {
          this.farmer.scareTo(this.turkey.x, this.turkey.y)
          this.showToast('Gobble… the farmer heard that!')
        }
      }
    }
    if (this.input.consume('m')) {
      const on = this.sounds.toggleMusic()
      this.showToast(on ? 'Music on' : 'Music off', 1.2)
    }
    const click = this.input.consumeClick()
    if (click) this.sounds.unlock()

    // Hiding: stand still inside a haystack and the farmer loses you.
    const hay = this.world.haystackAt(this.turkey.x, this.turkey.y)
    if (hay && !this.turkey.moving) {
      this.turkey.hideTimer += dt
      if (this.turkey.hideTimer >= GAME.hideStillTime && !this.turkey.hidden) {
        this.turkey.hidden = true
        this.sounds.hidden()
        this.showToast('Hidden in the hay — hold still…', 1.6)
        if (this.farmer.state === 'chase') {
          this.farmer.state = 'search'
          this.farmer.searchTimer = 3
        }
      }
    } else {
      this.turkey.hideTimer = 0
      if (this.turkey.hidden && this.turkey.moving) this.turkey.hidden = false
    }

    const zi = this.world.zoneIndex(this.turkey.x)
    this.farmer.update(dt, this.turkey, this.world, zi)
    this.knives.update(dt, zi, this.turkey.x)

    // Zone announcements + bonuses.
    if (zi > this.zoneAnnounced) {
      this.zoneAnnounced = zi
      this.score += GAME.zoneBonus
      this.sounds.zoneClear()
      this.showToast(`${ZONES[zi].name} — +${GAME.zoneBonus} zone bonus!`)
    }

    // Corn.
    for (const c of this.world.corn) {
      if (!c.taken && Math.hypot(c.x - this.turkey.x, c.y - this.turkey.y) < 34) {
        c.taken = true
        this.cornEaten++
        this.score += c.golden ? GAME.goldenScore : GAME.cornScore
        this.sounds.pickup(c.golden)
        if (c.golden) this.showToast(`Golden corn! +${GAME.goldenScore}`, 1.4)
      }
    }
    if (this.world.cornLeftInZone(zi) === 0 && !this[`zoneFeast${zi}`]) {
      this[`zoneFeast${zi}`] = true
      this.score += GAME.zoneBonus
      this.showToast(`All corn in ${ZONES[zi].name} eaten! Feast bonus +${GAME.zoneBonus}`)
    }

    // Distance + score trickle.
    this.distance = Math.max(this.distance, this.turkey.x / 10)
    this.score += dt * 2

    // Camera follows the turkey.
    const targetCam = Math.max(0, Math.min(WORLD_W - VIEW_W, this.turkey.x - VIEW_W * 0.42))
    this.camX += (targetCam - this.camX) * Math.min(1, dt * 6)

    // Knife hit.
    if (this.turkey.invuln <= 0 && this.knives.hitsTurkey(this.turkey)) {
      this.loseLife('A carving knife clipped Giblet!')
    }
    // Oven touch.
    if (this.turkey.invuln <= 0 && this.world.inOven(this.turkey.x, this.turkey.y)) {
      this.loseLife('The oven is HOT — Giblet got singed!')
    }
    // Oven glow slows and warns.
    if (this.world.inOvenGlow(this.turkey.x, this.turkey.y) && this.turkey.invuln <= 0) {
      this.showToast('The oven glow burns — keep away!', 0.8)
    }
    // Farmer catch.
    if (this.turkey.invuln <= 0 && Math.hypot(this.farmer.x - this.turkey.x, this.farmer.y - this.turkey.y) < 48) {
      this.loseLife('Farmer Bram grabbed Giblet!')
    }
    // Escape!
    if (this.turkey.x >= this.world.gate.x - 10) {
      this.endRun('escaped')
    }
  }

  loseLife(msg) {
    this.lives--
    this.sounds.hurt()
    this.turkey.invuln = GAME.invulnTime
    // Knock the turkey away from the farmer.
    const dx = this.turkey.x - this.farmer.x
    const dy = this.turkey.y - this.farmer.y
    const d = Math.hypot(dx, dy) || 1
    this.turkey.x += (dx / d) * 90
    this.turkey.y += (dy / d) * 60
    this.turkey.x = Math.max(30, Math.min(WORLD_W - 30, this.turkey.x))
    this.turkey.y = Math.max(150, Math.min(VIEW_H - 60, this.turkey.y))
    if (this.lives <= 0) {
      this.endRun('caught')
    } else {
      this.showToast(`${msg} — ${this.lives} ${this.lives === 1 ? 'life' : 'lives'} left!`)
    }
  }

  endRun(result) {
    this.result = result
    this.state = 'end'
    if (result === 'escaped') {
      this.score += GAME.escapeBonus
      const timeBonus = Math.max(0, Math.round((GAME.parSeconds - this.time) * 5))
      this.score += timeBonus
      this.sounds.escaped()
      this.sounds.stopMusic()
    } else {
      this.sounds.caught()
      this.sounds.stopMusic()
    }
    this.score = Math.round(this.score)
    if (this.score > this.best) {
      this.best = this.score
      try {
        localStorage.setItem('gobble-dash-best', String(this.best))
      } catch {
        // Storage may be unavailable; the best score is a nicety, not a rule.
      }
    }
  }

  render() {
    const ctx = this.ctx
    ctx.clearRect(0, 0, VIEW_W, VIEW_H)
    if (this.state === 'title') {
      this.renderer.drawTitle(ctx, this.best)
      return
    }
    if (this.state === 'end') {
      this.renderer.drawWorld(ctx, this.world, this.camX, performance.now() / 1000, this)
      this.renderer.drawEnd(ctx, this, this.world)
      return
    }
    this.renderer.drawWorld(ctx, this.world, this.camX, performance.now() / 1000, this)
    this.renderer.drawHUD(ctx, this, this.world)
  }
}
