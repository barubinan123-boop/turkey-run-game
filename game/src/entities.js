// Gobble Dash — the actors: the turkey, Farmer Bram and the flying knives.
// One file, one job: movement, the farmer's chase/search/corner brain and
// the knife volleys, with no drawing and no game-flow decisions inside.

import { FARMER, GAME, KNIFE, TURKEY, VIEW_H, WORLD_W } from './config.js'
import { mulberry32 } from './rng.js'

export class Turkey {
  constructor(x, y) {
    this.x = x
    this.y = y
    this.vx = 0
    this.vy = 0
    this.facing = 1
    this.radius = TURKEY.radius
    this.dashTime = 0
    this.dashCooldown = 0
    this.gobbleCooldown = 0
    this.invuln = 0
    this.hidden = false
    this.hideTimer = 0
    this.moving = false
    this.stepPhase = 0
    this.trail = []
  }

  reset(x, y) {
    this.x = x
    this.y = y
    this.vx = 0
    this.vy = 0
    this.dashTime = 0
    this.dashCooldown = 0
    this.gobbleCooldown = 0
    this.invuln = 0
    this.hidden = false
    this.hideTimer = 0
    this.trail = []
  }

  update(dt, ax, ay, wantDash, inMud, world) {
    const speed = TURKEY.walkSpeed * (inMud ? 0.55 : 1)
    let mx = ax
    let my = ay
    const mag = Math.hypot(mx, my)
    if (mag > 1) {
      mx /= mag
      my /= mag
    }
    this.moving = mag > 0.05
    if (this.moving) this.facing = mx !== 0 ? Math.sign(mx) : this.facing

    this.dashCooldown = Math.max(0, this.dashCooldown - dt)
    this.gobbleCooldown = Math.max(0, this.gobbleCooldown - dt)
    this.invuln = Math.max(0, this.invuln - dt)

    if (wantDash && this.dashCooldown <= 0 && this.dashTime <= 0 && this.moving) {
      this.dashTime = TURKEY.dashTime
      this.dashCooldown = TURKEY.dashCooldown
      return 'dash'
    }
    if (this.dashTime > 0) {
      this.dashTime -= dt
      const s = TURKEY.dashSpeed
      this.vx = mx * s
      this.vy = my * s
      this.trail.push({ x: this.x, y: this.y, life: 0.25 })
    } else {
      this.vx = mx * speed
      this.vy = my * speed
    }
    this.x += this.vx * dt
    this.y += this.vy * dt
    this.x = Math.max(30, Math.min(WORLD_W - 30, this.x))
    this.y = Math.max(150, Math.min(VIEW_H - 60, this.y))
    const fixed = world.collideCircle(this.x, this.y, this.radius)
    this.x = fixed.x
    this.y = fixed.y
    if (this.moving) this.stepPhase += dt * (this.dashTime > 0 ? 26 : 14)
    for (const t of this.trail) t.life -= dt
    this.trail = this.trail.filter((t) => t.life > 0)
    return null
  }

  gobble() {
    if (this.gobbleCooldown > 0) return false
    this.gobbleCooldown = TURKEY.gobbleCooldown
    return true
  }
}

export class Farmer {
  constructor(x, y) {
    this.x = x
    this.y = y
    this.radius = FARMER.radius
    this.state = 'patrol'
    this.dir = 1
    this.patrolMin = x - 260
    this.patrolMax = x + 260
    this.lastSeen = null
    this.searchTimer = 0
    this.stun = 0
    this.stateTimer = 0
    this.stepPhase = 0
    this.alertBubble = 0
  }

  reset(x, y) {
    this.x = x
    this.y = y
    this.state = 'patrol'
    this.dir = 1
    this.patrolMin = x - 260
    this.patrolMax = x + 260
    this.lastSeen = null
    this.searchTimer = 0
    this.stun = 0
    this.stateTimer = 0
    this.alertBubble = 0
  }

