const fs = require('fs');
const path = require('path');

const SR = 48000;
const DUR = 61;
const N = SR * DUR;
const BPM = 100;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;

const out = (name) => path.join(__dirname, 'audio', name);
fs.mkdirSync(path.join(__dirname, 'audio'), { recursive: true });

function buf(chn = 2) {
  return [new Float32Array(N), new Float32Array(N)].slice(0, chn);
}
function mul(a, g) { for (let i = 0; i < a.length; i++) a[i] *= g; }
function add(dst, src, g = 1) { for (let i = 0; i < dst.length; i++) dst[i] += src[i] * g; }

let seed = 42;
function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff * 2 - 1; }

function writeWav(file, L, R) {
  const n = L.length;
  const data = Buffer.alloc(n * 4);
  let peak = 0;
  for (let i = 0; i < n; i++) { peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); }
  const g = peak > 0 ? 0.89 / peak : 1;
  for (let i = 0; i < n; i++) {
    let l = Math.tanh(L[i] * g * 1.1), r = Math.tanh(R[i] * g * 1.1);
    data.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(l * 32767))), i * 4);
    data.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(r * 32767))), i * 4 + 2);
  }
  const header = Buffer.alloc(44);
  header.write('RIFF', 0); header.writeUInt32LE(36 + data.length, 4); header.write('WAVE', 8);
  header.write('fmt ', 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20);
  header.writeUInt16LE(2, 22); header.writeUInt32LE(SR, 24); header.writeUInt32LE(SR * 4, 28);
  header.writeUInt16LE(4, 32); header.writeUInt16LE(16, 34);
  header.write('data', 36); header.writeUInt32LE(data.length, 40);
  fs.writeFileSync(file, Buffer.concat([header, data]));
  console.log('wrote', file, (data.length / 1024 / 1024).toFixed(2), 'MB');
}

// ---------- MUSIC ----------
const L = new Float32Array(N), R = new Float32Array(N);

const CHORDS = [
  [110.0, 130.81, 164.81],   // Am
  [87.31, 110.0, 130.81],    // F
  [130.81, 164.81, 196.0],   // C
  [98.0, 123.47, 146.83],    // G
];
const ROOTS = [55.0, 43.65, 65.41, 49.0];

const hasDrums = (t) => t >= 9.6 && t < 58.6;
const hasArp = (t) => t >= 40.9;
const padGain = (t) => (t < 8.4 ? 0.55 : 1.0);

// Pad: detuned triangles per chord tone, one-pole lowpass, per-bar envelopes
{
  const bars = Math.ceil(DUR / BAR);
  for (let b = 0; b < bars; b++) {
    const t0 = b * BAR;
    const chord = CHORDS[b % 4];
    const seg = Math.round(BAR * SR) + Math.round(0.9 * SR);
    const start = Math.round(t0 * SR);
    for (let ti = 0; ti < chord.length; ti++) {
      const f = chord[ti];
      for (let det = -1; det <= 1; det++) {
        const fd = f * (1 + det * 0.004);
        const pan = det < 0 ? 0.85 : det > 0 ? 1.15 : 1.0;
        let ph = Math.random() * 0;
        for (let i = 0; i < seg; i++) {
          const idx = start + i;
          if (idx >= N) break;
          const t = i / SR;
          const env = Math.min(1, t / 0.5) * Math.min(1, Math.max(0, (BAR + 0.85 - t) / 0.85));
          ph += fd / SR;
          if (ph > 1) ph -= 1;
          const tri = Math.abs(2 * ph - 1) * 2 - 1;
          const v = tri * env * 0.045 * padGain(t0 + t);
          L[idx] += v * Math.min(1, pan);
          R[idx] += v * (2 - Math.min(1.15, pan)) / 1;
          if (pan > 1) { R[idx] = R[idx]; }
        }
      }
    }
  }
}
// fix pad panning properly (redo light): simple stereo spread via delay of R channel pad — skip, level already ok

