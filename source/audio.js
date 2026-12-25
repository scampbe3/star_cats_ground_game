// A small synth for the deck ambience, score, weapon sounds and UI.
const rand = (lo, hi) => lo + Math.random() * (hi - lo)
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12)
const eighth = 30 / 104

// Two bars per chord. A few short motifs leave room for the combat sounds.
const score = [
  [
    38,
    [53, 57, 60, 64],
    [
      [3, 69],
      [6, 76],
      [10, 74],
    ],
  ],
  [
    34,
    [53, 57, 62, 65],
    [
      [3, 69],
      [6, 72],
      [11, 65],
      [14, 67],
    ],
  ],
  [
    41,
    [53, 57, 60, 67],
    [
      [2, 69],
      [5, 72],
      [10, 79],
      [13, 76],
    ],
  ],
  [
    36,
    [52, 55, 62, 67],
    [
      [3, 74],
      [6, 67],
    ],
  ],
  [
    38,
    [53, 57, 60, 64],
    [
      [3, 69],
      [6, 76],
      [10, 74],
      [14, 81],
    ],
  ],
  [
    34,
    [53, 57, 62, 65],
    [
      [2, 77],
      [5, 72],
      [10, 69],
    ],
  ],
  [
    31,
    [50, 55, 58, 65],
    [
      [3, 70],
      [6, 69],
      [11, 65],
      [14, 62],
    ],
  ],
  [
    36,
    [52, 55, 62, 67],
    [
      [3, 67],
      [6, 74],
      [10, 72],
    ],
  ],
]

export class AudioFX {
  constructor() {
    this.paused = false
    this.muted = false
    this.sync = this.sync.bind(this)
  }

  start() {
    if (!this.ctx) {
      const Context = globalThis.AudioContext || globalThis.webkitAudioContext
      if (!Context) return
      try {
        this.ctx = new Context({ latencyHint: 'interactive' })
      } catch {
        return
      }
      const c = this.ctx
      this.master = this.bus(c.destination, 0)
      const limiter = c.createDynamicsCompressor()
      limiter.threshold.value = -11
      limiter.knee.value = 10
      limiter.ratio.value = 6
      limiter.attack.value = 0.002
      limiter.release.value = 0.14
      limiter.connect(this.master)
      this.fx = this.bus(limiter, 0.8)
      this.music = this.bus(limiter, 0.72)
      this.left = this.bus(this.music, 1, -0.6)
      this.right = this.bus(this.music, 1, 0.6)

      // Muffled reflections across the deck, longer stereo echoes on the keys.
      this.echo(this.fx, limiter, 0.076, 0.11, 0.18, 0)
      this.echo(this.music, limiter, eighth * 1.5, 0.26, 0.34, -0.65)
      this.echo(this.music, limiter, eighth * 3, 0.18, 0.26, 0.65)
      this.noise = c.createBuffer(1, c.sampleRate * 4, c.sampleRate)
      const data = this.noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = rand(-1, 1)
      this.wind(230, 0.044, -0.4, 0.09)
      this.wind(860, 0.013, 0.4, 0.137)
      // Two slightly detuned motors form a slow beat under the wind.
      for (const [freq, side] of [
        [73.4, this.left],
        [74.2, this.right],
      ]) {
        const engine = c.createOscillator()
        engine.type = 'triangle'
        engine.frequency.value = freq
        engine.connect(this.bus(side, 0.016))
        engine.start()
      }
      this.next = c.currentTime + 0.07
      this.beat = 0
      document.addEventListener('visibilitychange', this.sync)
    }
    this.pause(false)
  }

  mute(value) {
    this.muted = !!value
    this.sync()
  }
  pause(value) {
    this.paused = !!value
    this.sync()
  }

  sync() {
    const c = this.ctx
    if (!c) return
    clearTimeout(this.suspendTimer)
    clearInterval(this.clock)
    const quiet = this.paused || this.muted || document.hidden
    this.master.gain.setTargetAtTime(quiet ? 0 : 0.87, c.currentTime, 0.01)
    if (quiet) {
      this.suspendTimer = setTimeout(() => c.suspend().catch(() => {}), 55)
    } else {
      c.resume().catch(() => {})
      this.schedule()
      this.clock = setInterval(() => this.schedule(), 110)
    }
  }

  bus(dest, gain, pan = 0) {
    const g = this.ctx.createGain()
    g.gain.value = gain
    if (pan && this.ctx.createStereoPanner) {
      const p = this.ctx.createStereoPanner()
      p.pan.value = Math.max(-1, Math.min(1, pan))
      g.connect(p).connect(dest)
    } else g.connect(dest)
    return g
  }

