import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { CLAMP } from "./anim";
import { Bg } from "./components";
import { Shot1, Shot2, Shot3, Shot4, Shot5 } from "./shots1";
import { Shot6, Shot7, Shot8, Shot9, Shot10 } from "./shots2";
import { SEGS, SFX, TOTAL } from "./timeline";

const SHOTS: Record<number, React.FC> = {
  1: Shot1,
  2: Shot2,
  3: Shot3,
  4: Shot4,
  5: Shot5,
  6: Shot6,
  7: Shot7,
  8: Shot8,
  9: Shot9,
  10: Shot10,
};

export const Promo: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#080B10" }}>
      <Bg />
      {SEGS.map((seg) => {
        const Shot = SHOTS[seg.id];
        return (
          <Sequence
            key={seg.id}
            from={seg.start}
            durationInFrames={seg.dur}
            name={`Shot ${seg.id}`}
          >
            <Shot />
            <Audio src={staticFile(`vo/line${seg.id}_t.mp3`)} />
          </Sequence>
        );
      })}
      {SEGS.slice(1).map((seg) =>
        frame >= seg.start && frame < seg.start + 9 ? (
          <AbsoluteFill
            key={`flash-${seg.id}`}
            style={{
              background: "rgba(220,245,255,1)",
              opacity: interpolate(frame, [seg.start, seg.start + 9], [0.34, 0], CLAMP),
              pointerEvents: "none",
            }}
          />
        ) : null
      )}
      {SFX.map((s, i) => (
        <Sequence key={`sfx-${i}`} from={s.at} durationInFrames={70} name={`sfx ${i}`}>
          <Audio src={staticFile(s.src)} volume={s.vol} />
        </Sequence>
      ))}
      <Audio
        src={staticFile("audio/music.wav")}
        volume={(f) =>
          interpolate(f, [0, 20, TOTAL - 34, TOTAL - 4], [0, 0.3, 0.3, 0], CLAMP)
        }
      />
    </AbsoluteFill>
  );
};
