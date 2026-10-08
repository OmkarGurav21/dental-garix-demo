const fs = require("fs");
const path = require("path");

const SR = 48000;
const out = (name) => path.join(__dirname, "audio", name);
fs.mkdirSync(path.join(__dirname, "audio"), { recursive: true });

let seed = 7;
function rnd() {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return (seed / 0x7fffffff) * 2 - 1;
}

function writeStereoWav(file, L, R, gain = 1) {
  const n = L.length;
  const data = Buffer.alloc(n * 4);
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const g = (peak > 0 ? 0.89 / peak : 1) * gain;
  for (let i = 0; i < n; i++) {
    const l = Math.tanh(L[i] * g * 1.1);
    const r = Math.tanh(R[i] * g * 1.1);
    data.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(l * 32767))), i * 4);
    data.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(r * 32767))), i * 4 + 2);
  }
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(2, 22);
  header.writeUInt32LE(SR, 24);
  header.writeUInt32LE(SR * 4, 28);
  header.writeUInt16LE(4, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(data.length, 40);
  fs.writeFileSync(file, Buffer.concat([header, data]));
  console.log("wrote", file, (data.length / 1024 / 1024).toFixed(2), "MB");
}

// ================= SCENE-CHANGE WHOOSH (soft) =================
// Gentle dark air sweep: low bandpass ceiling, no sub thump, felt more than heard.
{
  const DUR = 0.45;
  const n = Math.round(DUR * SR);
  const L = new Float32Array(n), R = new Float32Array(n);

  // per-channel sweep multipliers + tiny delay for width
  const chans = [
    { arr: L, cutMul: 0.92, noiseDelay: 0 },
    { arr: R, cutMul: 1.1, noiseDelay: Math.round(0.007 * SR) },
  ];

  for (const ch of chans) {
    // Chamberlin SVF state
    let lp = 0, bp = 0;
    for (let i = 0; i < n; i++) {
      const p = i / n;
      // asymmetric sweep: soft rise, longer tail down
      const sweep = Math.sin(Math.PI * Math.pow(p, 0.72)) ** 1.4;
      const cutoff = (200 + 2200 * sweep) * ch.cutMul;
      const fc = 2 * Math.sin((Math.PI * Math.min(cutoff, 14000)) / SR);
      const q = 0.18;
      const x = rnd();
      const hp = x - lp - 0.9 * q * bp;
      bp += fc * hp;
      lp += fc * bp;
      // envelope: quick attack, skewed decay
      const atk = Math.min(1, p / 0.18);
      const rel = Math.pow(Math.max(0, 1 - p), 1.5);
      const env = atk * rel;
      ch.arr[i] = bp * env * 1.1;
    }
    // separate low body (one-pole on same noise, re-run)
    let bl = 0;
    const nz = new Float32Array(n);
    for (let i = 0; i < n; i++) nz[i] = rnd();
    for (let i = 0; i < n; i++) {
      const p = i / n;
      bl += 0.04 * (nz[i] - bl);
      const atk = Math.min(1, p / 0.22);
      const rel = Math.pow(Math.max(0, 1 - p), 1.35);
      ch.arr[i] += bl * atk * rel * 3.2;
    }
  }

  writeStereoWav(out("whoosh.wav"), L, R, 0.72);
}

// ================= BRAND STING (Shot 3 logo reveal) =================
// FM bell arpeggio A5-E6-A6 + shimmer + sub weight + soft reverb tail.
{
  const DUR = 2.3;
  const n = Math.round(DUR * SR);
  const L = new Float32Array(n), R = new Float32Array(n);

  function fmBell(t0, f, amp, decay, ratio, index, pan) {
    const start = Math.round(t0 * SR);
    for (let i = start; i < n; i++) {
      const t = (i - start) / SR;
      const env = Math.exp(-t / decay) * Math.min(1, t / 0.004);
      const modEnv = Math.exp(-t / (decay * 0.32));
      const mod = Math.sin(2 * Math.PI * f * ratio * t) * index * modEnv;
      const v = Math.sin(2 * Math.PI * f * t + mod) * env * amp;
      L[i] += v * Math.min(1, pan + 0.5);
      R[i] += v * Math.min(1, 1.5 - pan);
    }
  }

  // arpeggio: A5 -> E6 -> A6 (open 5ths, brand-reveal feel)
  fmBell(0.0, 880.0, 0.5, 1.15, 3.01, 5.5, 0.35);
  fmBell(0.07, 1318.51, 0.4, 1.0, 3.01, 5.0, 0.62);
  fmBell(0.14, 1760.0, 0.3, 0.9, 2.99, 4.5, 0.78);

  // shimmer partials (detuned highs)
  fmBell(0.0, 2640.0, 0.1, 0.7, 2.0, 3.0, 0.25);
  fmBell(0.14, 3520.0, 0.07, 0.6, 2.0, 3.0, 0.85);

  // low support note A2 for weight
  fmBell(0.0, 110.0, 0.35, 1.3, 2.0, 2.5, 0.5);

  // airy noise shimmer spray at strike
  {
    let hpS = 0, prev = 0;
    const start = 0;
    for (let i = 0; i < Math.round(0.5 * SR); i++) {
      const t = i / SR;
      const x = rnd();
      hpS = 0.82 * (hpS + x - prev);
      prev = x;
      const env = Math.exp(-t / 0.12) * Math.min(1, t / 0.005);
      const v = (hpS - prev) * env * 0.5;
      L[i] += v * 1.1;
      R[i] += v * 0.9;
    }
  }

  // soft reverb: feedback delay taps
  {
    const taps = [0.037, 0.061, 0.091, 0.131, 0.177];
    for (const d0 of taps) {
      const d = Math.round(d0 * SR);
      const fb = new Float32Array(n);
      let acc = 0;
      for (let i = 0; i < n; i++) {
        const x = i >= d ? L[i - d] + R[i - d] : 0;
        acc = acc * 0.62 + x * 0.3;
        fb[i] = acc;
      }
      for (let i = 0; i < n; i++) {
        L[i] += fb[i] * 0.11;
        R[i] += fb[(i + 211) % n] * 0.11;
      }
    }
  }

  writeStereoWav(out("sting.wav"), L, R, 0.72);
}

console.log("done");
