// Gobble Dash — everything the eye sees, drawn in code on one canvas.
// One file, one job: the farm, the kitchen, the turkey, Farmer Bram, the
// knives, the HUD and the title / end screens. No image files anywhere.

import { GROUND_Y, PALETTE, VIEW_H, VIEW_W, WORLD_W, ZONES } from './config.js'

const P = PALETTE

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  ctx.fill()
}

function text(ctx, s, x, y, size, color, align = 'left', weight = 'bold', font = 'Trebuchet MS') {
  ctx.fillStyle = color
  ctx.font = `${weight} ${size}px ${font}, sans-serif`
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  ctx.fillText(s, x, y)
}

function drawCloud(ctx, x, y, s, color = 'rgba(255,244,214,0.9)') {
  ctx.fillStyle = color
  ellipse(ctx, x, y, 46 * s, 20 * s)
  ellipse(ctx, x - 30 * s, y + 6 * s, 30 * s, 15 * s)
  ellipse(ctx, x + 32 * s, y + 6 * s, 32 * s, 16 * s)
}

function drawHaystack(ctx, x, y, r) {
  ctx.fillStyle = P.hayDark
  ctx.beginPath()
  ctx.moveTo(x - r, y + r * 0.55)
  ctx.quadraticCurveTo(x - r * 0.7, y - r, x, y - r * 1.15)
  ctx.quadraticCurveTo(x + r * 0.7, y - r, x + r, y + r * 0.55)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = P.hay
  ctx.lineWidth = 3
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath()
    ctx.moveTo(x + i * r * 0.32, y - r * 0.9)
    ctx.quadraticCurveTo(x + i * r * 0.4, y - r * 0.2, x + i * r * 0.45, y + r * 0.5)
    ctx.stroke()
  }
  ctx.fillStyle = P.hay
  ellipse(ctx, x - r * 0.55, y + r * 0.45, r * 0.5, r * 0.16)
  ellipse(ctx, x + r * 0.5, y + r * 0.5, r * 0.45, r * 0.14)
}