// Sub bass per bar
for (let b = 0; b * BAR < DUR; b++) {
  const t0 = b * BAR;
  const f = ROOTS[b % 4];
  const start = Math.round(t0 * SR);
  const len = Math.round((BAR + 0.2) * SR);
  let ph = 0;
  for (let i = 0; i < len; i++) {
    const idx = start + i;
    if (idx >= N) break;
    const t = i / SR;
    const env = Math.min(1, t / 0.25) * Math.min(1, Math.max(0, (BAR + 0.2 - t) / 0.4));
    ph += f / SR;
    const v = Math.sin(2 * Math.PI * ph) * env * 0.28;
    L[idx] += v; R[idx] += v;
  }
}

// Kick
for (let beat = 0; beat * BEAT < DUR; beat++) {
  const t0 = beat * BEAT;
  if (!hasDrums(t0)) continue;
  if (beat % 4 === 2) continue; // lighter: skip beat 3
  const start = Math.round(t0 * SR);
  const len = Math.round(0.28 * SR);
  let ph = 0;
  for (let i = 0; i < len; i++) {
    const idx = start + i;
    if (idx >= N) break;
    const t = i / SR;
    const f = 45 + 90 * Math.exp(-t / 0.035);
    ph += f / SR;
    const env = Math.exp(-t / 0.09) * Math.min(1, t / 0.002);
    const v = Math.sin(2 * Math.PI * ph) * env * 0.5;
    L[idx] += v; R[idx] += v;
  }
}

// Hats (offbeat 8ths)
for (let beat = 0; beat * BEAT < DUR; beat++) {
  for (let half = 1; half <= 1; half++) {
    const t0 = beat * BEAT + BEAT * 0.5 * half;
    if (!hasDrums(t0)) continue;
    const start = Math.round(t0 * SR);
    const len = Math.round(0.05 * SR);
    let hp = 0, prev = 0;
    for (let i = 0; i < len; i++) {
      const idx = start + i;
      if (idx >= N) break;
      const t = i / SR;
      const x = rnd();
      hp = 0.75 * (hp + x - prev); prev = x;
      const env = Math.exp(-t / 0.015);
      const v = hp * env * 0.10;
      L[idx] += v * 0.9; R[idx] += v * 1.1;
    }
  }
}

// Arp (16ths) — plucky triangle with decay
if (true) {
  const sixteenth = BEAT / 4;
  for (let s = 0; s * sixteenth < DUR; s++) {
    const t0 = s * sixteenth;
    if (!hasArp(t0) || t0 > 57.5) continue;
    const bar = Math.floor(t0 / BAR);
    const chord = CHORDS[bar % 4];
    const note = chord[s % 3] * (s % 8 >= 6 ? 2 : 1);
    const start = Math.round(t0 * SR);
    const len = Math.round(0.3 * SR);
    let ph = 0;
    for (let i = 0; i < len; i++) {
      const idx = start + i;
      if (idx >= N) break;
      const t = i / SR;
      ph += note / SR;
      if (ph > 1) ph -= 1;
      const tri = Math.abs(2 * ph - 1) * 2 - 1;
      const env = Math.exp(-t / 0.07);
      const v = tri * env * 0.055;
      L[idx] += v; R[idx] += v * 0.95;
    }
  }
}

// Simple stereo ambience (delay taps) on music
{
  const d1 = Math.round(0.13 * SR), d2 = Math.round(0.21 * SR);
  const fb1 = new Float32Array(N), fb2 = new Float32Array(N);
  let a1 = 0, a2 = 0;
  const lp = (prev, x, g = 0.35) => prev + g * (x - prev);
  for (let i = 0; i < N; i++) {
    const xL = L[i], xR = R[i];
    const in1 = i >= d1 ? L[i - d1] : 0;
    const in2 = i >= d2 ? R[i - d2] : 0;
    a1 = lp(a1, in1 + a1 * 0.42);
    a2 = lp(a2, in2 + a2 * 0.42);
    fb1[i] = a1; fb2[i] = a2;
  }
  for (let i = 0; i < N; i++) {
    L[i] += fb1[i] * 0.16;
    R[i] += fb2[i] * 0.16;
  }
}

