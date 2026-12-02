// Goldleaf Hollow — synthesized music and sound effects (WebAudio, no
// audio files). Written fresh for the v3 rewrite. Everything is guarded:
// headless browsers may refuse an AudioContext, and the game must never
// crash because of sound.

const MELODY = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 392.0];
const BASS = [130.81, 146.83, 164.81, 196.0];

export function createAudio() {
  return {
    ctx: null,
    muted: false,
    musicTimer: null,
    step: 0,
    ensure() {
      if (this.ctx) return true;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        this.ctx = new AC();
        return true;
      } catch {
        return false;
      }
    },
    tone(freq, dur, type = 'sine', vol = 0.12, when = 0) {
      if (this.muted || !this.ensure()) return;
      try {
        if (this.ctx.state === 'suspended') void this.ctx.resume();
        const t0 = this.ctx.currentTime + when;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0, t0);
        gain.gain.linearRampToValueAtTime(vol, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t0);
        osc.stop(t0 + dur + 0.05);
      } catch {
        /* sound is decoration; never break the game */
      }
    },
    click() { this.tone(660, 0.08, 'triangle', 0.08); },
    plant() {
      this.tone(392, 0.12, 'sine', 0.12);
      this.tone(523.25, 0.16, 'sine', 0.1, 0.07);
    },
    water() {
      this.tone(1200, 0.25, 'sine', 0.05);
      this.tone(900, 0.3, 'sine', 0.05, 0.08);
    },
    harvest() {
      this.tone(784, 0.12, 'triangle', 0.12);
      this.tone(1046.5, 0.2, 'triangle', 0.12, 0.08);
    },
    coin() {
      this.tone(988, 0.1, 'square', 0.05);
      this.tone(1318.5, 0.18, 'square', 0.05, 0.07);
    },
    quest() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.1, i * 0.09));
    },
    startMusic() {
      if (this.musicTimer) return;
      // A slow music-box loop: one melody note per beat, a soft bass
      // note every fourth beat. The timer is the only scheduler; the
      // melody step survives mute toggles so the tune never restarts.
      this.musicTimer = setInterval(() => {
        if (this.muted || document.hidden) return;
        const i = this.step % MELODY.length;
        this.tone(MELODY[i], 0.5, 'sine', 0.045);
        if (i % 4 === 0) this.tone(BASS[(this.step / 4 | 0) % BASS.length], 1.4, 'sine', 0.05);
        this.step += 1;
      }, 520);
    },
    stopMusic() {
      if (this.musicTimer) clearInterval(this.musicTimer);
      this.musicTimer = null;
    },
    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    },
  };
}
