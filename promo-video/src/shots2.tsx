import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { lerp, p01, popIn, wave } from "./anim";
import {
  Chip,
  CountUp,
  GlassCard,
  Glow,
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

export const Shot6: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = WORDS[6];
  const flip = p01(f, 96, 116);
  const flipped = f >= 102;
  const flash = p01(f, 102, 112);
  const wavesActive = f >= 60 && f <= 120;

  const tiles = [
    { label: "OPERATORY 1", before: "#12", beforeColor: C.cyan, after: "FREE", afterColor: C.emerald },
    { label: "OPERATORY 2", before: "READY", beforeColor: C.emerald, after: "#13", afterColor: C.cyan },
    { label: "OPERATORY 3", before: "OPEN", beforeColor: C.dimmer, after: "OPEN", afterColor: C.dimmer },
  ];

  return (
    <Shell>
      <WordCaption words={w} size={56} top={120} maxWidth={960} />
      <div
        style={{
          position: "absolute",
          top: 540,
          left: 60,
          width: 960,
          height: 760,
          borderRadius: 34,
          background: "linear-gradient(165deg, #1b2740, #0f1624)",
          padding: 20,
          boxShadow:
            "0 44px 90px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.06), 0 0 90px rgba(34,211,238,0.10)",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            borderRadius: 20,
            background: "#04070d",
            border: "1px solid rgba(255,255,255,0.06)",
            padding: "30px 34px",
            overflow: "hidden",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                fontFamily: MONO,
                fontWeight: 700,
                fontSize: 21,
                letterSpacing: 2,
                color: C.emerald,
                opacity: p01(f, 4, 16),
              }}
            >
              <span
                style={{
                  width: 13,
                  height: 13,
                  borderRadius: "50%",
                  background: C.emerald,
                  opacity: 0.4 + 0.6 * wave(f, 8),
                  boxShadow: `0 0 16px ${C.emerald}`,
                }}
              />
              LIVE QUEUE ONLINE
            </div>
            <div style={{ fontFamily: MONO, fontSize: 21, color: C.dimmer, opacity: p01(f, 10, 22) }}>
              10:42 AM
            </div>
          </div>

          <div style={{ position: "relative", marginTop: 46, textAlign: "center" }}>
            {wavesActive
              ? [0, 1, 2].map((i) => (
                  <PulseRing
                    key={i}
                    size={420 + i * 60}
                    color="rgba(34,211,238,0.5)"
                    f={f - 66 - i * 12}
                    speed={14}
                    style={{
                      left: "50%",
                      top: 60,
                      marginLeft: -(210 + i * 30),
                      marginTop: -(210 + i * 30),
                    }}
                  />
                ))
              : null}
            <div
              style={{
                position: "relative",
                fontFamily: MONO,
                fontWeight: 700,
                fontSize: 24,
                letterSpacing: 10,
                color: C.dimmer,
                opacity: p01(f, 16, 30),
              }}
            >
              NOW SERVING
            </div>
            <div
              style={{
                position: "relative",
                height: 180,
                overflow: "hidden",
                marginTop: 8,
                opacity: p01(f, 16, 30),
              }}
            >
              <div
                style={{
                  fontFamily: MONO,
                  fontWeight: 700,
                  fontSize: 165,
                  color: C.text,
                  lineHeight: "180px",
                  textShadow: `0 0 70px rgba(34,211,238,${flipped ? 0.7 : 0.35})`,
                  transform: `translateY(${-flip * 180}px)`,
                }}
              >
                #12
                <div style={{ color: C.cyan }}>#13</div>
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                inset: -20,
                background: "#7dd3fc",
                opacity: (1 - flash) * flash * 1.4,
                pointerEvents: "none",
              }}
            />
          </div>

          <div style={{ position: "absolute", left: 34, right: 34, bottom: 130 }}>
            <div style={{ display: "flex", gap: 16 }}>
              {tiles.map((t, i) => {
                const s = popIn(f, 26 + i * 8, fps, 12);
                return (
                  <div
                    key={t.label}
                    style={{
                      flex: 1,
                      borderRadius: 20,
                      background: "rgba(255,255,255,0.045)",
                      border: `1px solid ${
                        flipped && i === 1
                          ? "rgba(34,211,238,0.5)"
                          : flipped && i === 0
                            ? "rgba(16,185,129,0.45)"
                            : "rgba(255,255,255,0.08)"
                      }`,
                      padding: "20px 22px",
                      opacity: s,
                      transform: `translateY(${(1 - s) * 30}px)`,
                    }}
                  >
                    <div style={{ fontFamily: MONO, fontSize: 17, letterSpacing: 2, color: C.dimmer }}>
                      {t.label}
                    </div>
                    <div
                      style={{
                        marginTop: 10,
                        fontFamily: MONO,
                        fontWeight: 700,
                        fontSize: 44,
                        color: flipped ? t.afterColor : t.beforeColor,
                      }}
                    >
                      {flipped ? t.after : t.before}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              left: 34,
              right: 34,
              bottom: 34,
              height: 72,
              borderRadius: 18,
              background: "rgba(255,255,255,0.045)",
              border: "1px solid rgba(255,255,255,0.08)",
              display: "flex",
              alignItems: "center",
              padding: "0 26px",
              justifyContent: "space-between",
              opacity: p01(f, 44, 58),
              transform: `translateY(${(1 - p01(f, 44, 58)) * 24}px)`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <span
                style={{
                  fontFamily: MONO,
                  fontWeight: 700,
                  fontSize: 18,
                  letterSpacing: 2,
                  color: C.amber,
                }}
              >
                UP NEXT
              </span>
              <span style={{ fontFamily: FONT, fontWeight: 600, fontSize: 25, color: C.text }}>
                #14 Sara &middot; Operatory 3
              </span>
            </div>
            <span style={{ fontFamily: MONO, fontSize: 21, color: C.dim }}>~10 min</span>
          </div>
        </div>
      </div>
      <div style={center(1420, { opacity: p01(f, 46, 60) })}>
        <Chip color={C.cyan} size={24}>
          VOICE + CHIME ANNOUNCEMENTS
        </Chip>
      </div>
      <div style={center(1520, { opacity: p01(f, 60, 78) })}>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 30, color: C.dim }}>
          The lobby stays calm. Everyone knows their turn.
        </div>
      </div>
    </Shell>
  );
};