  echo(source, dest, time, volume, feedback, pan) {
    const d = this.ctx.createDelay()
    d.delayTime.value = time
    const f = this.ctx.createBiquadFilter()
    f.frequency.value = 2300
    source.connect(d).connect(f)
    f.connect(this.bus(d, feedback))
    f.connect(this.bus(dest, volume, pan))
  }

  wind(freq, vol, pan, rate) {
    const c = this.ctx,
      src = c.createBufferSource(),
      f = c.createBiquadFilter()
    src.buffer = this.noise
    src.loop = true
    f.type = 'bandpass'
    f.frequency.value = freq
    f.Q.value = 0.65
    const lfo = c.createOscillator()
    lfo.frequency.value = rate
    lfo.connect(this.bus(f.frequency, freq * 0.45))
    src.connect(f).connect(this.bus(this.music, vol, pan))
    lfo.start()
    src.start(0, rand(0, 3))
  }

  envelope(bus, t, life, gain, attack, hold = 0) {
    const env = this.bus(bus, 0)
    const v = env.gain,
      peak = t + attack,
      release = peak + hold
    v.setValueAtTime(0, t)
    v.linearRampToValueAtTime(gain, peak)
    if (hold) v.linearRampToValueAtTime(gain * 0.8, release)
    v.exponentialRampToValueAtTime(gain * 0.23, release + (t + life - release) * 0.32)
    v.exponentialRampToValueAtTime(gain * 0.001, t + life)
    return env
  }

  note(bus, t, type, from, to, life, gain, attack = 0.002, hold = 0) {
    const o = this.ctx.createOscillator()
    o.type = type
    o.frequency.setValueAtTime(from, t)
    o.frequency.exponentialRampToValueAtTime(to, t + life * 0.35)
    o.connect(this.envelope(bus, t, life, gain, attack, hold))
    o.start(t)
    o.stop(t + life)
  }

  hiss(bus, t, from, to, life, gain, q = 0.8, attack = 0.002) {
    const n = this.ctx.createBufferSource(),
      f = this.ctx.createBiquadFilter()
    n.buffer = this.noise
    f.type = 'bandpass'
    f.Q.value = q
    f.frequency.setValueAtTime(from, t)
    f.frequency.exponentialRampToValueAtTime(to, t + life * 0.55)
    n.connect(f).connect(this.envelope(bus, t, life, gain, attack))
    n.start(t, rand(0, 2))
    n.stop(t + life)
  }

  // Schedule on the audio clock ahead of the render thread. Skip missed
  // notes if the browser stalls rather than replaying them all at once.
  schedule() {
    const now = this.ctx.currentTime
    while (this.next < now + 0.5) {
      const t = this.next,
        i = this.beat % 16
      const [root, chord, melody] = score[(this.beat >> 4) % score.length]
      this.next += eighth
      this.beat++
      if (t < now) continue
      if (i === 0) {
        chord.forEach((m, k) => {
          const f = hz(m)
          this.note(k % 2 ? this.left : this.right, t, 'sine', f, f, 6.8, 0.014, 0.88, 2.9)
          this.note(
            k % 2 ? this.right : this.left,
            t,
            'triangle',
            f * 1.004,
            f * 1.003,
            6.1,
            0.009,
            1.3,
            2.2,
          )
        })
      }
      if ([0, 3, 6, 8, 11, 14].includes(i)) {
        const f = hz(root + (i === 14 ? 12 : 0))
        this.note(this.music, t, 'triangle', f, f, 0.85, 0.054, 0.018)
      }
      if (i % 4 === 0) this.note(this.music, t, 'sine', 104, 45, 0.34, 0.067, 0.005)
      if (i % 4 === 2) this.hiss(this.music, t, 4200, 2800, 0.125, 0.032, 1.45, 0.007)
      for (const [slot, m] of melody) {
        if (i !== slot) continue
        const f = hz(m),
          side = i % 2 ? this.left : this.right
        this.note(side, t, 'sine', f, f, 1.55, 0.032, 0.016)
        this.note(side, t, 'sine', f * 2.005, f * 2, 0.46, 0.008, 0.005)
      }
    }
  }