// Energy shaping: fade in, gentle duck near end
for (let i = 0; i < N; i++) {
  const t = i / SR;
  let g = Math.min(1, t / 1.5);
  if (t > 58.4) g *= Math.max(0, 1 - (t - 58.4) / 2.4);
  if (t > 40.9 && t < 41.4) g *= 0.85;
  L[i] *= g; R[i] *= g;
}

writeWav(out('music.wav'), L, R);

// ---------- SFX ----------
function monoBuf(sec) { return new Float32Array(Math.round(sec * SR)); }
function writeMonoWav(file, arr, g = 1) {
  const n = arr.length;
  const data = Buffer.alloc(n * 2);
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(arr[i]));
  const gg = (peak > 0 ? 0.85 / peak : 1) * g;
  for (let i = 0; i < n; i++) {
    const v = Math.tanh(arr[i] * gg);
    data.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(v * 32767))), i * 2);
  }
  const header = Buffer.alloc(44);
  header.write('RIFF', 0); header.writeUInt32LE(36 + data.length, 4); header.write('WAVE', 8);
  header.write('fmt ', 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22); header.writeUInt32LE(SR, 24); header.writeUInt32LE(SR * 2, 28);
  header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34);
  header.write('data', 36); header.writeUInt32LE(data.length, 40);
  fs.writeFileSync(file, Buffer.concat([header, data]));
  console.log('wrote', file);
}

// Whoosh 0.7s: noise, lowpass cutoff sweeping up then down, env bell
{
  const arr = monoBuf(0.7);
  let lp = 0;
  for (let i = 0; i < arr.length; i++) {
    const t = i / SR;
    const p = t / 0.7;
    const cutoff = 400 + 5200 * Math.sin(Math.PI * p) ** 1.5;
    const gcoef = Math.min(0.6, cutoff / (SR / 6));
    const x = rnd();
    lp += gcoef * (x - lp);
    const env = Math.sin(Math.PI * p) ** 2;
    arr[i] = lp * env;
  }
  writeMonoWav(out('whoosh.wav'), arr, 0.7);
}

// Chime: logo reveal — A5 + E6 bell with shimmer
{
  const arr = monoBuf(1.6);
  const parts = [[880, 0.5, 0], [1318.51, 0.3, 0.02], [1760, 0.16, 0.05], [523.25, 0.2, 0]];
  for (const [f, a, d0] of parts) {
    const start = Math.round(d0 * SR);
    for (let i = start; i < arr.length; i++) {
      const t = (i - start) / SR;
      arr[i] += Math.sin(2 * Math.PI * f * t) * Math.exp(-t / 0.55) * a;
    }
  }
  writeMonoWav(out('chime.wav'), arr, 0.75);
}

// Pop: soft UI tick
{
  const arr = monoBuf(0.12);
  for (let i = 0; i < arr.length; i++) {
    const t = i / SR;
    const f = 720 - 300 * (t / 0.12);
    arr[i] = Math.sin(2 * Math.PI * f * t) * Math.exp(-t / 0.028);
  }
  writeMonoWav(out('pop.wav'), arr, 0.7);
}

// Ding: success triple (C5 E5 G5)
{
  const arr = monoBuf(1.0);
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((f, k) => {
    const start = Math.round(k * 0.1 * SR);
    for (let i = start; i < arr.length; i++) {
      const t = (i - start) / SR;
      arr[i] += Math.sin(2 * Math.PI * f * t) * Math.exp(-t / 0.3) * 0.4;
    }
  });
  writeMonoWav(out('ding.wav'), arr, 0.7);
}

// Bell: room-call two-tone (like reception "called" bell)
{
  const arr = monoBuf(1.4);
  const seq = [[659.25, 0], [880, 0.22]];
  for (const [f, d0] of seq) {
    const start = Math.round(d0 * SR);
    for (let i = start; i < arr.length; i++) {
      const t = (i - start) / SR;
      arr[i] += (Math.sin(2 * Math.PI * f * t) + 0.4 * Math.sin(2 * Math.PI * f * 2 * t) + 0.2 * Math.sin(2 * Math.PI * f * 3 * t)) *
        Math.exp(-t / 0.4) * 0.35;
    }
  }
  writeMonoWav(out('bell.wav'), arr, 0.75);
}

console.log('done');
