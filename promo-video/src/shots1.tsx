import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { lerp, p01, popIn, wave } from "./anim";
import {
  Chip,
  CountUp,
  GlassCard,
  Glow,
  PhoneFrame,
  PulseRing,
  Shell,
  StatusPill,
  ToothMark,
  WordCaption,
} from "./components";
import { C, FONT, MONO } from "./theme";
import { WORDS } from "./timeline";

const center = (top: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
  position: "absolute",
  left: "50%",
  transform: "translateX(-50%)",
  top,
  ...extra,
});

export const Shot1: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ringW = wave(f, 7);
  const chipIn = popIn(f, 8, fps);
  return (
    <Shell>
      <div style={center(320, { opacity: chipIn, transform: `translateX(-50%) scale(${0.7 + 0.3 * chipIn})` })}>
        <Chip color={C.amber}>THE PROBLEM</Chip>
      </div>
      <WordCaption
        words={WORDS[1]}
        size={96}
        top={460}
        maxWidth={920}
        highlight={["silent", "problem"]}
      />
      <div style={center(1150)}>
        <div
          style={{
            position: "relative",
            width: 360,
            height: 360,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <PulseRing size={360} color="rgba(245,158,11,0.8)" f={f} speed={7} />
          <PulseRing size={360} color="rgba(245,158,11,0.5)" f={f - 14} speed={7} />
          <div
            style={{
              width: 250,
              height: 250,
              borderRadius: "50%",
              border: "1px solid rgba(245,158,11,0.35)",
              background: "rgba(245,158,11,0.05)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
            }}
          >
            <div
              style={{
                fontFamily: MONO,
                fontWeight: 700,
                fontSize: 40,
                letterSpacing: 6,
                color: C.amber,
                opacity: 0.55 + 0.45 * ringW,
              }}
            >
              WAITING
            </div>
            <div style={{ fontFamily: MONO, fontSize: 22, color: C.dimmer, letterSpacing: 3 }}>
              . . .
            </div>
          </div>
        </div>
      </div>
      <div style={center(1610, { opacity: p01(f, 60, 80) })}>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 30, color: C.dim, letterSpacing: 1 }}>
          Every clinic. Every day.
        </div>
      </div>
    </Shell>
  );
};