function drawCorn(ctx, x, y, golden, t) {
  const bob = Math.sin(t * 3 + x * 0.05) * 3
  ctx.save()
  ctx.translate(x, y + bob)
  ctx.fillStyle = P.cornHusk
  ctx.beginPath()
  ctx.moveTo(-8, 6)
  ctx.lineTo(-16, 16)
  ctx.lineTo(-4, 12)
  ctx.closePath()
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(8, 6)
  ctx.lineTo(16, 16)
  ctx.lineTo(4, 12)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = golden ? '#ffd94a' : P.corn
  ctx.beginPath()
  ctx.ellipse(0, 0, 10, 15, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(160,110,10,0.55)'
  ctx.lineWidth = 1.5
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath()
    ctx.moveTo(i * 5, -12)
    ctx.lineTo(i * 5, 12)
    ctx.stroke()
  }
  if (golden) {
    ctx.strokeStyle = '#fff3a0'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(0, 0, 18, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.restore()
}

function drawPumpkin(ctx, x, y, s) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  ctx.fillStyle = '#d96a1e'
  ellipse(ctx, 0, -8, 20, 15)
  ctx.fillStyle = '#c65a12'
  ellipse(ctx, -8, -8, 8, 14)
  ellipse(ctx, 8, -8, 8, 14)
  ctx.strokeStyle = '#5f7d3a'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(0, -20)
  ctx.quadraticCurveTo(4, -28, 10, -26)
  ctx.stroke()
  ctx.restore()
}

function drawOven(ctx, oven, t) {
  const flick = Math.sin(t * 9) * 0.5 + Math.sin(t * 23) * 0.5
  // Heat glow on the floor.
  const glow = ctx.createRadialGradient(
    oven.x + oven.w / 2, oven.y + oven.h / 2, 20,
    oven.x + oven.w / 2, oven.y + oven.h / 2, oven.w * 0.85,
  )
  glow.addColorStop(0, 'rgba(255,120,30,0.5)')
  glow.addColorStop(1, 'rgba(255,120,30,0)')
  ctx.fillStyle = glow
  ctx.fillRect(oven.x - oven.w * 0.6, oven.y - 60, oven.w * 2.2, oven.h + 160)
  // Body.
  ctx.fillStyle = '#3a3f4a'
  rr(ctx, oven.x, oven.y, oven.w, oven.h, 12)
  ctx.fill()
  ctx.fillStyle = '#565d6b'
  rr(ctx, oven.x + 12, oven.y + 12, oven.w - 24, 46, 8)
  ctx.fill()
  // Fire window.
  const fire = ctx.createLinearGradient(0, oven.y + 70, 0, oven.y + oven.h - 14)
  fire.addColorStop(0, '#ffdf6b')
  fire.addColorStop(0.5, '#ff7b24')
  fire.addColorStop(1, '#d63c12')
  ctx.fillStyle = fire
  rr(ctx, oven.x + 24, oven.y + 70, oven.w - 48, oven.h - 84, 10)
  ctx.fill()
  ctx.fillStyle = `rgba(255,220,120,${0.5 + flick * 0.2})`
  ctx.beginPath()
  ctx.moveTo(oven.x + 60, oven.y + oven.h - 20)
  ctx.quadraticCurveTo(oven.x + 100, oven.y + 86, oven.x + 130, oven.y + oven.h - 20)
  ctx.quadraticCurveTo(oven.x + 165, oven.y + 92, oven.x + 200, oven.y + oven.h - 20)
  ctx.quadraticCurveTo(oven.x + 235, oven.y + 88, oven.x + 260, oven.y + oven.h - 20)
  ctx.closePath()
  ctx.fill()
  // Knobs + danger sign.
  ctx.fillStyle = '#22252c'
  for (let i = 0; i < 3; i++) ellipse(ctx, oven.x + 60 + i * 60, oven.y + 34, 9, 9)
  text(ctx, 'HOT! DO NOT TOUCH', oven.x + oven.w / 2, oven.y - 16, 15, '#ffd94a', 'center')
}

function drawGate(ctx, gate, t) {
  const glow = ctx.createLinearGradient(gate.x, gate.y, gate.x, gate.y + gate.h)
  glow.addColorStop(0, '#ffe9a8')
  glow.addColorStop(1, '#9ed06a')
  ctx.fillStyle = '#5d3a1a'
  rr(ctx, gate.x - 8, gate.y - 10, gate.w + 16, gate.h + 10, 8)
  ctx.fill()
  ctx.fillStyle = glow
  rr(ctx, gate.x, gate.y, gate.w, gate.h, 6)
  ctx.fill()
  ctx.fillStyle = 'rgba(255,255,255,0.85)'
  ctx.font = 'bold 15px Trebuchet MS, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('FREEDOM', gate.x + gate.w / 2, gate.y + 26)
  ctx.fillText('GATE', gate.x + gate.w / 2, gate.y + 46)
  // Trees beyond the gate.
  ctx.fillStyle = '#4a7a2e'
  ctx.beginPath()
  ctx.moveTo(gate.x + 14, gate.y + gate.h - 30)
  ctx.lineTo(gate.x + 30, gate.y + 100)
  ctx.lineTo(gate.x + 46, gate.y + gate.h - 30)
  ctx.closePath()
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(gate.x + 46, gate.y + gate.h - 30)
  ctx.lineTo(gate.x + 62, gate.y + 100)
  ctx.lineTo(gate.x + 78, gate.y + gate.h - 30)
  ctx.closePath()
  ctx.fill()
  const pulse = 0.5 + Math.sin(t * 4) * 0.3
  ctx.fillStyle = `rgba(255,255,255,${pulse})`
  text(ctx, 'RUN!', gate.x + gate.w / 2, gate.y + gate.h - 14, 20, `rgba(90,60,10,${0.7 + pulse * 0.3})`, 'center')
}

export function drawTurkey(ctx, t, time, ghost = false) {
  ctx.save()
  ctx.translate(t.x, t.y)
  if (ghost) ctx.globalAlpha = 0.35
  const bob = t.moving ? Math.sin(t.stepPhase) * 2.5 : Math.sin(time * 2) * 1.5
  const dash = t.dashTime > 0
  // Dash trail.
  for (const tr of t.trail) {
    ctx.globalAlpha = tr.life * 1.2
    ctx.fillStyle = P.turkeyBody
    ellipse(ctx, tr.x - t.x, tr.y - t.y, 18, 14)
  }
  ctx.globalAlpha = ghost ? 0.35 : t.invuln > 0 && Math.floor(time * 12) % 2 === 0 ? 0.45 : 1
  // Tail fan.
  const fan = [P.featherRed, P.featherOrange, P.featherGold, P.featherGreen, P.featherBrown]
  for (let i = 0; i < 5; i++) {
    const ang = (-70 + i * 35) * (Math.PI / 180)
    const fx = -t.facing * Math.cos(ang) * 30
    const fy = Math.sin(ang) * 26 - 8
    ctx.save()
    ctx.translate(fx, fy)
    ctx.rotate(-t.facing * ang * 0.6)
    ctx.fillStyle = fan[i]
    ctx.beginPath()
    ctx.ellipse(0, 0, 9, 26, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(255,240,200,0.85)'
    ctx.beginPath()
    ctx.ellipse(0, -16, 4, 8, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  // Body.
  ctx.fillStyle = P.turkeyBody
  ellipse(ctx, 0, bob * 0.4, 24, 19)
  ctx.fillStyle = P.turkeyWing
  ctx.beginPath()
  ctx.ellipse(-t.facing * 4, -2 + bob * 0.4, 13, 9, -0.4 * t.facing, 0, Math.PI * 2)
  ctx.fill()
  // Head + beak + wattle.
  const hx = t.facing * 18
  const hy = -22 + bob * 0.4
  ctx.fillStyle = P.turkeyHead
  ellipse(ctx, hx, hy, 10, 11)
  ctx.fillStyle = P.turkeyBeak
  ctx.beginPath()
  ctx.moveTo(hx + t.facing * 8, hy - 2)
  ctx.lineTo(hx + t.facing * 20, hy + 2)
  ctx.lineTo(hx + t.facing * 8, hy + 6)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = P.turkeyWattle
  ctx.beginPath()
  ctx.ellipse(hx + t.facing * 10, hy + 10, 4, 7, 0.3 * t.facing, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#1c1410'
  ellipse(ctx, hx + t.facing * 3, hy - 3, 2.2, 2.2)
  // Feet.
  const step = t.moving ? Math.sin(t.stepPhase) * 6 : 0
  ctx.strokeStyle = '#e8a13a'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(-6, 16)
  ctx.lineTo(-6 + step, 24)
  ctx.moveTo(6, 16)
  ctx.lineTo(6 - step, 24)
  ctx.stroke()
  if (dash) {
    ctx.strokeStyle = 'rgba(255,220,120,0.9)'
    ctx.lineWidth = 2
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath()
      ctx.moveTo(-t.facing * (20 + i * 12), -6 + i * 5)
      ctx.lineTo(-t.facing * (30 + i * 12), -6 + i * 5)
      ctx.stroke()
    }
  }
  ctx.restore()
}

export function drawFarmer(ctx, f, time) {
  ctx.save()
  ctx.translate(f.x, f.y)
  const bob = Math.sin(f.stepPhase) * 2
  const stunned = f.stun > 0
  // Legs + overalls.
  const step = Math.sin(f.stepPhase) * 7
  ctx.strokeStyle = '#1e3a5c'
  ctx.lineWidth = 7
  ctx.beginPath()
  ctx.moveTo(-7, -6)
  ctx.lineTo(-7 + step, 26)
  ctx.moveTo(7, -6)
  ctx.lineTo(7 - step, 26)
  ctx.stroke()
  ctx.fillStyle = P.farmerOveralls
  rr(ctx, -15, -34, 30, 32, 6)
  ctx.fill()
  ctx.fillStyle = P.farmerShirt
  rr(ctx, -17, -58, 34, 28, 8)
  ctx.fill()
  // Arms: one holds the pitchfork.
  ctx.strokeStyle = P.farmerShirt
  ctx.lineWidth = 8
  ctx.beginPath()
  ctx.moveTo(-14, -50)
  ctx.lineTo(-24, -22 + bob)
  ctx.moveTo(14, -50)
  ctx.lineTo(26, -30 + bob)
  ctx.stroke()
  // Pitchfork.
  ctx.strokeStyle = '#8a6a3a'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(26, -30 + bob)
  ctx.lineTo(34, -78 + bob)
  ctx.stroke()
  ctx.strokeStyle = '#c8c8c8'
  ctx.lineWidth = 3
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath()
    ctx.moveTo(34 + i * 7, -78 + bob)
    ctx.lineTo(34 + i * 9, -94 + bob)
    ctx.stroke()
  }
  // Head + straw hat.
  ctx.fillStyle = P.farmerSkin
  ellipse(ctx, 0, -68 + bob * 0.3, 13, 14)
  ctx.fillStyle = P.farmerHat
  ellipse(ctx, 0, -78 + bob * 0.3, 22, 6)
  ctx.beginPath()
  ctx.ellipse(0, -82 + bob * 0.3, 12, 8, 0, Math.PI, 0)
  ctx.fill()
  // Angry brows + moustache.
  ctx.strokeStyle = '#3a2a18'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(-9, -72 + bob * 0.3)
  ctx.lineTo(-2, -69 + bob * 0.3)
  ctx.moveTo(9, -72 + bob * 0.3)
  ctx.lineTo(2, -69 + bob * 0.3)
  ctx.stroke()
  ctx.fillStyle = '#3a2a18'
  ctx.beginPath()
  ctx.ellipse(0, -60 + bob * 0.3, 7, 3, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#1c1410'
  ellipse(ctx, -5, -70 + bob * 0.3, 1.8, 1.8)
  ellipse(ctx, 5, -70 + bob * 0.3, 1.8, 1.8)
  if (stunned) {
    text(ctx, '💫', 0, -104, 22, '#fff', 'center')
  } else if (f.alertBubble > 0) {
    ctx.fillStyle = '#fff3d6'
    ctx.beginPath()
    ctx.arc(24, -102, 15, 0, Math.PI * 2)
    ctx.fill()
    text(ctx, '!', 24, -101, 22, '#c0392b', 'center')
  }
  ctx.restore()
}

function drawKnife(ctx, k) {
  ctx.save()
  ctx.translate(k.x, k.y)
  ctx.rotate(k.spin)
  ctx.fillStyle = '#d7dde6'
  ctx.beginPath()
  ctx.moveTo(-26, -5)
  ctx.lineTo(14, -5)
  ctx.lineTo(30, 0)
  ctx.lineTo(14, 5)
  ctx.lineTo(-26, 5)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#5d3a1a'
  rr(ctx, -40, -6, 16, 12, 3)
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(-k.vx * 0.06, 0)
  ctx.lineTo(-k.vx * 0.02, 0)
  ctx.stroke()
  ctx.restore()
}

export class Renderer {
  constructor(ctx) {
    this.ctx = ctx
  }

  drawWorld(ctx, world, camX, time, state) {
    const zone = world.zoneOf(camX + VIEW_W / 2)
    // Sky.
    const sky = ctx.createLinearGradient(0, 0, 0, 420)
    sky.addColorStop(0, zone.sky)
    sky.addColorStop(1, '#f7d9a0')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, VIEW_W, 430)
    // Sun.
    ctx.fillStyle = '#ffe9a8'
    ctx.beginPath()
    ctx.arc(1080 - (camX % 400) * 0.2, 90, 44, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(255,233,168,0.35)'
    ctx.beginPath()
    ctx.arc(1080 - (camX % 400) * 0.2, 90, 62, 0, Math.PI * 2)
    ctx.fill()
    drawCloud(ctx, 220 - (camX % 900) * 0.3, 80, 1)
    drawCloud(ctx, 700 - (camX % 700) * 0.25, 140, 0.8)
    drawCloud(ctx, 1150 - (camX % 1100) * 0.35, 60, 1.1)
    // Distant hills + trees.
    ctx.fillStyle = '#7a8a3a'
    ctx.beginPath()
    ctx.moveTo(0, 430)
    for (let x = 0; x <= VIEW_W; x += 80) {
      ctx.lineTo(x, 400 + Math.sin((x + camX) * 0.004) * 26)
    }
    ctx.lineTo(VIEW_W, 430)
    ctx.closePath()
    ctx.fill()
    // Ground.
    ctx.fillStyle = zone.ground
    ctx.fillRect(0, 430, VIEW_W, VIEW_H - 430)
    ctx.fillStyle = zone.grass
    ctx.fillRect(0, 430, VIEW_W, 26)
    // Ground speckles (seeded by screen column so they stay put).
    ctx.fillStyle = 'rgba(0,0,0,0.08)'
    for (let i = 0; i < 90; i++) {
      const sx = ((i * 137 + Math.floor(camX)) % VIEW_W + VIEW_W) % VIEW_W
      const sy = 470 + ((i * 53) % 300)
      ctx.fillRect(sx, sy, 5, 3)
    }
    ctx.save()
    ctx.translate(-camX, 0)
    // Fences (farmyard).
    for (const f of world.fences) {
      ctx.strokeStyle = '#8a5a28'
      ctx.lineWidth = 6
      ctx.beginPath()
      ctx.moveTo(f.x0, f.y)
      ctx.lineTo(f.x1, f.y)
      ctx.moveTo(f.x0, f.y + 26)
      ctx.lineTo(f.x1, f.y + 26)
      ctx.stroke()
      ctx.fillStyle = '#6f4520'
      for (let x = f.x0; x <= f.x1; x += 90) ctx.fillRect(x - 4, f.y - 14, 8, 52)
    }
    // Trees + pumpkins.
    for (const t of world.trees) {
      ctx.fillStyle = '#6f4520'
      ctx.fillRect(t.x - 6 * t.s, 150 * t.s + 40, 12 * t.s, 60 * t.s)
      ctx.fillStyle = '#c96a1e'
      ctx.beginPath()
      ctx.arc(t.x, 150 * t.s + 20, 52 * t.s, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#e07b39'
      ctx.beginPath()
      ctx.arc(t.x - 18 * t.s, 150 * t.s + 34, 30 * t.s, 0, Math.PI * 2)
      ctx.arc(t.x + 20 * t.s, 150 * t.s + 30, 28 * t.s, 0, Math.PI * 2)
      ctx.fill()
    }
    for (const p of world.pumpkins) drawPumpkin(ctx, p.x, p.y, p.s)
    // Mud puddles.
    for (const m of world.mud) {
      ctx.fillStyle = '#6b4a26'
      ellipse(ctx, m.x, m.y, m.w / 2, m.h / 2)
      ctx.fillStyle = 'rgba(255,255,255,0.15)'
      ellipse(ctx, m.x - m.w * 0.2, m.y - 6, m.w * 0.18, 5)
    }
    // Barn walls (middle zone backdrop).
    if (camX < 2560 && camX + VIEW_W > 1280) {
      ctx.fillStyle = '#8a3a28'
      ctx.fillRect(1280, 120, 1280, 310)
      ctx.fillStyle = '#a04a34'
      for (let x = 1300; x < 2560; x += 64) ctx.fillRect(x, 120, 4, 310)
      ctx.fillStyle = '#5d2a1c'
      ctx.beginPath()
      ctx.moveTo(1280, 120)
      ctx.lineTo(1920, 30)
      ctx.lineTo(2560, 120)
      ctx.closePath()
      ctx.fill()
      text(ctx, 'BARN', 1920, 210, 64, 'rgba(255,240,210,0.25)', 'center')
    }
    // Kitchen backdrop (right zone): tiled wall + window.
    if (camX + VIEW_W > 2560) {
      ctx.fillStyle = '#e8dcc0'
      ctx.fillRect(2560, 60, 1280, 370)
      ctx.strokeStyle = 'rgba(120,100,70,0.35)'
      ctx.lineWidth = 2
      for (let x = 2560; x <= 3840; x += 64) {
        ctx.beginPath()
        ctx.moveTo(x, 60)
        ctx.lineTo(x, 430)
        ctx.stroke()
      }
      for (let y = 60; y <= 430; y += 64) {
        ctx.beginPath()
        ctx.moveTo(2560, y)
        ctx.lineTo(3840, y)
        ctx.stroke()
      }
      ctx.fillStyle = '#bfe0f0'
      rr(ctx, 2680, 110, 220, 150, 10)
      ctx.fill()
      ctx.fillStyle = '#fff3d6'
      ctx.beginPath()
      ctx.arc(2760, 160, 26, 0, Math.PI * 2)
      ctx.fill()
      text(ctx, 'KITCHEN', 3200, 150, 56, 'rgba(120,90,50,0.18)', 'center')
    }
    // Zone signposts.
    for (const z of ZONES) {
      if (z.x0 >= camX - 200 && z.x0 <= camX + VIEW_W + 200) {
        ctx.fillStyle = '#5d3a1a'
        ctx.fillRect(z.x0 + 40, 440, 8, 90)
        ctx.fillStyle = '#f7e8c0'
        rr(ctx, z.x0 - 10, 420, 150, 34, 6)
        ctx.fill()
        text(ctx, z.name, z.x0 + 65, 438, 15, '#5d3a1a', 'center')
      }
    }
    // Haystacks, bales, counters, corn, oven, gate.
    for (const h of world.haystacks) drawHaystack(ctx, h.x, h.y, h.r)
    for (const b of world.bales) {
      ctx.fillStyle = '#d9b45b'
      rr(ctx, b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 10)
      ctx.fill()
      ctx.strokeStyle = '#b08a3a'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(b.x - b.w / 2 + 8, b.y)
      ctx.lineTo(b.x + b.w / 2 - 8, b.y)
      ctx.stroke()
    }
    for (const c of world.counters) {
      ctx.fillStyle = '#7a5a3a'
      rr(ctx, c.x, c.y, c.w, c.h, 8)
      ctx.fill()
      ctx.fillStyle = '#e8dcc0'
      rr(ctx, c.x, c.y, c.w, 14, 8)
      ctx.fill()
      ctx.fillStyle = '#c0392b'
      ellipse(ctx, c.x + 30, c.y - 8, 12, 9)
      ctx.fillStyle = '#5f9e3a'
      ellipse(ctx, c.x + c.w - 40, c.y - 8, 14, 8)
    }
    for (const c of world.corn) {
      if (!c.taken) drawCorn(ctx, c.x, c.y, c.golden, time)
    }
    drawOven(ctx, world.oven, time)
    drawGate(ctx, world.gate, time)
    // Knife warnings (red lane flashes at the screen edge).
    for (const w of state.knives.warnings) {
      const wx = w.fromLeft ? camX + 30 : camX + VIEW_W - 30
      const alpha = 0.45 + Math.sin(time * 18) * 0.3
      ctx.fillStyle = `rgba(255,40,20,${alpha})`
      ctx.beginPath()
      ctx.moveTo(wx, w.y - 26)
      ctx.lineTo(wx + (w.fromLeft ? 34 : -34), w.y)
      ctx.lineTo(wx, w.y + 26)
      ctx.closePath()
      ctx.fill()
      text(ctx, '!', wx + (w.fromLeft ? 8 : -8), w.y, 26, '#fff', 'center')
    }
    for (const k of state.knives.knives) drawKnife(ctx, k)
    // The turkey, then the farmer.
    drawTurkey(ctx, state.turkey, time)
    drawFarmer(ctx, state.farmer, time)
    ctx.restore()
    // Vignette when the farmer is chasing.
    if (state.farmer.state === 'chase') {
      const pulse = 0.1 + Math.sin(time * 6) * 0.05
      const vg = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.42, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.75)
      vg.addColorStop(0, 'rgba(200,30,10,0)')
      vg.addColorStop(1, `rgba(200,30,10,${pulse})`)
      ctx.fillStyle = vg
      ctx.fillRect(0, 0, VIEW_W, VIEW_H)
    }
  }

  drawHUD(ctx, state, world) {
    const g = state
    // Top bar.
    ctx.fillStyle = P.hudPanel
    rr(ctx, 12, 10, VIEW_W - 24, 64, 12)
    ctx.fill()
    ctx.strokeStyle = P.hudEdge
    ctx.lineWidth = 2
    rr(ctx, 12, 10, VIEW_W - 24, 64, 12)
    ctx.stroke()
    text(ctx, 'SCORE', 34, 28, 13, '#e8b23a')
    text(ctx, String(g.score).padStart(5, '0'), 34, 52, 26, P.textCream)
    text(ctx, 'DISTANCE', 210, 28, 13, '#e8b23a')
    text(ctx, `${Math.floor(g.distance)} m`, 210, 52, 26, P.textCream)
    // Lives as hearts.
    text(ctx, 'LIVES', 380, 28, 13, '#e8b23a')
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < g.lives ? '#ff5340' : 'rgba(255,255,255,0.25)'
      ctx.font = '24px sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText('♥', 380 + i * 30, 52)
    }
    // Timer + zone.
    const mm = String(Math.floor(g.time / 60)).padStart(2, '0')
    const ss = String(Math.floor(g.time % 60)).padStart(2, '0')
    text(ctx, 'TIME', 560, 28, 13, '#e8b23a')
    text(ctx, `${mm}:${ss}`, 560, 52, 26, P.textCream)
    const zone = world.zoneOf(g.turkey.x)
    text(ctx, zone.name, 830, 30, 20, '#ffd94a', 'center')
    text(ctx, 'Reach the Freedom Gate!', 830, 54, 14, P.textCream, 'center')
    // Minimap.
    const mapX = 1010
    const mapY = 22
    const mapW = 240
    ctx.fillStyle = 'rgba(0,0,0,0.35)'
    rr(ctx, mapX, mapY, mapW, 40, 8)
    ctx.fill()
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ['#8a9a3b', '#a04a34', '#e8dcc0'][i]
      ctx.fillRect(mapX + 6 + i * (mapW - 12) / 3, mapY + 6, (mapW - 12) / 3 - 2, 28)
    }
    ctx.fillStyle = '#ffe9a8'
    ctx.fillRect(mapX + 6 + (g.turkey.x / WORLD_W) * (mapW - 12) - 3, mapY + 4, 6, 32)
    ctx.fillStyle = '#c0392b'
    ctx.beginPath()
    ctx.arc(mapX + 6 + (g.farmer.x / WORLD_W) * (mapW - 12), mapY + 20, 5, 0, Math.PI * 2)
    ctx.fill()
    // Dash + gobble cooldowns (bottom-left).
    ctx.fillStyle = P.hudPanel
    rr(ctx, 12, VIEW_H - 66, 250, 54, 10)
    ctx.fill()
    text(ctx, 'DASH', 26, VIEW_H - 50, 12, '#e8b23a')
    ctx.fillStyle = 'rgba(255,255,255,0.2)'
    rr(ctx, 84, VIEW_H - 58, 160, 10, 5)
    ctx.fill()
    ctx.fillStyle = g.turkey.dashCooldown <= 0 ? '#7dc24a' : '#e8b23a'
    const dashFrac = 1 - g.turkey.dashCooldown / 1.15
    rr(ctx, 84, VIEW_H - 58, 160 * Math.max(0, dashFrac), 10, 5)
    ctx.fill()
    text(ctx, 'GOBBLE', 26, VIEW_H - 28, 12, '#e8b23a')
    ctx.fillStyle = 'rgba(255,255,255,0.2)'
    rr(ctx, 84, VIEW_H - 36, 160, 10, 5)
    ctx.fill()
    ctx.fillStyle = g.turkey.gobbleCooldown <= 0 ? '#7dc24a' : '#e8b23a'
    const gobFrac = 1 - g.turkey.gobbleCooldown / 5
    rr(ctx, 84, VIEW_H - 36, 160 * Math.max(0, gobFrac), 10, 5)
    ctx.fill()
    // Corn progress in this zone (bottom-right).
    const zi = world.zoneIndex(g.turkey.x)
    const left = world.cornLeftInZone(zi)
    ctx.fillStyle = P.hudPanel
    rr(ctx, VIEW_W - 262, VIEW_H - 66, 250, 54, 10)
    ctx.fill()
    text(ctx, `CORN LEFT IN ${ZONES[zi].name}: ${left}`, VIEW_W - 137, VIEW_H - 38, 15, P.textCream, 'center')
    // Banners.
    if (g.farmer.state === 'chase') {
      ctx.fillStyle = 'rgba(192,57,43,0.92)'
      rr(ctx, VIEW_W / 2 - 130, 88, 260, 40, 10)
      ctx.fill()
      text(ctx, 'SPOTTED! RUN!', VIEW_W / 2, 109, 22, '#fff', 'center')
    } else if (g.turkey.hidden) {
      ctx.fillStyle = 'rgba(95,125,58,0.92)'
      rr(ctx, VIEW_W / 2 - 150, 88, 300, 40, 10)
      ctx.fill()
      text(ctx, 'HIDDEN IN THE HAY…', VIEW_W / 2, 109, 20, '#fff', 'center')
    }
    if (g.toast) {
      ctx.fillStyle = 'rgba(46,26,12,0.85)'
      const w = ctx.measureText(g.toast).width + 40
      rr(ctx, VIEW_W / 2 - w / 2, 140, w, 36, 10)
      ctx.fill()
      text(ctx, g.toast, VIEW_W / 2, 159, 18, '#ffd94a', 'center')
    }
    // Controls hint.
    text(ctx, 'WASD / arrows move · SHIFT dash · SPACE gobble · M music · click to walk there', VIEW_W / 2, VIEW_H - 12, 13, 'rgba(255,243,214,0.75)', 'center')
  }

  drawTitle(ctx, best) {
    ctx.fillStyle = '#2a1a0c'
    ctx.fillRect(0, 0, VIEW_W, VIEW_H)
    // Warm autumn sky + farm silhouette.
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H)
    sky.addColorStop(0, '#e8862e')
    sky.addColorStop(0.6, '#f7b267')
    sky.addColorStop(1, '#8a5a28')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, VIEW_W, VIEW_H)
    ctx.fillStyle = '#ffe9a8'
    ctx.beginPath()
    ctx.arc(1050, 110, 52, 0, Math.PI * 2)
    ctx.fill()
    drawCloud(ctx, 240, 90, 1.1)
    drawCloud(ctx, 640, 150, 0.8)
    drawCloud(ctx, 980, 200, 0.9)
    ctx.fillStyle = '#7a8a3a'
    ctx.beginPath()
    ctx.moveTo(0, 560)
    for (let x = 0; x <= VIEW_W; x += 80) ctx.lineTo(x, 540 + Math.sin(x * 0.006) * 20)
    ctx.lineTo(VIEW_W, VIEW_H)
    ctx.lineTo(0, VIEW_H)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#8a3a28'
    ctx.fillRect(80, 380, 220, 180)
    ctx.fillStyle = '#5d2a1c'
    ctx.beginPath()
    ctx.moveTo(60, 380)
    ctx.lineTo(190, 300)
    ctx.lineTo(320, 380)
    ctx.closePath()
    ctx.fill()
    drawHaystack(ctx, 1120, 600, 70)
    drawHaystack(ctx, 980, 630, 50)
    drawPumpkin(ctx, 420, 700, 1.4)
    drawPumpkin(ctx, 480, 710, 1.0)
    drawPumpkin(ctx, 850, 705, 1.2)
    // Title.
    ctx.save()
    ctx.shadowColor = 'rgba(60,20,0,0.6)'
    ctx.shadowBlur = 18
    ctx.shadowOffsetY = 6
    text(ctx, 'GOBBLE DASH', VIEW_W / 2, 210, 96, '#fff3d6', 'center')
    ctx.restore()
    text(ctx, 'A TURKEY ESCAPE', VIEW_W / 2, 272, 34, '#ffd94a', 'center')
    text(ctx, 'Thanksgiving is coming. Farmer Bram has the oven on.', VIEW_W / 2, 322, 21, '#fff3d6', 'center')
    text(ctx, 'Run the farmyard, slip through the barn, dodge the carving knives', VIEW_W / 2, 350, 21, '#fff3d6', 'center')
    text(ctx, '— and reach the Freedom Gate before dinner is served.', VIEW_W / 2, 378, 21, '#fff3d6', 'center')
    // Hero turkey + farmer peeking.
    const hero = { x: 640, y: 500, facing: 1, moving: false, stepPhase: 0, dashTime: 0, invuln: 0, trail: [] }
    drawTurkey(ctx, hero, 1.2)
    const farmer = { x: 830, y: 520, state: 'patrol', stun: 0, alertBubble: 0, stepPhase: 0.4 }
    drawFarmer(ctx, farmer, 1.2)
    // Start button.
    const pulse = 0.85 + Math.sin(Date.now() / 280) * 0.15
    ctx.fillStyle = `rgba(192,57,43,${pulse})`
    rr(ctx, VIEW_W / 2 - 170, 560, 340, 64, 14)
    ctx.fill()
    ctx.strokeStyle = '#ffd94a'
    ctx.lineWidth = 3
    rr(ctx, VIEW_W / 2 - 170, 560, 340, 64, 14)
    ctx.stroke()
    text(ctx, '▶  START THE ESCAPE', VIEW_W / 2, 593, 26, '#fff', 'center')
    text(ctx, 'ENTER or click', VIEW_W / 2, 648, 15, 'rgba(255,243,214,0.85)', 'center')
    text(ctx, 'WASD / arrows to run · SHIFT to dash · SPACE to gobble · hide in haystacks · eat corn', VIEW_W / 2, 700, 16, '#fff3d6', 'center')
    if (best > 0) text(ctx, `Best escape score: ${best}`, VIEW_W / 2, 736, 16, '#ffd94a', 'center')
    text(ctx, 'An original game — art, music and sounds drawn and played in code.', VIEW_W / 2, 768, 13, 'rgba(255,243,214,0.6)', 'center')
  }

  drawEnd(ctx, state, world) {
    const escaped = state.result === 'escaped'
    ctx.fillStyle = escaped ? 'rgba(30,70,30,0.88)' : 'rgba(50,16,8,0.9)'
    ctx.fillRect(0, 0, VIEW_W, VIEW_H)
    if (escaped) {
      // Confetti + sunrise.
      const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H)
      sky.addColorStop(0, '#ffe9a8')
      sky.addColorStop(1, '#7dc24a')
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, VIEW_W, VIEW_H)
      for (let i = 0; i < 80; i++) {
        const cx = (i * 173 + Math.floor(performance.now() / 30) * (i % 5 + 1)) % VIEW_W
        const cy = (i * 97 + Math.floor(performance.now() / 22) * (i % 7 + 1)) % VIEW_H
        ctx.fillStyle = ['#e07b39', '#e8b23a', '#c0392b', '#5f7d3a', '#fff3d6'][i % 5]
        ctx.fillRect(cx, cy, 10, 6)
      }
      const hero = { x: 640, y: 330, facing: 1, moving: false, stepPhase: 0, dashTime: 0, invuln: 0, trail: [] }
      drawTurkey(ctx, hero, 1.5)
      text(ctx, 'ESCAPED!', VIEW_W / 2, 150, 84, '#2a5a1e', 'center')
      text(ctx, 'Giblet the turkey made it past the oven, the knives and Farmer Bram —', VIEW_W / 2, 430, 22, '#2a4a1a', 'center')
      text(ctx, 'and Thanksgiving dinner will have to wait another year.', VIEW_W / 2, 462, 22, '#2a4a1a', 'center')
    } else {
      const farmer = { x: 640, y: 300, state: 'patrol', stun: 0, alertBubble: 0, stepPhase: 0 }
      drawFarmer(ctx, farmer, 1.2)
      const hero = { x: 760, y: 320, facing: -1, moving: false, stepPhase: 0, dashTime: 0, invuln: 0, trail: [] }
      drawTurkey(ctx, hero, 1.2, true)
      text(ctx, 'CAUGHT!', VIEW_W / 2, 150, 84, '#ffd94a', 'center')
      text(ctx, 'Farmer Bram caught up with Giblet… the oven is already warm.', VIEW_W / 2, 430, 22, '#fff3d6', 'center')
      text(ctx, 'But a turkey that got this far can always try again.', VIEW_W / 2, 462, 22, '#fff3d6', 'center')
    }
    // Stats panel.
    ctx.fillStyle = 'rgba(46,26,12,0.85)'
    rr(ctx, VIEW_W / 2 - 260, 500, 520, 150, 14)
    ctx.fill()
    ctx.strokeStyle = P.hudEdge
    ctx.lineWidth = 2
    rr(ctx, VIEW_W / 2 - 260, 500, 520, 150, 14)
    ctx.stroke()
    const mm = String(Math.floor(state.time / 60)).padStart(2, '0')
    const ss = String(Math.floor(state.time % 60)).padStart(2, '0')
    text(ctx, `FINAL SCORE   ${state.score}`, VIEW_W / 2, 536, 24, '#fff3d6', 'center')
    text(ctx, `Distance ${Math.floor(state.distance)} m   ·   Time ${mm}:${ss}   ·   Corn ${state.cornEaten}`, VIEW_W / 2, 576, 18, '#ffd94a', 'center')
    text(ctx, `Best score: ${state.best}`, VIEW_W / 2, 610, 18, '#fff3d6', 'center')
    const pulse = 0.85 + Math.sin(Date.now() / 280) * 0.15
    ctx.fillStyle = `rgba(192,57,43,${pulse})`
    rr(ctx, VIEW_W / 2 - 170, 680, 340, 60, 14)
    ctx.fill()
    ctx.strokeStyle = '#ffd94a'
    ctx.lineWidth = 3
    rr(ctx, VIEW_W / 2 - 170, 680, 340, 60, 14)
    ctx.stroke()
    text(ctx, '↻  RUN AGAIN  (R)', VIEW_W / 2, 711, 24, '#fff', 'center')
  }
}
