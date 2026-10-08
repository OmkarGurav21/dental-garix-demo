import wordsJson from "../vo/words.json";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const TOTAL = 1800;

export type Seg = { id: number; start: number; dur: number };

export const SEGS: Seg[] = [
  { id: 1, start: 0, dur: 98 },
  { id: 2, start: 98, dur: 162 },
  { id: 3, start: 260, dur: 158 },
  { id: 4, start: 418, dur: 246 },
  { id: 5, start: 664, dur: 212 },
  { id: 6, start: 876, dur: 146 },
  { id: 7, start: 1022, dur: 216 },
  { id: 8, start: 1238, dur: 226 },
  { id: 9, start: 1464, dur: 161 },
  { id: 10, start: 1625, dur: 175 },
];

export type W = { t: number; d: number; w: string };

type WordsFile = Record<string, { words: W[] }>;

const parsed = wordsJson as unknown as WordsFile;

export const WORDS: Record<number, W[]> = Object.fromEntries(
  Object.entries(parsed).map(([k, v]) => [Number(k), v.words])
);

export type Sfx = { src: string; at: number; vol: number };

type RelSfx = { seg: number; rel: number; src: string; vol: number };

const relSfx: RelSfx[] = [
  { seg: 3, rel: 2, src: "audio/sting.wav", vol: 0.6 },
  { seg: 4, rel: 104, src: "audio/pop.wav", vol: 0.45 },
  { seg: 4, rel: 162, src: "audio/pop.wav", vol: 0.4 },
  { seg: 4, rel: 184, src: "audio/pop.wav", vol: 0.45 },
  { seg: 5, rel: 103, src: "audio/pop.wav", vol: 0.4 },
  { seg: 5, rel: 128, src: "audio/bell.wav", vol: 0.6 },
  { seg: 5, rel: 147, src: "audio/ding.wav", vol: 0.5 },
  { seg: 5, rel: 165, src: "audio/pop.wav", vol: 0.4 },
  { seg: 6, rel: 30, src: "audio/bell.wav", vol: 0.55 },
  { seg: 6, rel: 100, src: "audio/pop.wav", vol: 0.45 },
  { seg: 7, rel: 158, src: "audio/ding.wav", vol: 0.5 },
  { seg: 8, rel: 45, src: "audio/pop.wav", vol: 0.4 },
  { seg: 8, rel: 91, src: "audio/pop.wav", vol: 0.4 },
  { seg: 8, rel: 170, src: "audio/ding.wav", vol: 0.5 },
  { seg: 9, rel: 75, src: "audio/pop.wav", vol: 0.25 },
  { seg: 9, rel: 102, src: "audio/pop.wav", vol: 0.25 },
  { seg: 9, rel: 126, src: "audio/pop.wav", vol: 0.3 },
  { seg: 10, rel: 118, src: "audio/chime.wav", vol: 0.5 },
];

const segStart = (id: number) => SEGS.find((s) => s.id === id)!.start;

const whooshes: Sfx[] = SEGS.slice(1).map((s) => ({
  src: "audio/whoosh.wav",
  at: s.start - 14,
  vol: 0.08,
}));

export const SFX: Sfx[] = [
  ...whooshes,
  ...relSfx.map((s) => ({ src: s.src, at: segStart(s.seg) + s.rel, vol: s.vol })),
];