  // The farmer's brain: patrol, chase what he sees, search where it vanished,
  // and corner it when it is trapped against a wall or the gate.
  update(dt, turkey, world, zoneIndex) {
    this.stateTimer += dt
    this.alertBubble = Math.max(0, this.alertBubble - dt)
    if (this.stun > 0) {
      this.stun -= dt
      return
    }
    const chaseSpeed = FARMER.chaseSpeed + FARMER.chaseBonusPerZone * zoneIndex
    const sight = FARMER.sightRange + FARMER.sightBonusPerZone * zoneIndex
    const dx = turkey.x - this.x
    const dy = turkey.y - this.y
    const dist = Math.hypot(dx, dy)
    const sees = !turkey.hidden && dist < sight && Math.abs(dy) < 260
    const cornered = turkey.x > 3560 || turkey.y < 190 || turkey.y > VIEW_H - 90

    if (sees) {
      if (this.state !== 'chase') {
        this.state = 'chase'
        this.alertBubble = 1.1
        this.stateTimer = 0
      }
      this.lastSeen = { x: turkey.x, y: turkey.y }
    } else if (this.state === 'chase') {
      this.state = 'search'
      this.searchTimer = 3.2
      this.stateTimer = 0
    }

    let speed = FARMER.patrolSpeed
    let tx = this.x
    let ty = this.y
    if (this.state === 'patrol') {
      tx = this.x + this.dir * 100
      ty = this.y
      speed = FARMER.patrolSpeed
      if (this.x > this.patrolMax) this.dir = -1
      if (this.x < this.patrolMin) this.dir = 1
    } else if (this.state === 'chase') {
      tx = this.lastSeen.x
      ty = this.lastSeen.y
      speed = cornered ? FARMER.cornerSpeed : chaseSpeed
      if (dist < FARMER.catchRange + 8) speed = chaseSpeed * 1.15
    } else if (this.state === 'search') {
      this.searchTimer -= dt
      if (this.lastSeen) {
        tx = this.lastSeen.x + Math.sin(this.stateTimer * 2.2) * 70
        ty = this.lastSeen.y + Math.cos(this.stateTimer * 1.7) * 50
      }
      speed = FARMER.searchSpeed
      if (this.searchTimer <= 0) {
        this.state = 'patrol'
        this.patrolMin = this.x - 240
        this.patrolMax = this.x + 240
        this.dir = turkey.x > this.x ? 1 : -1
      }
    }

    const mdx = tx - this.x
    const mdy = ty - this.y
    const md = Math.hypot(mdx, mdy)
    if (md > 4) {
      this.x += (mdx / md) * speed * dt
      this.y += (mdy / md) * speed * dt
      this.stepPhase += dt * 11
    }
    this.x = Math.max(30, Math.min(WORLD_W - 30, this.x))
    this.y = Math.max(150, Math.min(VIEW_H - 60, this.y))
    const fixed = world.collideCircle(this.x, this.y, this.radius)
    this.x = fixed.x
    this.y = fixed.y
  }

  stunFor(seconds) {
    this.stun = seconds
    this.state = 'patrol'
  }

  scareTo(x, y) {
    // A gobble nearby makes the farmer investigate the sound.
    this.lastSeen = { x, y }
    this.state = 'search'
    this.searchTimer = 2.4
    this.stateTimer = 0
  }
}

export class KnifeStorm {
  constructor(seed) {
    this.rand = mulberry32(seed ^ 0x9e3779b9)
    this.knives = []
    this.warnings = []
    this.timer = 2.2
  }

  reset() {
    this.knives = []
    this.warnings = []
    this.timer = 2.2
  }

  update(dt, zoneIndex, turkeyX) {
    this.timer -= dt
    const interval = Math.max(KNIFE.minInterval, KNIFE.baseInterval - zoneIndex * 0.55)
    if (this.timer <= 0) {
      this.timer = interval * (0.8 + this.rand() * 0.5)
      const laneY = 190 + this.rand() * 420
      const fromLeft = this.rand() < 0.5
      this.warnings.push({
        y: laneY,
        fromLeft,
        t: KNIFE.warnTime,
        x: fromLeft ? 0 : WORLD_W,
      })
    }
    for (const w of this.warnings) {
      w.t -= dt
      if (w.t <= 0) {
        this.knives.push({
          x: w.fromLeft ? -40 : WORLD_W + 40,
          y: w.y,
          vx: (w.fromLeft ? 1 : -1) * KNIFE.speed * (1 + zoneIndex * 0.12),
          spin: 0,
          spinSpeed: 9 + this.rand() * 5,
        })
      }
    }
    this.warnings = this.warnings.filter((w) => w.t > 0)
    for (const k of this.knives) {
      k.x += k.vx * dt
      k.spin += k.spinSpeed * dt
    }
    this.knives = this.knives.filter((k) => k.x > -80 && k.x < WORLD_W + 80)
  }

  // True when a knife blade touches the turkey.
  hitsTurkey(turkey) {
    return this.knives.some((k) => Math.hypot(k.x - turkey.x, k.y - turkey.y) < turkey.radius + 16)
  }
}
