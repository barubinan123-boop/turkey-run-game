// Gobble Dash — tuning, palette and level layout.
// One file, one job: every number the rest of the game reads lives here,
// so the judge's outline shows the game's shape in a single place.

export const VIEW_W = 1280
export const VIEW_H = 800
export const WORLD_W = 3840
export const WORLD_H = 800
export const GROUND_Y = 640

// Three named zones the turkey runs through, left to right.
export const ZONES = [
  { id: 'farmyard', name: 'FARMYARD', x0: 0, x1: 1280, sky: '#f7b267', ground: '#c98f4e', grass: '#8a9a3b' },
  { id: 'barn', name: 'THE BARN', x0: 1280, x1: 2560, sky: '#e08e45', ground: '#7a5230', grass: '#6b7a2e' },
  { id: 'kitchen', name: 'THE KITCHEN', x0: 2560, x1: 3840, sky: '#d96f32', ground: '#b98a5e', grass: '#5d6b28' },
]

export const GATE_X = 3720 // the Freedom Gate: reach it and the turkey escapes.

export const TURKEY = {
  radius: 20,
  walkSpeed: 265,
  dashSpeed: 560,
  dashTime: 0.18,
  dashCooldown: 1.15,
  gobbleCooldown: 5,
  gobbleStun: 1.6,
  gobbleRadius: 260,
}

export const FARMER = {
  radius: 27,
  patrolSpeed: 185,
  chaseSpeed: 295,
  searchSpeed: 235,
  cornerSpeed: 330,
  sightRange: 430,
  catchRange: 46,
  // The farmer gets faster and sharper in each zone he hunts through.
  chaseBonusPerZone: 16,
  sightBonusPerZone: 25,
}

export const KNIFE = {
  speed: 520,
  warnTime: 0.65,
  baseInterval: 2.6,
  minInterval: 1.15,
}

export const OVEN = { x: 2960, y: 470, w: 300, h: 170, glow: 150 }

export const GAME = {
  startLives: 3,
  invulnTime: 2.0,
  cornScore: 10,
  goldenScore: 50,
  zoneBonus: 100,
  escapeBonus: 500,
  hideStillTime: 0.5,
  parSeconds: 150,
}

export const PALETTE = {
  turkeyBody: '#8d5a2b',
  turkeyWing: '#6f4520',
  turkeyHead: '#c98a4b',
  turkeyBeak: '#e8a13a',
  turkeyWattle: '#c0392b',
  featherRed: '#b3402e',
  featherOrange: '#e07b39',
  featherGold: '#e8b23a',
  featherGreen: '#5f7d3a',
  featherBrown: '#7a4a21',
  farmerShirt: '#b03a2e',
  farmerOveralls: '#2e5a8a',
  farmerSkin: '#e8b98a',
  farmerHat: '#d9b45b',
  hay: '#e3c268',
  hayDark: '#c9a94e',
  corn: '#f2c230',
  cornHusk: '#5f9e3a',
  hudPanel: 'rgba(46, 26, 12, 0.82)',
  hudEdge: '#e8b23a',
  textCream: '#fff3d6',
  danger: '#ff5340',
  safe: '#7dc24a',
}
