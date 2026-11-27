// Gobble Dash — every sound is synthesized with WebAudio, no audio files.
// One file, one job: gobbles, alarms, pickups, whooshes and a small autumn
// tune, all built from oscillators and filtered noise at run time.

const NOTE = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99 }

// A short harvest melody, looped quietly under the run.
const TUNE = [
  [NOTE.E4, 0.22], [NOTE.G4, 0.22], [NOTE.A4, 0.22], [NOTE.G4, 0.22],
  [NOTE.E4, 0.22], [NOTE.D4, 0.22], [NOTE.E4, 0.44], [0, 0.12],
  [NOTE.D4, 0.22], [NOTE.E4, 0.22], [NOTE.G4, 0.22], [NOTE.A4, 0.22],
  [NOTE.G4, 0.22], [NOTE.E4, 0.22], [NOTE.D4, 0.44], [0, 0.12],
  [NOTE.C4, 0.22], [NOTE.D4, 0.22], [NOTE.E4, 0.22], [NOTE.G4, 0.22],
  [NOTE.E4, 0.22], [NOTE.D4, 0.22], [NOTE.C4, 0.44], [0, 0.22],
]

export class SoundBank {
  constructor() {
    this.ctx = null
    this.master = null
    this.musicGain = null
    this.enabled = true
    this.musicOn = true
    this.tuneTimer = null
    this.step = 0
  }

  // Browsers only let audio start after a gesture; call from the first key or click.
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume()
      return
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    this.ctx = new AudioCtx()
    this.master = this.ctx.createGain()
    this.master.gain.value = 0.5
    this.master.connect(this.ctx.destination)
    this.musicGain = this.ctx.createGain()
    this.musicGain.gain.value = 0.16
    this.musicGain.connect(this.master)
  }

  tone(freq, dur, type, vol, when = 0, slideTo = 0) {
    if (!this.ctx || !this.enabled) return
    const t0 = this.ctx.currentTime + when
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, t0)
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur)
    gain.gain.setValueAtTime(0.0001, t0)
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
    osc.connect(gain)
    gain.connect(this.master)
    osc.start(t0)
    osc.stop(t0 + dur + 0.05)
  }

  noise(dur, vol, filterFreq, when = 0) {
    if (!this.ctx || !this.enabled) return
    const t0 = this.ctx.currentTime + when
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur))
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1
    const src = this.ctx.createBufferSource()
    src.buffer = buffer
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = filterFreq
    filter.Q.value = 0.8
    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(vol, t0)
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
    src.connect(filter)
    filter.connect(gain)
    gain.connect(this.master)
    src.start(t0)
  }

  gobble() {
    // Gobble-gobble: two quick descending clucks.
    this.tone(520, 0.09, 'square', 0.22, 0, 300)
    this.tone(480, 0.09, 'square', 0.22, 0.1, 280)
    this.tone(560, 0.12, 'square', 0.2, 0.22, 320)
  }

  pickup(golden) {
    this.tone(golden ? 880 : 660, 0.1, 'sine', 0.25, 0, golden ? 1320 : 990)
    if (golden) this.tone(1320, 0.16, 'sine', 0.2, 0.08, 1760)
  }

  dash() {
    this.noise(0.18, 0.3, 1400)
  }

  hurt() {
    this.tone(220, 0.25, 'sawtooth', 0.3, 0, 70)
    this.noise(0.2, 0.25, 300)
  }

  spotted() {
    this.tone(392, 0.12, 'sawtooth', 0.28)
    this.tone(523, 0.16, 'sawtooth', 0.28, 0.11)
    this.tone(659, 0.2, 'sawtooth', 0.26, 0.22)
  }

  knifeWarn() {
    this.tone(1200, 0.1, 'sine', 0.14, 0, 900)
  }

  knifeWhoosh() {
    this.noise(0.28, 0.22, 2600)
  }

  hidden() {
    this.tone(330, 0.14, 'sine', 0.18, 0, 440)
  }

  zoneClear() {
    this.tone(523, 0.12, 'triangle', 0.25)
    this.tone(659, 0.12, 'triangle', 0.25, 0.1)
    this.tone(784, 0.2, 'triangle', 0.25, 0.2)
  }

  escaped() {
    const seq = [523, 659, 784, 1047, 784, 1047]
    seq.forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.28, i * 0.14))
  }

  caught() {
    const seq = [392, 370, 349, 311]
    seq.forEach((f, i) => this.tone(f, 0.3, 'sawtooth', 0.22, i * 0.18))
  }

  startMusic() {
    if (!this.ctx || this.tuneTimer) return
    const tick = () => {
      if (!this.musicOn || !this.enabled || !this.ctx) return
      const [freq, dur] = TUNE[this.step % TUNE.length]
      this.step++
      if (freq > 0) {
        const t0 = this.ctx.currentTime
        const osc = this.ctx.createOscillator()
        const gain = this.ctx.createGain()
        osc.type = 'triangle'
        osc.frequency.value = freq
        gain.gain.setValueAtTime(0.0001, t0)
        gain.gain.exponentialRampToValueAtTime(0.5, t0 + 0.02)
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
        osc.connect(gain)
        gain.connect(this.musicGain)
        osc.start(t0)
        osc.stop(t0 + dur + 0.05)
      }
      this.tuneTimer = setTimeout(tick, dur * 1000)
    }
    tick()
  }

  stopMusic() {
    if (this.tuneTimer) clearTimeout(this.tuneTimer)
    this.tuneTimer = null
  }

  toggleMusic() {
    this.musicOn = !this.musicOn
    if (!this.musicOn) this.stopMusic()
    else this.startMusic()
    return this.musicOn
  }
}