export const Shot7: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = WORDS[7];
  const flipped = f >= 64;
  const hub = { x: 540, y: 1250 };
  const targets = [
    { x: 250, y: 1140, label: "PATIENT PHONE", popAt: 6 },
    { x: 830, y: 1140, label: "RECEPTION DESK", popAt: 14 },
    { x: 540, y: 1560, label: "LOBBY TV", popAt: 22 },
  ];
  const shock = p01(f, 66, 96);
  const synced = popIn(f, 158, fps, 12);

  return (
    <Shell>
      <WordCaption words={w} size={88} top={320} maxWidth={930} />
      <svg
        width={1080}
        height={1920}
        style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}
      >
        {targets.map((t, i) => (
          <g key={i}>
            <line
              x1={hub.x}
              y1={hub.y}
              x2={t.x}
              y2={t.y}
              stroke="rgba(34,211,238,0.35)"
              strokeWidth={2.5}
            />
            <line
              x1={hub.x}
              y1={hub.y}
              x2={t.x}
              y2={t.y}
              stroke={C.cyan}
              strokeWidth={3}
              strokeDasharray="14 22"
              strokeDashoffset={-f * 5}
              opacity={0.5 + 0.3 * wave(f, 6 + i)}
            />
          </g>
        ))}
      </svg>

      <div
        style={{
          position: "absolute",
          left: hub.x - 52,
          top: hub.y - 52,
          width: 104,
          height: 104,
          borderRadius: "50%",
          background: "rgba(34,211,238,0.12)",
          border: `2px solid ${C.cyan}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 0 ${34 + 20 * wave(f, 8)}px rgba(34,211,238,0.5)`,
        }}
      >
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: "50%",
            background: C.cyan,
            boxShadow: `0 0 24px ${C.cyan}`,
          }}
        />
      </div>
      {shock > 0 && shock < 1 ? (
        <div
          style={{
            position: "absolute",
            left: hub.x - 40,
            top: hub.y - 40,
            width: 80,
            height: 80,
            borderRadius: "50%",
            border: `3px solid ${C.cyan}`,
            opacity: 0.85 * (1 - shock),
            transform: `scale(${1 + shock * 11})`,
          }}
        />
      ) : null}

      {targets.map((t, i) => {
        const s = popIn(f, t.popAt, fps, 12);
        return (
          <div
            key={t.label}
            style={{
              position: "absolute",
              left: t.x - 155,
              top: t.y - 110,
              width: 310,
              height: 220,
              borderRadius: 26,
              background: C.panel,
              border: `1px solid ${flipped ? "rgba(34,211,238,0.4)" : C.border}`,
              boxShadow: flipped ? "0 0 44px rgba(34,211,238,0.18)" : undefined,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 22,
              opacity: s,
              transform: `scale(${0.85 + 0.15 * s})`,
            }}
          >
            <div style={{ fontFamily: MONO, fontSize: 19, letterSpacing: 2, color: C.dimmer }}>
              {t.label}
            </div>
            <StatusPill kind={flipped ? "chair" : "wait"} key={flipped ? "c" : "w"} size={24} />
          </div>
        );
      })}

      <div
        style={center(1700, {
          opacity: synced,
          transform: `translateX(-50%) scale(${0.75 + 0.25 * synced})`,
        })}
      >
        <Chip color={C.cyan} size={26}>
          &#10003; SYNCED ACROSS 3 SCREENS
        </Chip>
      </div>
    </Shell>
  );
};