export const Shot2: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = WORDS[2];
  const lines: { words: typeof w; left: number; rot: number; idx: string }[] = [
    { words: [w[0]], left: 90, rot: -1.6, idx: "01" },
    { words: [w[1]], left: 170, rot: 1.2, idx: "02" },
    { words: [w[2], w[3]], left: 110, rot: -0.8, idx: "03" },
  ];
  const quote = `${w
    .slice(4)
    .map((x) => x.w)
    .join(" ")}?`;
  const qs = popIn(f, w[4].t * fps, fps, 14);
  const jx = Math.sin(f * 1.35) * 3;
  const jy = Math.cos(f * 1.1) * 2.4;
  return (
    <Shell>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${jx}px, ${jy}px)` }}>
        {lines.map((line, li) => (
          <div
            key={li}
            style={{
              position: "absolute",
              top: 470 + li * 190,
              left: line.left,
              display: "flex",
              alignItems: "center",
              gap: 34,
              transform: `rotate(${line.rot}deg)`,
            }}
          >
            <div style={{ display: "flex", gap: 26 }}>
              {line.words.map((word, wi) => {
                const at = Math.max(0, word.t * fps);
                const s = popIn(f, at, fps, 12);
                return (
                  <span
                    key={wi}
                    style={{
                      fontFamily: FONT,
                      fontWeight: 800,
                      fontSize: 118,
                      letterSpacing: -2,
                      color: C.text,
                      opacity: interpolateSafe(s),
                      transform: `translateY(${(1 - s) * 40}px) scale(${0.85 + 0.15 * s})`,
                      display: "inline-block",
                    }}
                  >
                    {word.w.toUpperCase()}
                  </span>
                );
              })}
            </div>
            <div
              style={{
                fontFamily: MONO,
                fontWeight: 700,
                fontSize: 34,
                color: C.cyan,
                opacity: popIn(f, Math.max(0, line.words[line.words.length - 1].t * fps) + 8, fps),
                transform: `rotate(${-line.rot}deg)`,
              }}
            >
              {line.idx}
            </div>
          </div>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          top: 1240,
          left: 80,
          right: 80,
          padding: "46px 52px",
          borderRadius: 30,
          background: "rgba(245,158,11,0.07)",
          border: "1px solid rgba(245,158,11,0.3)",
          borderLeft: `7px solid ${C.amber}`,
          opacity: qs,
          transform: `translateY(${(1 - qs) * 46}px)`,
          boxShadow: "0 30px 70px rgba(0,0,0,0.4)",
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 58, color: C.amberSoft }}>
          &ldquo;{quote}&rdquo;
        </div>
        <div
          style={{
            marginTop: 18,
            fontFamily: MONO,
            fontSize: 25,
            letterSpacing: 4,
            color: C.amber,
            opacity: 0.85,
          }}
        >
          THE QUESTION EVERY LOBBY HEARS
        </div>
      </div>
    </Shell>
  );
};

function interpolateSafe(s: number) {
  return s;
}

export const Shot3: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = WORDS[3];
  const logo = popIn(f, 1, fps, 11);
  const mark = popIn(f, Math.max(6, w[1].t * fps), fps, 12);
  const sub1At = w[4].t * fps;
  const sub2At = w[7].t * fps;
  const sub1 = p01(f, sub1At, sub1At + 16);
  const sub2 = p01(f, sub2At, sub2At + 16);
  const div = p01(f, 34, 66);
  const gridScale = lerp(f, 0, 95, 1.16, 1);
  const glowW = wave(f, 9);
  const pills = [
    { t: 96, label: "REAL-TIME", color: C.cyan },
    { t: 108, label: "WHITE-LABEL", color: C.violet },
    { t: 120, label: "ZERO-PASSWORD", color: C.emerald },
  ];
  return (
    <Shell>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(rgba(34,211,238,0.16) 1.4px, transparent 1.4px)",
          backgroundSize: "46px 46px",
          transform: `scale(${gridScale})`,
          opacity: 0.5,
          maskImage: "radial-gradient(circle at 50% 45%, black 30%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(circle at 50% 45%, black 30%, transparent 75%)",
        }}
      />
      <Glow color={`rgba(34,211,238,${0.16 + 0.1 * glowW})`} size={800} left={540} top={760} />
      <div style={center(560, { opacity: logo, transform: `translateX(-50%) scale(${0.6 + 0.4 * logo})` })}>
        <div
          style={{
            width: 210,
            height: 210,
            borderRadius: 60,
            background: "linear-gradient(135deg, #06b6de, #2563eb)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 108,
            color: "#ffffff",
          boxShadow: `0 0 ${70 + 40 * glowW}px rgba(34,211,238,0.55), 0 30px 60px rgba(0,0,0,0.5)`,
        }}
      >
        <ToothMark size={104} stroke={1.55} />
      </div>
      </div>
      <div
        style={center(840, {
          opacity: mark,
          transform: `translateX(-50%) translateY(${(1 - mark) * 26}px)`,
          display: "flex",
          gap: 30,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 134,
          letterSpacing: `${22 * (1 - mark)}px`,
          color: C.text,
        })}
      >
        <span>GARIX</span>
        <span style={{ color: C.cyan }}>OS</span>
      </div>
      <div
        style={center(1040, {
          width: 210 * div,
          height: 3,
          background: `linear-gradient(90deg, transparent, ${C.cyan}, transparent)`,
          opacity: div,
        })}
      />
      <div style={{ position: "absolute", top: 1090, left: 0, width: "100%" }}>
        <div
          style={{
            textAlign: "center",
            fontFamily: FONT,
            fontWeight: 600,
            fontSize: 44,
            letterSpacing: 12,
            color: "#cbd5e1",
            opacity: sub1,
            transform: `translateY(${(1 - sub1) * 18}px)`,
          }}
        >
          THE LIVE OPERATING SYSTEM
        </div>
        <div
          style={{
            marginTop: 22,
            textAlign: "center",
            fontFamily: FONT,
            fontWeight: 600,
            fontSize: 44,
            letterSpacing: 12,
            color: "#cbd5e1",
            opacity: sub2,
            transform: `translateY(${(1 - sub2) * 18}px)`,
          }}
        >
          FOR YOUR DENTAL CLINIC
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1350,
          left: 0,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          gap: 22,
        }}
      >
        {pills.map((p) => {
          const s = popIn(f, p.t, fps);
          return (
            <div key={p.label} style={{ opacity: s, transform: `scale(${0.75 + 0.25 * s})` }}>
              <Chip color={p.color} size={24}>
                {p.label}
              </Chip>
            </div>
          );
        })}
      </div>
    </Shell>
  );
};

export const Shot4: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = WORDS[4];
  const phoneIn = p01(f, 0, 16);
  const float = f > 24 ? Math.sin((f - 24) / 17) * 7 : 0;

  const s1: React.CSSProperties = {
    opacity: p01(f, 4, 16) * (1 - p01(f, 95, 110)),
    transform: `translateY(${lerp(f, 95, 112, 0, -70)}px)`,
  };
  const s2: React.CSSProperties = {
    opacity: p01(f, 104, 118) * (1 - p01(f, 152, 166)),
    transform: `translateY(${f < 104 ? 50 : lerp(f, 152, 168, 0, -70)}px)`,
  };
  const token = popIn(f, 164, fps, 11);
  const wa = popIn(f, 184, fps, 10);

  const concerns = [
    { title: "Toothache & Sensitivity", dur: "30 min", at: 22 },
    { title: "Cleaning & Yellow Stains", dur: "30 min", at: 38 },
    { title: "Swollen & Bleeding Gums", dur: "20 min", at: 54 },
  ];
  const slots = ["10:00 AM", "11:30 AM", "01:00 PM", "03:30 PM", "04:15 PM", "05:00 PM"];

  return (
    <Shell>
      <WordCaption words={w} size={58} top={120} maxWidth={960} />
      <div
        style={{
          position: "absolute",
          top: 600,
          left: 260,
          opacity: phoneIn,
          transform: `translateY(${(1 - phoneIn) * 150 + float}px)`,
        }}
      >
        <PhoneFrame>
          <div
            style={{
              position: "absolute",
              top: 62,
              left: 30,
              right: 30,
              display: "flex",
              justifyContent: "space-between",
              fontFamily: MONO,
              fontSize: 19,
              color: C.dimmer,
            }}
          >
            <span>10:42</span>
            <span>5G &middot; 100%</span>
          </div>
          <div style={{ position: "absolute", top: 104, left: 30, display: "flex", gap: 14, alignItems: "center" }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 13,
                background: "linear-gradient(135deg,#06b6de,#2563eb)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontSize: 22,
              }}
            >
              <ToothMark size={26} stroke={1.8} />
            </div>
            <div>
              <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 25, color: C.text }}>
                Apex Dental Studio
              </div>
              <div style={{ fontFamily: FONT, fontSize: 18, color: C.dim }}>
                Dr. Alex Morgan &middot; BDS MDS
              </div>
            </div>
          </div>

          <div style={{ position: "absolute", top: 196, left: 30, right: 30, ...s1 }}>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 20, letterSpacing: 2, color: C.cyan }}>
              STEP 1 &mdash; CONCERN
            </div>
            <div style={{ marginTop: 16, fontFamily: FONT, fontWeight: 700, fontSize: 33, color: C.text }}>
              What brings you in today?
            </div>
            <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 18 }}>
              {concerns.map((c, i) => {
                const s = popIn(f, c.at, fps, 12);
                const active = i === 0;
                return (
                  <div
                    key={c.title}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "22px 24px",
                      borderRadius: 22,
                      background: active ? "rgba(34,211,238,0.10)" : "rgba(255,255,255,0.04)",
                      border: `1.5px solid ${active ? C.cyan : "rgba(255,255,255,0.08)"}`,
                      opacity: i === 2 ? s * 0.45 : s,
                      transform: `translateX(${(1 - s) * -30}px)`,
                      boxShadow: active ? `0 0 34px rgba(34,211,238,0.25)` : undefined,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div
                        style={{
                          width: 12,
                          height: 12,
                          borderRadius: "50%",
                          background: active ? C.cyan : C.dimmer,
                        }}
                      />
                      <span style={{ fontFamily: FONT, fontWeight: 600, fontSize: 26, color: active ? C.text : C.dim }}>
                        {c.title}
                      </span>
                    </div>
                    <span style={{ fontFamily: MONO, fontSize: 21, color: C.dimmer }}>{c.dur}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ position: "absolute", top: 196, left: 30, right: 30, ...s2 }}>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 20, letterSpacing: 2, color: C.cyan }}>
              STEP 2 &mdash; SLOT
            </div>
            <div style={{ marginTop: 18, display: "flex", gap: 12 }}>
              {["Today", "Tomorrow", "Pick date"].map((d, i) => (
                <div
                  key={d}
                  style={{
                    padding: "12px 24px",
                    borderRadius: 999,
                    fontFamily: FONT,
                    fontWeight: 600,
                    fontSize: 22,
                    background: i === 0 ? C.cyan : "rgba(255,255,255,0.04)",
                    color: i === 0 ? "#06222b" : C.dim,
                    border: i === 0 ? "none" : "1px solid rgba(255,255,255,0.09)",
                    opacity: p01(f, 112, 124),
                  }}
                >
                  {i === 0 ? "Today \u2713" : d}
                </div>
              ))}
            </div>
            <div
              style={{
                marginTop: 24,
                fontFamily: MONO,
                fontSize: 19,
              letterSpacing: 2,
              color: C.dimmer,
              opacity: p01(f, 118, 130),
            }}
          >
            TODAY&rsquo;S GUARANTEED SLOTS
          </div>
          <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            {slots.map((sl, i) => {
              const s = popIn(f, 122 + i * 6, fps, 13);
              const selected = i === 3;
              const full = i === 4;
              const sel = popIn(f, 146, fps, 10);
                return (
                  <div
                    key={sl}
                    style={{
                      height: 68,
                      borderRadius: 18,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 10,
                      fontFamily: MONO,
                      fontWeight: 700,
                      fontSize: 24,
                      background: selected && f >= 146 ? "rgba(34,211,238,0.14)" : "rgba(255,255,255,0.04)",
                      border: `1.5px solid ${selected && f >= 146 ? C.cyan : "rgba(255,255,255,0.08)"}`,
                      color: full ? "rgba(244,63,94,0.6)" : selected && f >= 146 ? C.cyan : C.dim,
                      opacity: s * (full ? 0.55 : 1),
                      transform: `scale(${0.85 + 0.15 * s})`,
                      boxShadow:
                        selected && f >= 146
                          ? `0 0 ${26 * sel}px rgba(34,211,238,0.4)`
                          : undefined,
                    }}
                  >
                    {sl}
                    {full ? <span style={{ fontSize: 17 }}>FULL</span> : null}
                  </div>
                );
              })}
            </div>
            <div
              style={{
                marginTop: 20,
                fontFamily: MONO,
                fontSize: 19,
              letterSpacing: 2,
              color: C.emerald,
              opacity: p01(f, 136, 150),
            }}
          >
            &#9679; 3/3 ROOMS OPEN
          </div>
          </div>

          <div
            style={{
              position: "absolute",
              top: 196,
              left: 30,
              right: 30,
              opacity: token,
              transform: `translateY(${(1 - token) * 40}px)`,
              textAlign: "center",
            }}
          >
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 20, letterSpacing: 3, color: C.cyan }}>
              STEP 3 &mdash; CONFIRMED
            </div>
            <div style={{ position: "relative", marginTop: 30, height: 240 }}>
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: 10,
                  width: 300,
                  height: 300,
                  marginLeft: -150,
                  borderRadius: "50%",
                  border: `2px solid ${C.cyan}`,
                  opacity: (1 - token) * 0.7,
                  transform: `scale(${1 + (1 - token) * 0.4})`,
                }}
              />
              <div
                style={{
                  position: "relative",
                  fontFamily: MONO,
                  fontWeight: 700,
                  fontSize: 30,
                  letterSpacing: 8,
                  color: C.dimmer,
                }}
              >
                YOUR LIVE TOKEN
              </div>
              <div
                style={{
                  position: "relative",
                  marginTop: 10,
                  fontFamily: MONO,
                  fontWeight: 700,
                  fontSize: 158,
                  color: C.cyan,
                  textShadow: "0 0 60px rgba(34,211,238,0.6)",
                }}
              >
                #14
              </div>
            </div>
            <div
              style={{
                marginTop: 4,
                fontFamily: FONT,
              fontWeight: 600,
              fontSize: 26,
              color: C.text,
              opacity: p01(f, 180, 194),
            }}
          >
            Operatory 2 &middot; 03:30 PM
          </div>
          <div style={{ marginTop: 26, opacity: p01(f, 188, 202) }}>
              <Chip color={C.amber} size={21}>
                NO APP &middot; NO PASSWORD
              </Chip>
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              top: 690,
              left: 26,
              right: 26,
              borderRadius: 26,
              background: "rgba(16,185,129,0.10)",
              border: "1px solid rgba(16,185,129,0.4)",
              padding: "24px 26px",
              opacity: wa,
              transform: `translateY(${(1 - wa) * 80}px)`,
              boxShadow: "0 24px 50px rgba(0,0,0,0.45)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 23, color: C.emerald }}>
                WhatsApp
              </span>
              <span style={{ fontFamily: MONO, fontSize: 17, color: C.dimmer }}>10:44</span>
            </div>
            <div style={{ marginTop: 12, fontFamily: FONT, fontSize: 24, lineHeight: 1.45, color: C.text }}>
              Booking confirmed! Token <span style={{ color: C.cyan, fontWeight: 700 }}>#14</span> at
              03:30 PM. See you at Apex Dental Studio!
            </div>
            <div style={{ marginTop: 10, fontFamily: MONO, fontSize: 20, color: C.cyan }}>
              dental.garix.in
            </div>
          </div>
        </PhoneFrame>
      </div>
    </Shell>
  );
};

export const Shot5: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = WORDS[5];

  const kpis = [
    { label: "ACTIVE TOKEN", to: 14, prefix: "#", color: C.cyan, start: 8 },
    { label: "IN LOBBY", to: 3, prefix: "", color: C.amber, start: 18 },
    { label: "DONE TODAY", to: 12, prefix: "", color: C.emerald, start: 28 },
    { label: "ON-TIME", to: 96, prefix: "", suffix: "%", color: C.text, start: 38 },
  ];

  let row13: "wait" | "arrived" | "chair" | "done" = "wait";
  if (f >= 147) row13 = "done";
  else if (f >= 128) row13 = "chair";
  else if (f >= 103) row13 = "arrived";

  const actions = [
    { label: "Mark Arrived", glow: [103, 121] },
    { label: "Call Chair", glow: [128, 146] },
    { label: "Finish Session", glow: [147, 165] },
  ];

  const rows = [
    { token: "#12", name: "Priya Sharma", sub: "10:00 AM · Operatory 1", kind: "done" as const },
    { token: "#13", name: "Amit Verma", sub: "10:30 AM · Operatory 2", kind: row13 },
    { token: "#14", name: "Sara Khan", sub: "11:00 AM · Operatory 3", kind: "wait" as const },
  ];

  const mainW = w.slice(0, 10);
  const ctas = [
    { w: w[10], label: "ARRIVED", color: C.blue },
    { w: w[11], label: "CALLED", color: C.cyan },
    { w: w[12], label: "DONE", color: C.emerald },
  ];

  return (
    <Shell>
      <WordCaption words={mainW} size={58} top={120} maxWidth={960} />
      <div
        style={{
          position: "absolute",
          top: 372,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          gap: 22,
        }}
      >
        {ctas.map((c) => {
          const at = Math.max(0, c.w.t * fps);
          const spoken = f >= at;
          const s = popIn(f, at, fps, 12);
          return (
            <div
              key={c.label}
              style={{
                padding: "15px 36px",
                borderRadius: 999,
                fontFamily: MONO,
                fontWeight: 700,
                fontSize: 33,
                letterSpacing: 4,
                color: c.color,
                background: `${c.color}1a`,
                border: `1.5px solid ${c.color}80`,
                opacity: spoken ? 0.5 + 0.5 * s : 0.14,
                transform: spoken
                  ? `translateY(${(1 - s) * 14}px) scale(${0.9 + 0.1 * s})`
                  : "scale(0.9)",
                boxShadow: spoken ? `0 0 30px ${c.color}40` : undefined,
              }}
            >
              {c.label}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 450, left: 50, right: 50 }}>
        <GlassCard style={{ padding: 40, height: 1120 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 33, color: C.text }}>
              Reception Control Desk
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontFamily: MONO,
                fontWeight: 700,
                fontSize: 21,
                letterSpacing: 2,
                color: C.emerald,
              }}
            >
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  background: C.emerald,
                  opacity: 0.4 + 0.6 * wave(f, 8),
                  boxShadow: `0 0 14px ${C.emerald}`,
                }}
              />
              LIVE
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginTop: 30 }}>
            {kpis.map((k) => (
              <div
                key={k.label}
                style={{
                  borderRadius: 24,
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  padding: "22px 20px",
                }}
              >
                <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 46, color: k.color }}>
                  <CountUp
                    to={k.to}
                    start={k.start}
                    dur={24}
                    prefix={k.prefix}
                    suffix={(k as { suffix?: string }).suffix ?? ""}
                  />
                </div>
                <div
                  style={{
                    marginTop: 8,
                    fontFamily: MONO,
                    fontSize: 17,
                    letterSpacing: 1.5,
                    color: C.dimmer,
                  }}
                >
                  {k.label}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 32,
            }}
          >
            <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 3, color: C.dim }}>
              TODAY&rsquo;S QUEUE
            </div>
            <div
              style={{
                width: 330,
                height: 48,
                borderRadius: 16,
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.07)",
                display: "flex",
                alignItems: "center",
                padding: "0 18px",
                fontFamily: FONT,
                fontSize: 20,
                color: C.dimmer,
              }}
            >
              Search name / token &hellip;
            </div>
          </div>

          <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 16 }}>
            {rows.map((r, i) => (
              <div
                key={r.token}
                style={{
                  display: "flex",
                  alignItems: "center",
                  borderRadius: 24,
                  background:
                    i === 1 ? "rgba(34,211,238,0.05)" : "rgba(255,255,255,0.035)",
                  border: `1px solid ${i === 1 ? "rgba(34,211,238,0.3)" : "rgba(255,255,255,0.06)"}`,
                  padding: "22px 26px",
                  opacity: i === 2 ? 0.75 : 1,
                }}
              >
                <div
                  style={{
                    width: 96,
                    fontFamily: MONO,
                    fontWeight: 700,
                    fontSize: 38,
                    color: i === 1 ? C.cyan : C.dim,
                  }}
                >
                  {r.token}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 28, color: C.text }}>
                    {r.name}
                  </div>
                  <div style={{ marginTop: 4, fontFamily: MONO, fontSize: 19, color: C.dimmer }}>
                    {r.sub}
                  </div>
                </div>
                <StatusPill kind={r.kind} key={`${r.token}-${r.kind}`} size={23} />
              </div>
            ))}
          </div>

          <div style={{ marginTop: 28, display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ fontFamily: MONO, fontSize: 19, letterSpacing: 2, color: C.dimmer, marginRight: 8 }}>
              ONE-TAP:
            </div>
            {actions.map((a) => {
              const active = f >= a.glow[0] && f < a.glow[1];
              const s = popIn(f, a.glow[0] - 6, fps, 12);
              return (
                <div
                  key={a.label}
                  style={{
                    padding: "14px 24px",
                    borderRadius: 16,
                    fontFamily: FONT,
                    fontWeight: 600,
                    fontSize: 22,
                    background: active ? "rgba(34,211,238,0.16)" : "rgba(255,255,255,0.05)",
                    border: `1.5px solid ${active ? C.cyan : "rgba(255,255,255,0.1)"}`,
                    color: active ? C.cyan : C.dim,
                    boxShadow: active ? "0 0 30px rgba(34,211,238,0.35)" : undefined,
                    opacity: 0.4 + 0.6 * s,
                  }}
                >
                  {a.label}
                </div>
              );
            })}
          </div>

          <div
            style={{
              marginTop: 30,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div style={{ fontFamily: FONT, fontSize: 21, color: C.dimmer }}>
              Average wait <span style={{ color: C.amber, fontWeight: 700 }}>~9 mins</span> &middot; 96%
              on-time
            </div>
            <div
              style={{
                padding: "16px 30px",
                borderRadius: 999,
                background: "linear-gradient(135deg,#06b6de,#2563eb)",
                fontFamily: FONT,
                fontWeight: 700,
              fontSize: 23,
              color: "#04141c",
              opacity: popIn(f, 165, fps),
              transform: `scale(${0.8 + 0.2 * popIn(f, 165, fps)})`,
                boxShadow: "0 0 36px rgba(34,211,238,0.4)",
              }}
            >
              &#9654; Advance Queue
            </div>
          </div>
        </GlassCard>
      </div>
    </Shell>
  );
};
