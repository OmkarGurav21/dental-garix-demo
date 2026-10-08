import React, { CSSProperties, ReactNode } from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CLAMP, p01, popIn, wave } from "./anim";
import { C, FONT, MONO } from "./theme";
import type { W } from "./timeline";

export const Bg: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <AbsoluteFill
      style={{
        backgroundImage:
          "radial-gradient(rgba(148,163,184,0.10) 1.6px, transparent 1.6px)",
        backgroundSize: "42px 42px",
        opacity: 0.55,
      }}
    />
    <Glow color="rgba(34,211,238,0.14)" size={950} left={140} top={330} />
    <Glow color="rgba(167,139,250,0.11)" size={850} left={980} top={1700} />
    <Glow color="rgba(244,63,94,0.07)" size={650} left={960} top={520} />
    <Glow color="rgba(16,185,129,0.06)" size={700} left={80} top={1550} />
    <AbsoluteFill
      style={{ boxShadow: "inset 0 0 280px rgba(0,0,0,0.72)" }}
    />
  </AbsoluteFill>
);

export const Glow: React.FC<{
  color: string;
  size: number;
  left: number;
  top: number;
  opacity?: number;
  blur?: number;
}> = ({ color, size, left, top, opacity = 1, blur = 46 }) => (
  <div
    style={{
      position: "absolute",
      width: size,
      height: size,
      left: left - size / 2,
      top: top - size / 2,
      background: `radial-gradient(circle, ${color} 0%, transparent 65%)`,
      opacity,
      filter: `blur(${blur}px)`,
      borderRadius: "50%",
      pointerEvents: "none",
    }}
  />
);

