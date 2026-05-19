// ─── Checkout Audio System ─────────────────
// Uses Web Audio API — no external files needed

class CheckoutAudioManager {
  private ctx: AudioContext | null = null

  private getCtx(): AudioContext {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
    return this.ctx
  }

  // ─── Play a tone ───────────────────────────
  private playTone(
    frequency: number,
    duration:  number,
    type:      OscillatorType = "sine",
    volume:    number = 0.3,
    delay:     number = 0
  ) {
    try {
      const ctx      = this.getCtx()
      const osc      = ctx.createOscillator()
      const gain     = ctx.createGain()

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.type      = type
      osc.frequency.setValueAtTime(frequency, ctx.currentTime + delay)

      gain.gain.setValueAtTime(0, ctx.currentTime + delay)
      gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + delay + 0.01)
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + delay + duration)

      osc.start(ctx.currentTime + delay)
      osc.stop(ctx.currentTime + delay + duration + 0.05)
    } catch {}
  }

  // ─── Add to cart ───────────────────────────
  addToCart() {
    this.playTone(523, 0.1, "sine", 0.2)       // C5
    this.playTone(659, 0.1, "sine", 0.2, 0.1)  // E5
    this.playTone(784, 0.15, "sine", 0.2, 0.2) // G5
  }

  // ─── Remove from cart ──────────────────────
  removeFromCart() {
    this.playTone(784, 0.1, "sine", 0.15)
    this.playTone(523, 0.15, "sine", 0.15, 0.1)
  }

  // ─── Step completed ────────────────────────
  stepComplete() {
    this.playTone(440, 0.08, "sine", 0.2)
    this.playTone(554, 0.08, "sine", 0.2, 0.09)
    this.playTone(659, 0.12, "sine", 0.2, 0.18)
  }

  // ─── Processing payment ────────────────────
  processing() {
    // Subtle pulsing tick
    for (let i = 0; i < 6; i++) {
      this.playTone(880, 0.05, "sine", 0.1, i * 0.25)
    }
  }

  // ─── Payment success ───────────────────────
  success() {
    // Triumphant chord sequence
    const notes = [
      { freq: 523, delay: 0    },  // C5
      { freq: 659, delay: 0.1  },  // E5
      { freq: 784, delay: 0.2  },  // G5
      { freq: 1047,delay: 0.3  },  // C6
      { freq: 1319,delay: 0.45 },  // E6
    ]
    notes.forEach(({ freq, delay }) => {
      this.playTone(freq, 0.4, "sine", 0.25, delay)
    })
    // Add sparkle
    setTimeout(() => {
      this.playTone(2093, 0.2, "sine", 0.15)
      this.playTone(2637, 0.2, "sine", 0.12, 0.1)
    }, 600)
  }

  // ─── Payment failed ────────────────────────
  failed() {
    this.playTone(300, 0.3, "sawtooth", 0.3)
    this.playTone(200, 0.4, "sawtooth", 0.3, 0.3)
  }

  // ─── Button click ──────────────────────────
  click() {
    this.playTone(800, 0.05, "sine", 0.1)
  }

  // ─── Hover ─────────────────────────────────
  hover() {
    this.playTone(1200, 0.03, "sine", 0.05)
  }

  // ─── Input focus ───────────────────────────
  focus() {
    this.playTone(660, 0.06, "sine", 0.08)
  }

  // ─── Quantity update ───────────────────────
  quantityUp() {
    this.playTone(660, 0.08, "sine", 0.15)
  }

  quantityDown() {
    this.playTone(550, 0.08, "sine", 0.15)
  }

  // ─── Notification / alert ──────────────────
  notify() {
    this.playTone(880, 0.1, "sine", 0.2)
    this.playTone(1100, 0.15, "sine", 0.2, 0.12)
  }

  // ─── Typing sound ──────────────────────────
  type() {
    const freq = 200 + Math.random() * 100
    this.playTone(freq, 0.03, "square", 0.03)
  }
}

// ─── Singleton ─────────────────────────────
export const audio = new CheckoutAudioManager()