import React from "react";
import { AbsoluteFill, Easing, interpolate, interpolateColors, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Ground, Source, useProgress } from "../../../components/kit";
import { C, F } from "../../../theme";

// s6 · the fan copy (scene-relative: fans_alive 0.0 s, seized_apr_2022 1.9 s)
const SEIZE = 1.9;
const DUR = 9.6;

// Browser window geometry
const WX = 210;
const WY = 96;
const WW = 1500;
const WH = 850;
const TAB_H = 58;
const URL_H = 56;
const PAGE_Y = TAB_H + URL_H;
const PAGE_H = WH - PAGE_Y;

const SNOW = { sky: "#CFE3EF", skyLow: "#EEF5F9", deep: "#3F6F92", mid: "#7FA9C6", pale: "#A9C8DC" };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Penguin: React.FC<{ bob: number }> = ({ bob }) => (
  <svg width={260} height={320} viewBox="0 0 260 320" style={{ overflow: "visible" }}>
    <ellipse cx={130} cy={306} rx={90} ry={12} fill="#00000022" />
    <g transform={`translate(0 ${bob})`}>
      <ellipse cx={130} cy={190} rx={92} ry={115} fill="#1E2A3A" />
      <ellipse cx={42} cy={200} rx={22} ry={62} fill="#1E2A3A" transform="rotate(18 42 200)" />
      <ellipse cx={218} cy={200} rx={22} ry={62} fill="#1E2A3A" transform="rotate(-18 218 200)" />
      <ellipse cx={130} cy={210} rx={62} ry={88} fill="#F4F7FA" />
      <circle cx={130} cy={78} r={62} fill="#1E2A3A" />
      <ellipse cx={130} cy={92} rx={44} ry={34} fill="#F4F7FA" />
      <circle cx={112} cy={80} r={8} fill="#1E2A3A" />
      <circle cx={148} cy={80} r={8} fill="#1E2A3A" />
      <ellipse cx={130} cy={104} rx={16} ry={8} fill={C.amber} />
      <ellipse cx={98} cy={302} rx={30} ry={10} fill={C.amber} />
      <ellipse cx={162} cy={302} rx={30} ry={10} fill={C.amber} />
    </g>
  </svg>
);

