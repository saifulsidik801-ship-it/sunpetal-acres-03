// Goldleaf Hollow — all sound is synthesized with WebAudio: no audio files,
// just oscillators and filtered noise. A gentle music loop and little
// effect blips for plant, water, harvest, coins and the festival.

let audioCtx = null;
let musicOn = true;
let musicTimer = null;
let masterGain = null;

export function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.5;
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type = 'sine', vol = 0.2, when = 0) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g);
  g.connect(masterGain);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol = 0.15, freq = 800) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.value = vol;
  src.connect(filter);
  filter.connect(g);
  g.connect(masterGain);
  src.start();
}

export const sfx = {
  plant() { tone(420, 0.12, 'triangle', 0.25); tone(640, 0.14, 'triangle', 0.18, 0.07); },
  water() { noiseBurst(0.35, 0.18, 1200); tone(300, 0.2, 'sine', 0.08, 0.05); },
  harvest() { tone(660, 0.1, 'triangle', 0.22); tone(880, 0.12, 'triangle', 0.22, 0.08); tone(1320, 0.16, 'sine', 0.15, 0.16); },
  coin() { tone(990, 0.08, 'square', 0.1); tone(1320, 0.12, 'square', 0.1, 0.06); },
  error() { tone(160, 0.18, 'sawtooth', 0.12); },
  click() { tone(700, 0.05, 'triangle', 0.15); },
  dayEnd() { tone(523, 0.15, 'triangle', 0.2); tone(659, 0.15, 'triangle', 0.2, 0.12); tone(784, 0.25, 'triangle', 0.2, 0.24); },
  chicken() { tone(700, 0.07, 'square', 0.1); tone(900, 0.07, 'square', 0.1, 0.09); tone(650, 0.09, 'square', 0.1, 0.18); },
  festival() {
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.22, 'triangle', 0.22, i * 0.14));
  },
};

// A calm music loop: soft plucked notes over a slow bass, in C major.
// Notes are scheduled one bar at a time so the loop never drifts.
const MELODY = [523, 659, 784, 659, 880, 784, 659, 523, 587, 659, 698, 784, 659, 587, 523, 0];
const BASS = [131, 165, 175, 196];

export function startMusic() {
  if (!musicOn || musicTimer) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  let step = 0;
  const bar = () => {
    if (!musicOn) return;
    const now = ctx.currentTime;
    const note = MELODY[step % MELODY.length];
    if (note) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = note;
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.5);
    }
    if (step % 4 === 0) {
      const b = BASS[Math.floor(step / 4) % BASS.length];
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = b;
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.12, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 1);
    }
    step++;
  };
  musicTimer = setInterval(bar, 450);
}

export function stopMusic() {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}

export function toggleMusic() {
  musicOn = !musicOn;
  if (musicOn) startMusic();
  else stopMusic();
  return musicOn;
}

export function isMusicOn() { return musicOn; }