  // Tune the oscillator to the actual accumulated energy. A release,
  // swap or interruption fades the note out even on a partial charge.
  charge(power) {
    if (!this.ctx) return
    const t = this.ctx.currentTime
    if (!power || this.paused || this.muted) {
      if (this.coil) {
        this.coil.amp.gain.setTargetAtTime(0, t, 0.007)
        for (const o of this.coil.tones) o.stop(t + 0.056)
        this.coil = null
      }
      return
    }
    if (!this.coil) {
      const amp = this.bus(this.fx, 0)
      const tones = ['sine', 'triangle'].map((type, i) => {
        const o = this.ctx.createOscillator()
        o.type = type
        o.connect(this.bus(amp, i ? 0.23 : 1))
        o.start(t)
        return o
      })
      this.coil = { amp, tones }
    }
    const { amp, tones } = this.coil
    amp.gain.setTargetAtTime(0.067 * Math.sqrt(power), t, 0.023)
    const f = 152 * 2 ** (1.85 * power)
    tones[0].frequency.setTargetAtTime(f, t, 0.019)
    tones[1].frequency.setTargetAtTime(2 * f + 5, t, 0.019)
  }

  play(name, pan = 0, volume = 1) {
    if (!this.ctx || this.paused || this.muted || document.hidden || volume <= 0) return
    if (name === 'rapidShot') {
      // Separate the two barrels slightly without shifting Vex off screen.
      this.rapidSide = -(this.rapidSide || 1)
      pan += 0.1 * this.rapidSide * (1 - Math.abs(pan))
    }
    const t = this.ctx.currentTime,
      b = pan || volume !== 1 ? this.bus(this.fx, volume, pan) : this.fx
    const p = rand(0.955, 1.045)
    const tone = (at, f, end, life, amp, type = 'sine', attack = 0.002) =>
      this.note(b, t + at, type, f, end, life, amp, attack)
    const air = (at, f, end, life, amp, q, attack) =>
      this.hiss(b, t + at, f, end, life, amp, q, attack)
    const bell = (at, midi, life, amp) => {
      const f = hz(midi)
      tone(at, f, f, life, amp, 'sine', 0.007)
      tone(at, f * 2.01, f * 2, life * 0.44, amp * 0.27, 'sine', 0.004)
    }
    switch (name) {
      case 'jet':
        air(0, 910, 4800, 0.37, 0.66, 0.66, 0.017)
        air(0.038, 3700, 270, 0.52, 0.54)
        tone(0, 104, 330, 0.34, 0.21, 'triangle')
        tone(0.02, 126, 40, 0.42, 0.23)
        break
      case 'roll':
        air(0, 1100, 310, 0.39, 0.42, 0.6, 0.07)
        air(0.19, 820, 150, 0.37, 0.45)
        tone(0.185, 115, 48, 0.29, 0.22)
        air(0.51, 1950, 350, 0.19, 0.28)
        break
      case 'swap':
        air(0, 4700, 910, 0.058, 0.34)
        tone(0.055, 500, 200, 0.082, 0.16, 'triangle')
        bell(0.078, 78, 0.116, 0.061)
        break
      case 'toss':
        air(0, 370, 2660, 0.21, 0.45, 0.8, 0.032)
        tone(0.02, 360, 136, 0.22, 0.098, 'triangle')
        break
      case 'bounce':
        air(0, 3950, 860, 0.105, 0.44)
        tone(0, 320, 113, 0.17, 0.22, 'triangle')
        bell(0.012, 87, 0.18, 0.1)
        bell(0.44, 87, 0.1, 0.068)
        bell(0.74, 92, 0.09, 0.078)
        break
      case 'blast':
        air(0, 4200, 340, 0.44, 0.85)
        air(0.027, 990, 78, 1.17, 0.9)
        tone(0, 189, 37, 0.8, 0.6, 'triangle')
        tone(0.03, 96, 31, 0.94, 0.49)
        for (let i = 0; i < 5; i++) air(rand(0.08, 0.37), 3900, 510, 0.21, 0.24, 1.5)
        break
      case 'deploy':
        tone(0, 201, 61, 0.24, 0.38)
        air(0, 1400, 410, 0.21, 0.52)
        air(0.09, 215, 2145, 0.39, 0.31, 1.5, 0.098)
        bell(0.19, 74, 0.24, 0.098)
        bell(0.29, 81, 0.25, 0.087)
        break
      case 'turret':
        tone(0, 1910 * p, 290, 0.124, 0.145, 'triangle')
        tone(0.002, 376 * p, 125, 0.136, 0.19)
        air(0, 4260, 1250, 0.133, 0.3)
        break
      case 'guard':
        air(0, 490, 3200, 0.09, 0.17, 0.92, 0.014)
        tone(0, 291, 704, 0.097, 0.075, 'triangle')
        break
      case 'rapid':
        // Two staggered slide clicks lead into a 480 ms charge.
        this.rapidSide = 1
        for (const at of [0, 0.095]) {
          air(at, 4100, 920, 0.062, 0.29, 1.1)
          tone(at + 0.012, 436, 145, 0.08, 0.122, 'triangle')
        }
        tone(0.062, 174, 568, 0.408, 0.132, 'triangle', 0.092)
        tone(0.174, 320, 1138, 0.294, 0.112, 'sine', 0.105)
        air(0.12, 590, 4200, 0.36, 0.235, 1.24, 0.19)
        break
      case 'rapidShot':
        // Shorter, lighter than a single pistol. Leave a gap for the
        // opposite barrel's transient at the 90 ms firing interval.
        tone(0, (1550 + this.rapidSide * 72) * p, 259, 0.089, 0.164, 'triangle')
        tone(0.002, 277 * p, 92, 0.106, 0.225)
        air(0, 4880, 820, 0.073, 0.36, 1.08)
        break
      case 'intercept':
        // Stagger the two blade draws by 84 ms. The rising fifth cuts
        // through the falling gun sounds before Vex commits to her rush.
        for (const [at, f] of [
          [0, 587],
          [0.084, 880],
        ]) {
          air(at, 1350, 5600, 0.114, 0.36, 1.3, 0.015)
          tone(at, f * 2.79, f * 2.82, 0.104, 0.073)
          tone(at, f * 0.42, f, 0.196, 0.185, 'triangle', 0.026)
          tone(at + 0.018, f * 0.87, f * 2.01, 0.162, 0.084, 'sine', 0.042)
        }
        break
      case 'parry':
        // A rising ring above the normal impact marks the opening.
        tone(0.006, 420, 128, 0.15, 0.19, 'triangle')
        bell(0.019, 90, 0.42, 0.135)
        bell(0.066, 97, 0.48, 0.118)
        break
      case 'deflect':
        air(0, 6100, 1250, 0.13, 0.48, 1.1)
        tone(0, 1830 * p, 650, 0.074, 0.19, 'triangle')
        tone(0, 215, 75, 0.12, 0.22)
        bell(0.003, 86, 0.33, 0.143)
        bell(0.006, 93, 0.21, 0.08)
        break
      case 'slice':
        air(0, 790, 5100, 0.115, 0.36, 0.77, 0.039)
        air(0.049, 3200, 380, 0.14, 0.42)
        tone(0, 924 * p, 162, 0.185, 0.19, 'triangle')
        tone(0.018, 327, 78, 0.21, 0.19)
        break
      case 'cleave':
        air(0, 410, 3850, 0.14, 0.52, 0.75, 0.06)
        air(0.068, 3200, 190, 0.253, 0.49)
        tone(0.026, 676 * p, 108, 0.29, 0.21, 'triangle')
        tone(0.095, 185, 39, 0.27, 0.34)
        break
      case 'command':
        tone(0, 320, 525, 0.245, 0.18, 'triangle')
        tone(0.125, 525, 790, 0.38, 0.145)
        tone(0.15, 263, 395, 0.46, 0.105)
        air(0.06, 360, 1460, 0.48, 0.19)
        break
      case 'officerShot':
        tone(0, 1880 * p, 310, 0.179, 0.24, 'triangle')
        tone(0.004, 482, 66, 0.235, 0.36)
        air(0, 5250, 710, 0.14, 0.46)
        air(0.037, 1720, 260, 0.23, 0.31)
        break
      case 'pistol':
        tone(0, 1585 * p, 236, 0.156, 0.21, 'triangle')
        tone(0.002, 279, 79, 0.168, 0.3)
        air(0, 4900, 690, 0.13, 0.49)
        air(0.016, 1620, 300, 0.196, 0.28)
        break
      case 'discharge':
        tone(0, 1100 * p, 95, 0.37, 0.17, 'triangle')
        tone(0.012, 101, 32, 0.78, 0.35)
        air(0.016, 5100, 750, 0.48, 0.38, 1.3)
        break
      case 'shotgun':
        tone(0, 187, 40, 0.45, 0.4, 'triangle')
        tone(0.013, 104, 38, 0.56, 0.43)
        air(0.001, 6050, 242, 0.44, 0.74)
        air(0.18, 910, 2500, 0.156, 0.32)
        air(0.264, 3750, 660, 0.1, 0.34)
        tone(0.264, 320, 81, 0.087, 0.21)
      case 'shot':
        air(0, 3400, 450, 0.14, 0.63)
        air(0.009, 1100, 290, 0.28, 0.4)
        tone(0, 194 * p, 58, 0.19, 0.46)
        tone(0.002, 890 * p, 128 * p, 0.145, 0.205, 'triangle')
        air(0.054, 5100, 2100, 0.065, 0.16, 1.3)
        break
      case 'enemy':
        air(0, 6200, 1850, 0.065, 0.29, 1.15)
        tone(0, 1980 * p, 365 * p, 0.161, 0.141, 'triangle')
        tone(0.004, 975 * p, 202, 0.207, 0.162)
        tone(0.021, 1470 * p, 520, 0.124, 0.047)
        break
      case 'hit':
      case 'crit':
        air(0, 5300, 1400, 0.09, 0.59, 1.6)
        tone(0, 380 * p, 136, 0.073, 0.22, 'triangle')
        tone(0.004, 1480 * p, 840, 0.083, 0.104)
        if (name === 'crit') {
          bell(0.018, 86, 0.23, 0.122)
          bell(0.057, 93, 0.25, 0.086)
        }
        break
      case 'kill':
        air(0, 2500, 220, 0.59, 0.69)
        tone(0, 138, 38, 0.56, 0.46, 'triangle')
        tone(0.015, 865 * p, 62, 0.37, 0.16)
        for (let i = 0; i < 4; i++) air(rand(0.04, 0.21), 3900, 550, 0.125, 0.26, 1.3)
        bell(0.066, 81, 0.36, 0.13)
        break
      case 'hurt':
        air(0, 1150, 150, 0.48, 0.8)
        tone(0, 155, 44, 0.41, 0.47, 'triangle')
        tone(0, 183, 53, 0.36, 0.28, 'triangle')
        tone(0.045, 518, 213, 0.21, 0.102)
        break
      case 'dash':
        air(0, 280, 3400, 0.35, 0.44, 0.78, 0.084)
        air(0.07, 1800, 210, 0.58, 0.65, 0.6, 0.03)
        tone(0, 74, 195, 0.31, 0.24, 'sine', 0.045)
        tone(0.09, 132, 44, 0.42, 0.28)
        break
      case 'splash':
        air(0, 4400 * p, 560, 0.24, 0.15, 1.1)
        air(0.047, 1680, 3200 * p, 0.27, 0.083, 2.5)
        tone(0.087, 490, 1030 * p, 0.05, 0.035)
        tone(0.15, 650, 1270, 0.07, 0.021)
        break
      case 'step': {
        this.rightFoot = !this.rightFoot
        const weight = this.rightFoot ? 1 : 0.82
        air(0, rand(830, 1260), 250, 0.147, 0.17 * weight)
        tone(0, 141 * p * weight, 58, 0.134, 0.102 * weight)
        air(rand(0.017, 0.045), rand(2600, 3900), 1240, 0.119, rand(0.069, 0.103), 1.4)
        break
      }
      case 'reload':
        air(0, 2700, 920, 0.097, 0.38)
        tone(0, 350, 155, 0.115, 0.16, 'triangle')
        air(0.072, 730, 2900, 0.33, 0.35, 1.7, 0.054)
        air(0.39, 2400, 310, 0.265, 0.49, 1.1, 0.064)
        air(0.56, 3200, 1220, 0.114, 0.48)
        tone(0.56, 330, 105, 0.15, 0.24, 'triangle')
        tone(0.625, 1480, 940, 0.078, 0.081)
        break
      case 'ready':
        air(0, 3050, 740, 0.1, 0.34)
        bell(0, 74, 0.17, 0.122)
        bell(0.055, 81, 0.2, 0.091)
        break
      case 'wave':
        tone(0, 82, 52, 0.95, 0.23, 'triangle', 0.032)
        bell(0, 62, 0.6, 0.16)
        bell(0.155, 69, 0.7, 0.16)
        bell(0.31, 76, 0.9, 0.134)
        break
      case 'win':
      case 'lose': {
        const won = name === 'win'
        const notes = won ? [62, 69, 74, 77, 81, 84, 86] : [69, 65, 64, 62, 57, 50]
        notes.forEach((m, i) => bell(i * (won ? 0.128 : 0.21), m, 1.72, 0.13))
        tone(0, won ? 73 : 103, won ? 73 : 49, 2.6, 0.28, 'triangle', 0.054)
        break
      }
      case 'click':
        tone(0, 1045, 704, 0.075, 0.11)
        air(0, 3620, 1550, 0.05, 0.144)
        break
      case 'empty':
        air(0, 2330, 1820, 0.064, 0.27, 1.5)
        tone(0, 272, 131, 0.08, 0.146, 'triangle')
        break
    }
  }
}
