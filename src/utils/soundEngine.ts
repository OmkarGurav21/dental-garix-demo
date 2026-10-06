// Web Audio API Procedural Sound Synthesizer
// Clean, tactile acoustic chimes inspired by Apple iOS & Stripe UI

class SoundEngine {
  private ctx: AudioContext | null = null

  private getContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      this.ctx = new AudioCtx()
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume()
    }
    return this.ctx
  }

  // 1. Success Chime (When appointment is booked & token generated)
  // An ascending major chord chime (C5 -> E5 -> G5 -> C6)
  playBookingSuccess() {
    try {
      const ctx = this.getContext()
      const now = ctx.currentTime
      const notes = [523.25, 659.25, 783.99, 1046.50] // C5, E5, G5, C6

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()

        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, now + idx * 0.08)

        gain.gain.setValueAtTime(0.001, now + idx * 0.08)
        gain.gain.exponentialRampToValueAtTime(0.2, now + idx * 0.08 + 0.03)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.5)

        osc.connect(gain)
        gain.connect(ctx.destination)

        osc.start(now + idx * 0.08)
        osc.stop(now + idx * 0.08 + 0.55)
      })
    } catch {
      // Audio autoplay policy fallback
    }
  }

  // 2. Heads-Up Buzzer ("Be Ready! Only 1 patient ahead of you")
  // A gentle double-tap ping (A5 -> D6)
  playOnePatientAhead() {
    try {
      const ctx = this.getContext()
      const now = ctx.currentTime
      const pings = [880.0, 1174.66]

      pings.forEach((freq, idx) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()

        osc.type = 'triangle'
        osc.frequency.setValueAtTime(freq, now + idx * 0.14)

        gain.gain.setValueAtTime(0.001, now + idx * 0.14)
        gain.gain.exponentialRampToValueAtTime(0.25, now + idx * 0.14 + 0.02)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.4)

        osc.connect(gain)
        gain.connect(ctx.destination)

        osc.start(now + idx * 0.14)
        osc.stop(now + idx * 0.14 + 0.45)
      })
    } catch {
      // fallback
    }
  }

  // 3. Called in Chair Bell ("Ding Dong! Token #XX please proceed to Operatory")
  // Rich harmonic airport/hospital two-tone chime (F5 -> C5)
  playCalledInChair() {
    try {
      const ctx = this.getContext()
      const now = ctx.currentTime

      // Tone 1: High bell
      const osc1 = ctx.createOscillator()
      const gain1 = ctx.createGain()
      osc1.type = 'sine'
      osc1.frequency.setValueAtTime(698.46, now) // F5
      gain1.gain.setValueAtTime(0.3, now)
      gain1.gain.exponentialRampToValueAtTime(0.0001, now + 1.2)
      osc1.connect(gain1)
      gain1.connect(ctx.destination)
      osc1.start(now)
      osc1.stop(now + 1.25)

      // Tone 2: Warm fundamental resolving bell
      const osc2 = ctx.createOscillator()
      const gain2 = ctx.createGain()
      osc2.type = 'sine'
      osc2.frequency.setValueAtTime(523.25, now + 0.35) // C5
      gain2.gain.setValueAtTime(0.001, now + 0.35)
      gain2.gain.exponentialRampToValueAtTime(0.35, now + 0.38)
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + 1.8)
      osc2.connect(gain2)
      gain2.connect(ctx.destination)
      osc2.start(now + 0.35)
      osc2.stop(now + 1.85)
    } catch {
      // fallback
    }
  }

  // 4. Subtle Tactile UI Click
  playClick() {
    try {
      const ctx = this.getContext()
      const now = ctx.currentTime
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(1200, now)
      osc.frequency.exponentialRampToValueAtTime(400, now + 0.04)

      gain.gain.setValueAtTime(0.05, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04)

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(now)
      osc.stop(now + 0.04)
    } catch {
      // fallback
    }
  }

  // 5. Text-To-Speech Voice Announcement
  speakToken(tokenNumber: string, chairName: string) {
    try {
      if (!('speechSynthesis' in window)) return

      // Cancel any ongoing speech
      window.speechSynthesis.cancel()

      const utterance = new SpeechSynthesisUtterance(`Token number ${tokenNumber}, please proceed to ${chairName}`)
      
      // Find a good voice (prioritize Indian English female, then UK, then US)
      const voices = window.speechSynthesis.getVoices()
      let preferredVoice = voices.find(v => v.lang === 'en-IN' && v.name.includes('Female'))
      if (!preferredVoice) preferredVoice = voices.find(v => v.lang === 'en-IN')
      if (!preferredVoice) preferredVoice = voices.find(v => v.lang === 'en-GB' && v.name.includes('Female'))
      if (!preferredVoice) preferredVoice = voices.find(v => v.lang === 'en-GB')
      if (!preferredVoice) preferredVoice = voices.find(v => v.name.includes('Female'))
      
      if (preferredVoice) {
        utterance.voice = preferredVoice
      }

      utterance.rate = 0.9  // Slightly slower for clarity
      utterance.pitch = 1.05 // A tiny bit higher for a polite, clear tone

      // Play chime first, then delay speech slightly
      this.playCalledInChair()
      setTimeout(() => {
        window.speechSynthesis.speak(utterance)
      }, 1000) // Wait for the chime to ring out
    } catch {
      // fallback
    }
  }
}

export const sound = new SoundEngine()
