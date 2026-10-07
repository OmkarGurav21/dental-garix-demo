import wordsJson from "../vo/words.json";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const TOTAL = 1800;

export type Seg = { id: number; start: number; dur: number };

export const SEGS: Seg[] = [
  { id: 1, start: 0, dur: 106 },
  { id: 2, start: 106, dur: 148 },
  { id: 3, start: 254, dur: 172 },
  { id: 4, start: 426, dur: 252 },
  { id: 5, start: 678, dur: 183 },
  { id: 6, start: 861, dur: 161 },
  { id: 7, start: 1022, dur: 207 },
  { id: 8, start: 1229, dur: 236 },
  { id: 9, start: 1465, dur: 171 },
  { id: 10, start: 1636, dur: 164 },
];

export type W = { t: number; d: number; w: string };

type WordsFile = Record<string, { words: W[] }>;

const parsed = wordsJson as unknown as WordsFile;

export const WORDS: Record<number, W[]> = Object.fromEntries(
  Object.entries(parsed).map(([k, v]) => [Number(k), v.words])
);

export type Sfx = { src: string; at: number; vol: number };

const whooshes = SEGS.slice(1).map((s) => ({
  src: "audio/whoosh.wav",
  at: s.start - 14,
  vol: 0.5,
}));

export const SFX: Sfx[] = [
  ...whooshes,
  { src: "audio/chime.wav", at: 256, vol: 0.55 },
  { src: "audio/pop.wav", at: 555, vol: 0.45 },
  { src: "audio/pop.wav", at: 612, vol: 0.35 },
  { src: "audio/pop.wav", at: 801, vol: 0.4 },
  { src: "audio/pop.wav", at: 835, vol: 0.45 },
  { src: "audio/bell.wav", at: 980, vol: 0.6 },
  { src: "audio/ding.wav", at: 1233, vol: 0.45 },
  { src: "audio/pop.wav", at: 1317, vol: 0.4 },
  { src: "audio/ding.wav", at: 1397, vol: 0.5 },
  { src: "audio/pop.wav", at: 1542, vol: 0.25 },
  { src: "audio/pop.wav", at: 1568, vol: 0.25 },
  { src: "audio/pop.wav", at: 1600, vol: 0.3 },
  { src: "audio/chime.wav", at: 1716, vol: 0.5 },
];
