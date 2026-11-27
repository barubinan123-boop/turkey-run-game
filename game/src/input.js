// Gobble Dash — keyboard and mouse input.
// One file, one job: turn keys and clicks into one clean move vector,
// dash / gobble presses, and menu clicks, with no game logic inside.

export class Input {
  constructor(canvas) {
    this.keys = new Set()
    this.pressed = new Set()
    this.moveTarget = null
    this.click = null
    this.canvas = canvas

    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault()
      if (!e.repeat) this.pressed.add(e.key.toLowerCase())
      this.keys.add(e.key.toLowerCase())
    })
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()))
    window.addEventListener('blur', () => {
      this.keys.clear()
      this.moveTarget = null
    })
    canvas.addEventListener('mousedown', (e) => {
      const rect = canvas.getBoundingClientRect()
      const x = ((e.clientX - rect.left) / rect.width) * canvas.width
      const y = ((e.clientY - rect.top) / rect.height) * canvas.height
      this.click = { x, y, time: performance.now() }
      this.moveTarget = { x, y }
    })
  }

  // A key pressed since the last frame was consumed.
  consume(key) {
    const hit = this.pressed.has(key.toLowerCase())
    if (hit) this.pressed.delete(key.toLowerCase())
    return hit
  }

  consumeClick() {
    const c = this.click
    this.click = null
    return c
  }

  endFrame() {
    this.pressed.clear()
  }

  axis() {
    let x = 0
    let y = 0
    if (this.keys.has('a') || this.keys.has('arrowleft')) x -= 1
    if (this.keys.has('d') || this.keys.has('arrowright')) x += 1
    if (this.keys.has('w') || this.keys.has('arrowup')) y -= 1
    if (this.keys.has('s') || this.keys.has('arrowdown')) y += 1
    if (x !== 0 && y !== 0) {
      const len = Math.hypot(x, y)
      x /= len
      y /= len
    }
    return { x, y }
  }

  dashHeld() {
    return this.keys.has('shift')
  }
}