export const SeizedBrowser: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const sf = SEIZE * fps;
  const live = Math.min(frame, sf); // page animations freeze at seizure
  const sp = (at: number, cfg = { damping: 14, stiffness: 140 }) =>
    spring({ frame: frame - at * fps, fps, config: cfg });

  // camera
  const enter = sp(0, { damping: 18, stiffness: 110 });
  const zoom = interpolate(t, [0, DUR], [0.97, 1.03]);
  const jolt = interpolate(t, [SEIZE + 0.25, SEIZE + 0.6], [1, 0], clamp) * (t > SEIZE + 0.25 ? 1 : 0);
  const camX = Math.sin(t * 0.5) * 10 + Math.sin(frame * 2.3) * 8 * jolt;
  const camY = Math.cos(t * 0.37) * 6 + (1 - enter) * 80;

  // page alive
  const bob = Math.sin((live / fps) * 4) * 6;
  const pulse = 0.5 + 0.5 * Math.sin((live / fps) * 6);
  const aliveCount = 4812 + Math.floor(live * 0.9) + Math.round(Math.sin(live * 0.45) * 2);
  const drop = useProgress(SEIZE + 0.3, 1.6, Easing.in(Easing.cubic));
  const online = Math.round(aliveCount * (1 - drop));

  // seizure
  const grey = useProgress(SEIZE, 0.6);
  const dim = useProgress(SEIZE + 0.15, 0.5);
  const card = sp(SEIZE + 0.25, { damping: 13, stiffness: 170 });
  const title = useProgress(SEIZE + 0.55, 0.45);
  const sub = useProgress(SEIZE + 0.95, 0.5);
  const chip1 = sp(SEIZE + 1.7);
  const chip2 = sp(SEIZE + 2.9);
  const srcIn = useProgress(SEIZE + 3.6, 0.6);
  const bandGlow = t > SEIZE ? 0.5 + 0.5 * Math.sin(t * 3.2) : 0;
  const loadBar = interpolate(t, [SEIZE - 0.35, SEIZE + 0.05], [0, 1], clamp);

  const urlColor = interpolateColors(grey, [0, 1], [C.paper, C.brick]);

  return (
    <Ground>
      <AbsoluteFill
        style={{ transform: `translate(${camX}px, ${camY}px) scale(${zoom})`, transformOrigin: "50% 50%", opacity: enter }}
      >
        {/* Window */}
        <div
          style={{
            position: "absolute",
            left: WX,
            top: WY,
            width: WW,
            height: WH,
            borderRadius: 16,
            overflow: "hidden",
            background: C.slate,
            boxShadow: "0 40px 90px rgba(0,0,0,0.55)",
            border: `1px solid ${C.fog}55`,
          }}
        >
          {/* Tab strip */}
          <div style={{ position: "absolute", left: 0, top: 0, width: WW, height: TAB_H, background: "#1C2129" }}>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{ position: "absolute", left: 26 + i * 28, top: 22, width: 14, height: 14, borderRadius: 7, background: `${C.fog}AA` }}
              />
            ))}
            <div
              style={{
                position: "absolute",
                left: 130,
                top: 10,
                width: 340,
                height: TAB_H - 10,
                background: C.slate,
                borderRadius: "10px 10px 0 0",
                display: "flex",
                alignItems: "center",
                gap: 12,
                paddingLeft: 18,
                fontFamily: F.body,
                fontSize: 21,
                color: C.paper,
              }}
            >
              <div style={{ width: 18, height: 18, borderRadius: 9, background: grey > 0.5 ? C.brick : SNOW.mid }} />
              {grey > 0.5 ? "Domain seized" : "Fan-run server · Play"}
              <span style={{ marginLeft: "auto", marginRight: 16, color: C.fog }}>×</span>
            </div>
            <div style={{ position: "absolute", left: 490, top: 14, fontFamily: F.body, fontSize: 28, color: C.fog }}>+</div>
          </div>

          {/* URL bar */}
          <div style={{ position: "absolute", left: 0, top: TAB_H, width: WW, height: URL_H, background: C.slate }}>
            <div style={{ position: "absolute", left: 26, top: 14, fontFamily: F.body, fontSize: 24, color: C.fog, letterSpacing: 14 }}>
              ‹ › ↻
            </div>
            <div
              style={{
                position: "absolute",
                left: 170,
                top: 9,
                width: WW - 240,
                height: URL_H - 18,
                borderRadius: 19,
                background: "#1C2129",
                display: "flex",
                alignItems: "center",
                paddingLeft: 20,
                gap: 12,
                fontFamily: F.mono,
                fontSize: 22,
                color: urlColor,
              }}
            >
              <svg width={16} height={20} viewBox="0 0 16 20">
                <rect x={1} y={8} width={14} height={11} rx={2} fill={C.fog} />
                <path d="M4 8 V5 a4 4 0 0 1 8 0 V8" fill="none" stroke={C.fog} strokeWidth={2} />
              </svg>
              <span>
                <span style={{ color: C.fog }}>https://</span>fan-run-server.example
                <span style={{ color: C.fog }}>/play</span>
              </span>
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                bottom: 0,
                height: 3,
                width: WW * loadBar,
                background: C.amber,
                opacity: loadBar < 1 ? 1 : interpolate(t, [SEIZE + 0.05, SEIZE + 0.4], [1, 0], clamp),
              }}
            />
          </div>

          {/* Page */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: PAGE_Y,
              width: WW,
              height: PAGE_H,
              overflow: "hidden",
              background: `linear-gradient(180deg, ${SNOW.sky}, ${SNOW.skyLow})`,
              filter: `grayscale(${grey}) brightness(${1 - 0.35 * grey})`,
            }}
          >
            {/* site header */}
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: WW,
                height: 76,
                background: SNOW.deep,
                display: "flex",
                alignItems: "center",
                paddingLeft: 40,
                gap: 40,
              }}
            >
              <div style={{ fontFamily: F.head, fontWeight: 900, fontSize: 34, color: "#F4F7FA" }}>Fan-run server</div>
              {[120, 90, 110].map((w, i) => (
                <div key={i} style={{ width: w, height: 14, borderRadius: 7, background: "#FFFFFF55" }} />
              ))}
            </div>

            {/* snow hills */}
            <svg width={WW} height={PAGE_H} style={{ position: "absolute", left: 0, top: 0 }}>
              <path d={`M0 ${PAGE_H - 170} Q 300 ${PAGE_H - 280} 640 ${PAGE_H - 180} T 1500 ${PAGE_H - 210} V ${PAGE_H} H 0 Z`} fill={SNOW.pale} />
              <path d={`M0 ${PAGE_H - 90} Q 420 ${PAGE_H - 170} 860 ${PAGE_H - 100} T 1500 ${PAGE_H - 120} V ${PAGE_H} H 0 Z`} fill="#FFFFFF" />
              {/* igloo-ish dome */}
              <path d={`M 980 ${PAGE_H - 160} a 110 100 0 0 1 220 0 Z`} fill="#F4F7FA" stroke={SNOW.mid} strokeWidth={4} />
              <path d={`M 1070 ${PAGE_H - 160} a 20 30 0 0 1 40 0 Z`} fill={SNOW.mid} />
            </svg>

            {/* falling snow */}
            {new Array(40).fill(0).map((_, i) => {
              const x = random(`sx${i}`) * WW;
              const speed = 40 + random(`sv${i}`) * 60;
              const y = ((random(`sy${i}`) * PAGE_H + (live / fps) * speed) % PAGE_H);
              const r = 2 + random(`sr${i}`) * 4;
              return (
                <div
                  key={i}
                  style={{ position: "absolute", left: x + Math.sin(live / 20 + i) * 8, top: y, width: r * 2, height: r * 2, borderRadius: r, background: "#FFFFFFCC" }}
                />
              );
            })}

            {/* penguin */}
            <div style={{ position: "absolute", left: 140, top: 230 }}>
              <Penguin bob={bob} />
            </div>

            {/* centre: play block + rows */}
            <div style={{ position: "absolute", left: 480, top: 130, width: 430 }}>
              <div style={{ width: 380, height: 26, borderRadius: 13, background: SNOW.deep, opacity: 0.8 }} />
              <div style={{ width: 300, height: 18, borderRadius: 9, background: SNOW.mid, marginTop: 18 }} />
              <div
                style={{
                  marginTop: 34,
                  width: 260,
                  height: 74,
                  borderRadius: 37,
                  background: C.amber,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: F.head,
                  fontWeight: 900,
                  fontSize: 32,
                  color: "#1E2A3A",
                  transform: `scale(${1 + 0.04 * pulse})`,
                  boxShadow: `0 0 ${20 * pulse}px ${C.amber}AA`,
                }}
              >
                PLAY NOW
              </div>
            </div>

            {/* right: online-now card + server list */}
            <div
              style={{
                position: "absolute",
                right: 60,
                top: 120,
                width: 420,
                borderRadius: 16,
                background: "#FFFFFFE6",
                padding: "26px 30px",
                boxShadow: "0 10px 30px rgba(30,42,58,0.15)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: F.body, fontWeight: 600, fontSize: 24, color: "#1E2A3A" }}>
                <div style={{ width: 16, height: 16, borderRadius: 8, background: C.verdigris, boxShadow: `0 0 ${12 * pulse}px ${C.verdigris}` }} />
                Online now
              </div>
              <div style={{ fontFamily: F.mono, fontWeight: 500, fontSize: 72, color: "#1E2A3A", marginTop: 6 }}>
                {online.toLocaleString("en-GB")}
              </div>
              {[0.82, 0.64, 0.91, 0.47].map((v, i) => {
                const w = Math.min(1, v + 0.05 * Math.sin(live / 14 + i * 1.7)) * (1 - drop);
                return (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 16 }}>
                    <div style={{ width: 110, height: 14, borderRadius: 7, background: SNOW.pale }} />
                    <div style={{ flex: 1, height: 14, borderRadius: 7, background: "#E1EBF2", overflow: "hidden" }}>
                      <div style={{ width: `${w * 100}%`, height: "100%", background: SNOW.mid }} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* dim overlay */}
            <AbsoluteFill style={{ background: `${C.ink}`, opacity: 0.55 * dim }} />
          </div>

          {/* Seizure notice */}
          <div
            style={{
              position: "absolute",
              left: (WW - 1060) / 2,
              top: PAGE_Y + 70 + interpolate(card, [0, 1], [-560, 0]),
              width: 1060,
              borderRadius: 14,
              background: C.ink,
              border: `3px solid ${C.brick}`,
              overflow: "hidden",
              opacity: Math.min(1, card * 2),
              boxShadow: `0 30px 80px rgba(0,0,0,0.6), 0 0 ${30 + 30 * bandGlow}px ${C.brick}55`,
            }}
          >
            <div style={{ height: 16, background: C.brick }} />
            <div style={{ padding: "44px 60px 50px" }}>
              <div
                style={{
                  fontFamily: F.head,
                  fontWeight: 900,
                  fontSize: 100,
                  letterSpacing: 2,
                  whiteSpace: "nowrap",
                  color: C.paper,
                  lineHeight: 1,
                  clipPath: `inset(-10% ${100 - title * 100}% -10% 0)`,
                }}
              >
                DOMAIN SEIZED
              </div>
              <div
                style={{
                  marginTop: 24,
                  fontFamily: F.body,
                  fontWeight: 500,
                  fontSize: 38,
                  color: C.paper,
                  opacity: sub,
                  transform: `translateY(${(1 - sub) * 14}px)`,
                }}
              >
                <span style={{ fontFamily: F.mono, fontWeight: 500, color: C.amber }}>April 2022</span>
                <span style={{ color: C.fog }}> · </span>City of London Police
              </div>
              <div style={{ height: 2, background: C.slate, marginTop: 34, width: `${sub * 100}%` }} />
              <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 32 }}>
                {[
                  { p: chip1, n: "3", text: "arrested on suspicion of copyright offences", col: C.brick },
                  { p: chip2, n: "→", text: "released under investigation, not charged", col: C.fog },
                ].map(({ p, n, text, col }, i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 22,
                      opacity: p,
                      transform: `translateX(${(1 - p) * -40}px)`,
                    }}
                  >
                    <div
                      style={{
                        minWidth: 64,
                        height: 64,
                        borderRadius: 32,
                        background: col,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontFamily: F.mono,
                        fontWeight: 500,
                        fontSize: 34,
                        color: C.paper,
                      }}
                    >
                      {n}
                    </div>
                    <div style={{ fontFamily: F.body, fontWeight: 500, fontSize: 34, color: C.paper }}>{text}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </AbsoluteFill>
      <div style={{ opacity: srcIn }}>
        <Source>Illustrative mock-up. Source: City of London Police (PIPCU) via TechCrunch, PC Gamer</Source>
      </div>
    </Ground>
  );
};