export const Shell: React.FC<{ children: ReactNode; delay?: number }> = ({
  children,
  delay = 0,
}) => {
  const f = useCurrentFrame();
  const a = p01(f, delay, delay + 7);
  return (
    <AbsoluteFill
      style={{ opacity: a, transform: `scale(${1.045 - 0.045 * a})` }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const WordCaption: React.FC<{
  words: W[];
  size?: number;
  highlight?: string[];
  maxWidth?: number;
  align?: "center" | "left";
  style?: CSSProperties;
  top?: number;
  left?: number;
  right?: number;
}> = ({
  words,
  size = 62,
  highlight = [],
  maxWidth = 950,
  align = "center",
  style,
  top,
  left,
  right,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absCenter = top !== undefined && left === undefined && right === undefined;
  return (
    <div
      style={{
        position: top === undefined ? undefined : "absolute",
        top,
        left: absCenter ? "50%" : left,
        right,
        transform: absCenter ? "translateX(-50%)" : undefined,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: align === "center" ? "center" : "flex-start",
        columnGap: Math.round(size * 0.22),
        rowGap: Math.round(size * 0.1),
        maxWidth,
        margin:
          top === undefined && left === undefined && right === undefined
            ? "0 auto"
            : undefined,
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.16,
        color: C.text,
        ...style,
      }}
    >
      {words.map((w, i) => {
        const at = Math.max(0, w.t * fps);
        const spoken = f >= at;
        const s = popIn(f, at, fps, 12);
        const active =
          spoken &&
          f < at + Math.max(w.d * fps + 9, 20) &&
          i < words.length - 1 + 1;
        const isHi = highlight.includes(w.w);
        const opacity = spoken
          ? interpolate(s, [0, 1], [0.3, 1], CLAMP)
          : 0.14;
        return (
          <span
            key={`${i}-${w.w}`}
            style={{
              display: "inline-block",
              opacity,
              color: active ? (isHi ? C.amber : C.cyan) : spoken ? C.text : C.ghost,
              transform: spoken
                ? `translateY(${(1 - s) * 12}px) scale(${0.95 + 0.05 * s})`
                : undefined,
            }}
          >
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

export const Chip: React.FC<{
  children: ReactNode;
  color?: string;
  mono?: boolean;
  size?: number;
  style?: CSSProperties;
}> = ({ children, color = C.cyan, mono = true, size = 26, style }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 12,
      padding: `${Math.round(size * 0.5)}px ${Math.round(size * 1.1)}px`,
      borderRadius: 999,
      border: `1.5px solid ${color}66`,
      background: `${color}14`,
      color,
      fontFamily: mono ? MONO : FONT,
      fontWeight: mono ? 700 : 700,
      fontSize: size,
      letterSpacing: mono ? 3 : 0,
      ...style,
    }}
  >
    {children}
  </div>
);

export const StatusPill: React.FC<{
  kind: "wait" | "arrived" | "chair" | "done" | "ready";
  label?: string;
  size?: number;
}> = ({ kind, label, size = 24 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = popIn(f, 0, fps, 11);
  const map: Record<string, { bg: string; fg: string; text: string }> = {
    wait: { bg: "rgba(245,158,11,0.15)", fg: C.amber, text: "WAITING" },
    arrived: { bg: "rgba(59,130,246,0.15)", fg: C.blue, text: "ARRIVED" },
    chair: { bg: "rgba(34,211,238,0.15)", fg: C.cyan, text: "IN CHAIR" },
    done: { bg: "rgba(16,185,129,0.15)", fg: C.emerald, text: "COMPLETED" },
    ready: { bg: "rgba(16,185,129,0.15)", fg: C.emerald, text: "READY" },
  };
  const m = map[kind];
  return (
    <div
      style={{
        display: "inline-flex",
        padding: `${Math.round(size * 0.5)}px ${Math.round(size * 0.9)}px`,
        borderRadius: 999,
        background: m.bg,
        color: m.fg,
        fontFamily: MONO,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: 2,
        border: `1px solid ${m.fg}55`,
        opacity: interpolate(s, [0, 1], [0, 1], CLAMP),
        transform: `scale(${0.7 + 0.3 * s})`,
      }}
    >
      {label ?? m.text}
    </div>
  );
};

export const CountUp: React.FC<{
  to: number;
  start: number;
  dur: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  style?: CSSProperties;
}> = ({ to, start, dur, prefix = "", suffix = "", decimals = 0, style }) => {
  const f = useCurrentFrame();
  const v = interpolate(f, [start, start + dur], [0, to], CLAMP);
  return (
    <span style={style}>
      {prefix}
      {v.toFixed(decimals)}
      {suffix}
    </span>
  );
};

export const PhoneFrame: React.FC<{
  children: ReactNode;
  width?: number;
  height?: number;
  style?: CSSProperties;
}> = ({ children, width = 560, height = 1080, style }) => (
  <div
    style={{
      width,
      height,
      borderRadius: 68,
      background: "linear-gradient(160deg, #1b2740, #101a2c)",
      padding: 12,
      boxShadow:
        "0 40px 90px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.06), 0 0 70px rgba(34,211,238,0.09)",
      ...style,
    }}
  >
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        borderRadius: 57,
        background: "#0B1220",
        overflow: "hidden",
        border: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 16,
          left: "50%",
          transform: "translateX(-50%)",
          width: 128,
          height: 34,
          borderRadius: 999,
          background: "#04070d",
          zIndex: 30,
        }}
      />
      {children}
    </div>
  </div>
);

export const GlassCard: React.FC<{
  children: ReactNode;
  style?: CSSProperties;
}> = ({ children, style }) => (
  <div
    style={{
      background: C.panel,
      border: `1px solid ${C.border}`,
      borderRadius: 34,
      boxShadow: "0 24px 60px rgba(0,0,0,0.35)",
      backdropFilter: "blur(18px)",
      ...style,
    }}
  >
    {children}
  </div>
);

export const ToothMark: React.FC<{
  size: number;
  color?: string;
  stroke?: number;
}> = ({ size, color = "#ffffff", stroke = 1.7 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={stroke}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M 8 3 C 5.5 3 3.5 5 3.5 7.5 C 3.5 9 4.3 10.3 5.5 11 V 18 C 5.5 19.7 6.8 21 8.5 21 C 10 21 11 20 11 18.5 V 15 H 13 V 18.5 C 13 20 14 21 15.5 21 C 17.2 21 18.5 19.7 18.5 18 V 11 C 19.7 10.3 20.5 9 20.5 7.5 C 20.5 5 18.5 3 16 3 C 14.5 3 13 4 12 5 C 11 4 9.5 3 8 3 Z" />
  </svg>
);

export const PulseRing: React.FC<{
  size: number;
  color: string;
  f: number;
  speed?: number;
  style?: CSSProperties;
}> = ({ size, color, f, speed = 7, style }) => {
  const w = wave(f, speed);
  return (
    <div
      style={{
        position: "absolute",
        width: size,
        height: size,
        borderRadius: "50%",
        border: `2px solid ${color}`,
        opacity: 0.15 + 0.5 * w,
        transform: `scale(${0.92 + 0.12 * w})`,
        boxShadow: `0 0 ${size / 4}px ${color}`,
        ...style,
      }}
    />
  );
};
