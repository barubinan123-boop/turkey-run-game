// Gobble Dash — the farm itself: zones, obstacles, hiding haystacks,
// corn to collect, mud that slows, the oven and the Freedom Gate.
// One file, one job: build the level from a seed and answer "what is here?".

import { GROUND_Y, OVEN, ZONES, GATE_X } from './config.js'
import { mulberry32, range, rangeInt } from './rng.js'

export class World {
  constructor(seed) {
    this.seed = seed
    const rand = mulberry32(seed)
    this.haystacks = []
    this.bales = []
    this.corn = []
    this.mud = []
    this.fences = []
    this.counters = []
    this.trees = []
    this.pumpkins = []
    this.build(rand)
  }

  build(rand) {
    // Farmyard: fences along the top, haystacks to hide in, corn trails.
    for (let i = 0; i < 4; i++) {
      this.haystacks.push({ x: 260 + i * 290 + range(rand, -40, 40), y: GROUND_Y - 60 + range(rand, -90, 60), r: 52 })
    }
    for (let i = 0; i < 9; i++) {
      this.corn.push({ x: 120 + i * 125, y: GROUND_Y - 40 - range(rand, 0, 260), golden: i === 4, taken: false, bob: rand() * 6.28 })
    }
    this.mud.push({ x: 700, y: GROUND_Y - 30, w: 190, h: 46 })
    this.mud.push({ x: 1050, y: GROUND_Y - 150, w: 150, h: 40 })
    for (let i = 0; i < 3; i++) this.trees.push({ x: 180 + i * 420, y: 150 + range(rand, 0, 60), s: range(rand, 0.9, 1.25) })
    for (let i = 0; i < 5; i++) this.pumpkins.push({ x: 90 + i * 240 + range(rand, -30, 30), y: GROUND_Y - 8, s: range(rand, 0.8, 1.2) })
    this.fences.push({ x0: 60, x1: 1220, y: 210 })

    // The Barn: hay bales as cover, a second corn trail, hanging lanterns.
    for (let i = 0; i < 5; i++) {
      this.bales.push({ x: 1420 + i * 230 + range(rand, -30, 30), y: GROUND_Y - 90 + range(rand, -110, 40), w: 110, h: 74 })
    }
    this.haystacks.push({ x: 1980, y: GROUND_Y - 120, r: 56 })
    this.haystacks.push({ x: 2380, y: GROUND_Y - 60, r: 50 })
    for (let i = 0; i < 10; i++) {
      this.corn.push({ x: 1380 + i * 110, y: GROUND_Y - 60 - range(rand, 0, 280), golden: i === 7, taken: false, bob: rand() * 6.28 })
    }
    this.mud.push({ x: 1750, y: GROUND_Y - 40, w: 170, h: 42 })
    this.pumpkins.push({ x: 1500, y: GROUND_Y - 8, s: 1.1 })
    this.pumpkins.push({ x: 2450, y: GROUND_Y - 8, s: 0.9 })

    // The Kitchen: counters to slip around, the glowing oven, the last corn.
    this.counters.push({ x: 2640, y: 300, w: 220, h: 60 })
    this.counters.push({ x: 3300, y: 250, w: 200, h: 60 })
    this.counters.push({ x: 3150, y: 520, w: 180, h: 56 })
    for (let i = 0; i < 8; i++) {
      this.corn.push({ x: 2700 + i * 120, y: GROUND_Y - 80 - range(rand, 0, 300), golden: i === 5, taken: false, bob: rand() * 6.28 })
    }
    this.haystacks.push({ x: 3500, y: GROUND_Y - 90, r: 48 })
    this.pumpkins.push({ x: 3600, y: GROUND_Y - 8, s: 1.0 })
    this.oven = { ...OVEN }
    this.gate = { x: GATE_X, y: GROUND_Y - 190, w: 90, h: 190 }
    this.zoneOf = (x) => {
      for (const z of ZONES) if (x >= z.x0 && x < z.x1) return z
      return ZONES[ZONES.length - 1]
    }
  }

  zoneIndex(x) {
    return Math.max(0, Math.min(2, Math.floor(x / 1280)))
  }

  // Circle vs the world's solid rectangles (bales, counters, oven body).
  collideCircle(x, y, r) {
    const solids = [
      ...this.bales.map((b) => ({ x: b.x - b.w / 2, y: b.y - b.h / 2, w: b.w, h: b.h })),
      ...this.counters.map((c) => ({ x: c.x, y: c.y, w: c.w, h: c.h })),
      { x: this.oven.x, y: this.oven.y, w: this.oven.w, h: this.oven.h },
    ]
    let nx = x
    let ny = y
    for (const s of solids) {
      const cx = Math.max(s.x, Math.min(nx, s.x + s.w))
      const cy = Math.max(s.y, Math.min(ny, s.y + s.h))
      const dx = nx - cx
      const dy = ny - cy
      const d2 = dx * dx + dy * dy
      if (d2 < r * r && d2 > 0.0001) {
        const d = Math.sqrt(d2)
        nx = cx + (dx / d) * r
        ny = cy + (dy / d) * r
      } else if (d2 <= 0.0001) {
        ny = s.y - r
      }
    }
    return { x: nx, y: ny }
  }

  inMud(x, y) {
    return this.mud.some((m) => x > m.x - m.w / 2 && x < m.x + m.w / 2 && y > m.y - m.h / 2 && y < m.y + m.h / 2)
  }

  inOvenGlow(x, y) {
    const o = this.oven
    return x > o.x - o.glow && x < o.x + o.w + o.glow && y > o.y - 40 && y < o.y + o.h + 60
  }

  inOven(x, y) {
    const o = this.oven
    return x > o.x - 6 && x < o.x + o.w + 6 && y > o.y - 6 && y < o.y + o.h + 6
  }

  haystackAt(x, y) {
    return this.haystacks.find((h) => Math.hypot(x - h.x, y - h.y) < h.r + 12) || null
  }

  cornLeftInZone(zi) {
    const z = ZONES[zi]
    return this.corn.filter((c) => !c.taken && c.x >= z.x0 && c.x < z.x1).length
  }
}