export const Shot8: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = WORDS[8];

  const cards: {
    key: string;
    popAt: number;
    rot: number;
    body: React.ReactNode;
    label: string;
    sub?: string;
    accent: string;
  }[] = [
    {
      key: "chairs",
      popAt: 6,
      rot: -1.4,
      accent: C.cyan,
      label: "CHAIRS IN PARALLEL",
      sub: "concurrent operatories",
      body: (
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 140, color: C.cyan, lineHeight: 1 }}>
          <CountUp to={3} start={6} dur={14} />
        </div>
      ),
    },
    {
      key: "wait",
      popAt: 45,
      rot: 1.2,
      accent: C.amber,
      label: "AVERAGE WAIT",
      sub: "door to chair",
      body: (
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 110, color: C.amber, lineHeight: 1 }}>
          <CountUp to={9} start={45} dur={16} prefix="~" suffix="m" />
        </div>
      ),
    },
    {
      key: "ontime",
      popAt: 91,
      rot: 1,
      accent: C.emerald,
      label: "ON-TIME ADHERENCE",
      sub: "this month",
      body: (
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 110, color: C.emerald, lineHeight: 1 }}>
          <CountUp to={96} start={91} dur={30} suffix="%" />
        </div>
      ),
    },
    {
      key: "zero",
      popAt: 170,
      rot: -1.1,
      accent: C.amber,
      label: "WAITING ANXIETY",
      sub: "for everyone",
      body: (
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 92,
            color: C.amber,
            lineHeight: 1,
            letterSpacing: -1,
          }}
        >
          ZERO
        </div>
      ),
    },
  ];

  return (
    <Shell>
      <WordCaption words={w} size={66} top={150} maxWidth={950} />
      <Glow color="rgba(34,211,238,0.08)" size={900} left={540} top={1250} />
      <div
        style={{
          position: "absolute",
          top: 730,
          left: 60,
          width: 960,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 30,
        }}
      >
        {cards.map((c) => {
          const s = popIn(f, c.popAt, fps, 12);
          return (
            <div
              key={c.key}
              style={{
                height: 380,
                borderRadius: 34,
                background: C.panel,
                border: `1px solid ${C.border}`,
                padding: 40,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                opacity: interpolateSafe(s),
                transform: `rotate(${c.rot}deg) scale(${0.8 + 0.2 * s}) translateY(${(1 - s) * 50}px)`,
                boxShadow: `0 30px 70px rgba(0,0,0,0.4), 0 0 50px ${c.accent}18`,
              }}
            >
              {c.body}
              <div>
                <div
                  style={{
                    fontFamily: FONT,
                    fontWeight: 800,
                    fontSize: 30,
                    color: C.text,
                    letterSpacing: 0.5,
                  }}
                >
                  {c.label}
                </div>
                <div
                  style={{
                    marginTop: 8,
                    fontFamily: FONT,
                    fontSize: 22,
                    color: C.dimmer,
                  }}
                >
                  {c.sub}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={center(1640, { opacity: p01(f, 195, 212) })}>
        <Chip color={C.violet} size={24}>
          OPS ANALYTICS, BUILT IN
        </Chip>
      </div>
    </Shell>
  );
};

function interpolateSafe(s: number) {
  return Math.max(0, Math.min(1, s));
}

export const Shot9: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = WORDS[9];

  const clinics = [
    {
      name: "APEX DENTAL STUDIO",
      place: "Koregaon Park, Pune",
      grad: "linear-gradient(135deg,#06b6de,#2563eb)",
    },
    {
      name: "MANKAR DENTAL CARE",
      place: "Kothrud, Pune",
      grad: "linear-gradient(135deg,#a78bfa,#ec4899)",
    },
    {
      name: "SMILECRAFT DENTAL",
      place: "Baner, Pune",
      grad: "linear-gradient(135deg,#10b981,#06b6de)",
    },
  ];
  const idx = f >= 116 ? 2 : f >= 66 ? 1 : 0;
  const clinic = clinics[idx];
  const enter = popIn(f, idx === 0 ? 4 : idx === 1 ? 66 : 116, fps, 12);
  const swapFlash =
    (f >= 66 && f < 75 ? 1 - p01(f, 66, 75) : 0) + (f >= 116 && f < 125 ? 1 - p01(f, 116, 125) : 0);

  const pills = [
    { t: 75, label: "YOUR BRAND", color: C.cyan },
    { t: 102, label: "YOUR PATIENTS", color: C.emerald },
    { t: 126, label: "YOUR QUEUE", color: C.amber },
  ];

  return (
    <Shell>
      <WordCaption words={w} size={60} top={130} maxWidth={950} />
      <div style={{ position: "absolute", top: 640, left: 90, right: 90 }}>
        <GlassCard style={{ padding: "54px 50px", textAlign: "center" }}>
          <div
            style={{
              fontFamily: MONO,
              fontWeight: 700,
              fontSize: 21,
              letterSpacing: 5,
              color: C.dimmer,
            }}
          >
            WHITE-LABEL PRESET
          </div>
          <div
            style={{
              margin: "38px auto 0",
              width: 140,
              height: 140,
              borderRadius: 44,
              background: clinic.grad,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 74,
              color: "#fff",
              boxShadow: "0 26px 60px rgba(0,0,0,0.5)",
              transform: `scale(${0.7 + 0.3 * enter})`,
              opacity: enter,
            }}
          >
            <ToothMark size={74} stroke={1.7} />
          </div>
          <div
            key={`n-${idx}`}
            style={{
              marginTop: 34,
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 62,
              color: C.text,
              letterSpacing: -0.5,
              opacity: enter,
              transform: `translateY(${(1 - enter) * 30}px)`,
            }}
          >
            {clinic.name}
          </div>
          <div
            style={{
              marginTop: 16,
              fontFamily: FONT,
              fontWeight: 500,
              fontSize: 29,
              color: C.dim,
              opacity: popIn(f, (idx === 0 ? 4 : idx === 1 ? 66 : 116) + 8, fps),
            }}
          >
            {clinic.place}
          </div>
          <div
            style={{
              marginTop: 10,
              fontFamily: MONO,
              fontSize: 23,
              color: C.dimmer,
              opacity: popIn(f, (idx === 0 ? 4 : idx === 1 ? 66 : 116) + 16, fps),
            }}
          >
            Mon&ndash;Sat &middot; 10:00 AM &ndash; 8:30 PM
          </div>
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 34,
              background: "#ffffff",
              opacity: swapFlash * 0.12,
              pointerEvents: "none",
            }}
          />
        </GlassCard>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1330,
          left: 0,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          gap: 22,
        }}
      >
        {pills.map((p) => {
          const s = popIn(f, p.t, fps, 12);
          return (
            <div key={p.label} style={{ opacity: s, transform: `scale(${0.75 + 0.25 * s})` }}>
              <Chip color={p.color} size={25}>
                {p.label}
              </Chip>
            </div>
          );
        })}
      </div>
      <div style={center(1470, { opacity: p01(f, 140, 155) })}>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 30, color: C.dim }}>
          One codebase. Many clinics.
        </div>
      </div>
    </Shell>
  );
};

export const Shot10: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = WORDS[10];
  const logo = popIn(f, 2, fps, 11);
  const markA = popIn(f, Math.max(4, w[0].t * fps), fps, 12);
  const markB = popIn(f, Math.max(11, w[1].t * fps), fps, 12);
  const url = popIn(f, 118, fps, 11);
  const chip = popIn(f, 138, fps, 12);
  const glowW = wave(f, 8);
  const endScale = lerp(f, 130, 170, 1, 1.03);

  return (
    <Shell>
      <div style={{ transform: `scale(${endScale})`, position: "absolute", inset: 0 }}>
        <Glow color={`rgba(34,211,238,${0.15 + 0.1 * glowW})`} size={850} left={540} top={720} />
        <div
          style={center(470, {
            opacity: logo,
            transform: `translateX(-50%) scale(${0.6 + 0.4 * logo})`,
          })}
        >
          <div
            style={{
              width: 176,
              height: 176,
              borderRadius: 52,
              background: "linear-gradient(135deg, #06b6de, #2563eb)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 92,
              color: "#fff",
              boxShadow: `0 0 ${60 + 30 * glowW}px rgba(34,211,238,0.55), 0 26px 60px rgba(0,0,0,0.5)`,
            }}
          >
            <ToothMark size={86} stroke={1.6} />
          </div>
        </div>
        <div
          style={center(710, {
            display: "flex",
            gap: 26,
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 116,
            color: C.text,
          })}
        >
          <span
            style={{
              opacity: markA,
              transform: `translateY(${(1 - markA) * 24}px)`,
              display: "inline-block",
            }}
          >
            GARIX
          </span>
          <span
            style={{
              color: C.cyan,
              opacity: markB,
              transform: `translateY(${(1 - markB) * 24}px)`,
              display: "inline-block",
            }}
          >
            OS
          </span>
        </div>
        <WordCaption
          words={w.slice(2)}
          size={46}
          top={900}
          maxWidth={860}
          highlight={["modern", "dentistry"]}
        />
        <div
          style={center(1140, {
            opacity: url,
            transform: `translateX(-50%) scale(${0.75 + 0.25 * url})`,
          })}
        >
          <div
            style={{
              padding: "30px 70px",
              borderRadius: 999,
              background: "linear-gradient(135deg,#06b6de,#2563eb)",
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 54,
              color: "#04141c",
              letterSpacing: 0.5,
              boxShadow: `0 0 ${46 + 26 * glowW}px rgba(34,211,238,0.55), 0 26px 60px rgba(0,0,0,0.45)`,
            }}
          >
            dental.garix.in
          </div>
        </div>
        <div
          style={center(1320, {
            opacity: chip,
            transform: `translateX(-50%) scale(${0.8 + 0.2 * chip})`,
          })}
        >
          <Chip color={C.dim} size={26} mono={false}>
            Book a live demo for your clinic
          </Chip>
        </div>
      </div>
    </Shell>
  );
};
