import React from "react";
import { AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../../theme";

// s1 cold open (scene-relative beats from cues.json: accounts 0.0, island 3.0, lights out 5.6)
const B = { accounts: 0.0, island: 3.0, lightsOut: 5.6 };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const fmt = (n: number) => Math.floor(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

// Island silhouette (world coords). Waterline at y=770.
const WATER = 770;
const yTop = (x: number) => {
  const u = (x - 970) / 480;
  if (Math.abs(u) >= 1) return WATER;
  const k = 1 - u * u;
  return WATER - 165 * Math.pow(k, 0.55) - 12 * Math.sin(x / 70) * k;
};
const ISLAND_D = (() => {
  const pts: string[] = [];
  for (let x = 490; x <= 1450; x += 8) pts.push(`${x},${yTop(x).toFixed(1)}`);
  return `M 490,${WATER} L ${pts.join(" L ")} L 1450,${WATER} Q 970,${WATER + 26} 490,${WATER} Z`;
})();

// Lights: switch on in a stagger at the start, off one by one on "the lights went out".
type Light = { x: number; y: number; r: number; offOrder: number };
const IGLOOS = [
  { x: 735, r: 62 },
  { x: 1190, r: 52 },
];
const LODGE = { x: 965, w: 170, h: 92 };
const LAMPS = [620, 850, 1080, 1300];
const LH = { x: 1392, h: 120 };

const lodgeBase = yTop(LODGE.x) + 10;
const lhBase = yTop(LH.x) + 6;
const LIGHTS: Light[] = [
  ...IGLOOS.map((g, i) => ({ x: g.x + g.r * 0.35, y: yTop(g.x) + 4 - g.r * 0.28, r: 110, offOrder: i === 0 ? 1 : 6 })),
  ...[-50, 0, 50].map((dx, i) => ({ x: LODGE.x + dx, y: lodgeBase - 48, r: 90, offOrder: [3, 5, 2][i] })),
  ...LAMPS.map((x, i) => ({ x, y: yTop(x) - 52, r: 80, offOrder: [0, 4, 7, 8][i] })),
  { x: LH.x, y: lhBase - LH.h - 14, r: 150, offOrder: 9 },
];
const offAt = (o: number) => B.lightsOut + 0.12 + o * 0.17;

// Penguins: generic silhouettes (oval body, round head, tiny beak).
const PENGUINS = Array.from({ length: 38 }, (_, i) => {
  let x = 0;
  for (let tries = 0; tries < 12; tries++) {
    x = 590 + random(`px${i}-${tries}`) * 760;
    const nearStructure =
      Math.abs(x - LODGE.x) < LODGE.w / 2 + 8 || IGLOOS.some((g) => Math.abs(x - g.x) < g.r + 4) || Math.abs(x - LH.x) < 30;
    if (!nearStructure || tries > 9) break;
  }
  const top = yTop(x);
  const depth = random(`pd${i}`);
  const y = Math.min(top + 14 + depth * 70, WATER - 18);
  return {
    x,
    y,
    s: 0.85 + depth * 0.55,
    face: random(`pf${i}`) > 0.5 ? 1 : -1,
    phase: random(`pp${i}`) * Math.PI * 2,
    walker: random(`pw${i}`) > 0.55,
    inAt: 0.35 + i * 0.055,
    outAt: B.lightsOut + 0.25 + random(`po${i}`) * 1.6,
  };
}).sort((a, b) => a.y - b.y);

const STARS = Array.from({ length: 90 }, (_, i) => ({
  x: random(`sx${i}`) * 2400 - 240,
  y: random(`sy${i}`) * 620 - 120,
  r: 0.8 + random(`sr${i}`) * 1.8,
  ph: random(`sp${i}`) * 6.28,
}));
const FLAKES = Array.from({ length: 70 }, (_, i) => ({
  x: random(`fx${i}`) * 1920,
  y: random(`fy${i}`) * 1100,
  v: 22 + random(`fv${i}`) * 40,
  r: 1.2 + random(`fr${i}`) * 2.4,
  ph: random(`fp${i}`) * 6.28,
}));
const WAVES = Array.from({ length: 46 }, (_, i) => ({
  x: random(`wx${i}`) * 2600 - 340,
  y: 640 + Math.pow(random(`wy${i}`), 1.4) * 420,
  w: 30 + random(`ww${i}`) * 90,
  ph: random(`wp${i}`) * 6.28,
}));
const FLOES = [
  { x: 300, y: 820, rx: 46, ry: 7, v: 6 },
  { x: 1650, y: 800, rx: 34, ry: 5, v: -5 },
  { x: 1520, y: 905, rx: 60, ry: 9, v: -7 },
  { x: 420, y: 960, rx: 38, ry: 6, v: 8 },
];

const Penguin: React.FC<{ s: number; face: number; tilt: number; bob: number }> = ({ s, face, tilt, bob }) => (
  <g transform={`translate(0 ${bob}) rotate(${tilt}) scale(${s * face} ${s})`}>
    <ellipse cx={-5} cy={0} rx={4} ry={2} fill={C.amber} />
    <ellipse cx={5} cy={0} rx={4} ry={2} fill={C.amber} />
    <ellipse cx={0} cy={-15} rx={10} ry={15} fill="#0A0D11" />
    <ellipse cx={2.5} cy={-12} rx={6} ry={10} fill={C.paper} />
    <circle cx={1} cy={-32} r={7.5} fill="#0A0D11" />
    <circle cx={4} cy={-33.5} r={1.4} fill={C.paper} />
    <path d="M 7.5,-32 L 13,-30.5 L 7.5,-29 Z" fill={C.amber} />
  </g>
);

export const ColdOpenIsland: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Camera: slow wide push, then settles on the island at 3.0 s, then a gentle continuous drift.
  const settle = spring({ frame: frame - B.island * fps, fps, config: { damping: 22, stiffness: 55, mass: 1.1 } });
  const k0 = 0.6 + 0.07 * Math.min(t, B.island) / B.island;
  const k = interpolate(settle, [0, 1], [k0, 1.12]) + 0.014 * Math.max(0, t - B.island);
  const fx = 960 + Math.sin(t * 0.45) * 14;
  const fy = interpolate(settle, [0, 1], [610, 662]);
  const cam = `translate(960 ${interpolate(settle, [0, 1], [600, 560])}) scale(${k}) translate(${-fx} ${-fy})`;
  const skyK = 1 + (k - 1) * 0.25;

  // Light levels
  const level = (L: Light, i: number) => {
    const on = interpolate(t, [0.5 + i * 0.2, 0.8 + i * 0.2], [0, 1], clamp);
    const off = offAt(L.offOrder);
    if (t < off - 0.14) return on;
    if (t < off) return frame % 2 === 0 ? 0.25 : 0.95;
    return 0;
  };
  const levels = LIGHTS.map(level);
  const mean = levels.reduce((a, b) => a + b, 0) / levels.length;

  // Counter
  const countP = interpolate(t, [B.accounts + 0.1, 2.7], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const plus = spring({ frame: frame - 2.7 * fps, fps, config: { damping: 10, stiffness: 160 } });
  const label = interpolate(t, [0.4, 1.0], [0, 1], clamp);
  const counterFade = interpolate(t, [6.4, 7.6], [1, 0], clamp);
  const cTop = interpolate(settle, [0, 1], [250, 96]);
  const cSize = interpolate(settle, [0, 1], [150, 92]);

  // Darkness: overall fade to near-black after the lights go out
  const dark = interpolate(t, [B.lightsOut, 8.1], [0, 0.88], { ...clamp, easing: Easing.in(Easing.quad) });
  const intro = interpolate(t, [0, 0.8], [0.5, 0], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink, overflow: "hidden" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="cp-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0B0E13" />
            <stop offset="0.6" stopColor={C.ink} />
            <stop offset="1" stopColor="#1B222B" />
          </linearGradient>
          <linearGradient id="cp-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1A2129" />
            <stop offset="1" stopColor="#0C1015" />
          </linearGradient>
          <linearGradient id="cp-snow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={C.paper} />
            <stop offset="1" stopColor="#A9AEB4" />
          </linearGradient>
          <linearGradient id="cp-shade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0.45" stopColor={C.slate} stopOpacity={0} />
            <stop offset="1" stopColor={C.slate} stopOpacity={0.55} />
          </linearGradient>
          <radialGradient id="cp-glow">
            <stop offset="0" stopColor={C.amber} stopOpacity={0.6} />
            <stop offset="0.4" stopColor={C.amber} stopOpacity={0.18} />
            <stop offset="1" stopColor={C.amber} stopOpacity={0} />
          </radialGradient>
          <linearGradient id="cp-beam" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={C.amber} stopOpacity={0.45} />
            <stop offset="1" stopColor={C.amber} stopOpacity={0} />
          </linearGradient>
        </defs>

        {/* Sky (mild parallax) */}
        <rect x={0} y={0} width={1920} height={1080} fill="url(#cp-sky)" />
        <g transform={`translate(960 400) scale(${skyK}) translate(-960 -400)`}>
          {STARS.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={C.paper} opacity={0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.2 + s.ph))} />
          ))}
          <circle cx={1540} cy={190} r={46} fill={C.paper} opacity={0.85} />
          <circle cx={1562} cy={178} r={42} fill="#0B0E13" />
        </g>

        {/* World */}
        <g transform={cam}>
          <rect x={-3000} y={610} width={8000} height={3000} fill="url(#cp-sea)" />
          <line x1={-3000} x2={5000} y1={610} y2={610} stroke={C.slate} strokeWidth={2} />
          {WAVES.map((w, i) => {
            const dx = ((t * 18 + w.ph * 40) % 120) - 60;
            return (
              <line
                key={i}
                x1={w.x + dx}
                x2={w.x + dx + w.w}
                y1={w.y}
                y2={w.y}
                stroke={C.fog}
                strokeWidth={2}
                strokeLinecap="round"
                opacity={0.12 + 0.18 * (0.5 + 0.5 * Math.sin(t * 1.6 + w.ph))}
              />
            );
          })}
          {FLOES.map((f, i) => (
            <ellipse key={i} cx={f.x + f.v * t} cy={f.y + Math.sin(t * 1.3 + i) * 2} rx={f.rx} ry={f.ry} fill={C.paper} opacity={0.55} />
          ))}

          {/* Warm reflection on the water */}
          <ellipse cx={970} cy={812} rx={520} ry={60} fill="url(#cp-glow)" opacity={0.9 * mean} />
          {LIGHTS.map((L, i) => (
            <rect
              key={`refl${i}`}
              x={L.x - 3}
              y={WATER + 14 + Math.sin(t * 3 + i) * 3}
              width={6}
              height={40 + (L.r / 3)}
              rx={3}
              fill={C.amber}
              opacity={0.28 * levels[i]}
            />
          ))}

          {/* Island */}
          <path d={ISLAND_D} fill="url(#cp-snow)" />
          <path d={ISLAND_D} fill="url(#cp-shade)" />
          <ellipse cx={970} cy={WATER + 2} rx={490} ry={12} fill={C.slate} />
          <ellipse cx={970} cy={650} rx={560} ry={190} fill="url(#cp-glow)" opacity={0.55 * mean} />

          {/* Lighthouse beam + tower */}
          {(() => {
            const L = LIGHTS[LIGHTS.length - 1];
            const lv = levels[LIGHTS.length - 1];
            const a = t * 1.5;
            const sx = Math.cos(a);
            return (
              <g>
                <g transform={`translate(${L.x} ${L.y}) scale(${sx} 1)`} opacity={lv * (0.35 + 0.65 * Math.abs(sx))}>
                  <path d="M 0,0 L 900,-70 L 900,70 Z" fill="url(#cp-beam)" />
                </g>
                <path
                  d={`M ${LH.x - 18},${lhBase} L ${LH.x - 11},${lhBase - LH.h} L ${LH.x + 11},${lhBase - LH.h} L ${LH.x + 18},${lhBase} Z`}
                  fill={C.paper}
                />
                {[0.25, 0.6].map((f) => (
                  <rect key={f} x={LH.x - 17} y={lhBase - LH.h * f - 10} width={34} height={14} fill={C.brick} />
                ))}
                <rect x={LH.x - 13} y={lhBase - LH.h - 24} width={26} height={22} fill="#0A0D11" />
                <rect x={LH.x - 10} y={lhBase - LH.h - 21} width={20} height={16} fill={C.amber} opacity={lv} />
                <path d={`M ${LH.x - 17},${lhBase - LH.h - 24} L ${LH.x},${lhBase - LH.h - 40} L ${LH.x + 17},${lhBase - LH.h - 24} Z`} fill={C.slate} />
              </g>
            );
          })()}

          {/* Lodge */}
          <g>
            <rect x={LODGE.x - LODGE.w / 2} y={lodgeBase - LODGE.h} width={LODGE.w} height={LODGE.h} fill={C.slate} />
            <path
              d={`M ${LODGE.x - LODGE.w / 2 - 16},${lodgeBase - LODGE.h} L ${LODGE.x},${lodgeBase - LODGE.h - 58} L ${LODGE.x + LODGE.w / 2 + 16},${lodgeBase - LODGE.h} Z`}
              fill={C.paper}
            />
            {[-50, 0, 50].map((dx, i) => (
              <g key={dx}>
                <rect x={LODGE.x + dx - 14} y={lodgeBase - 62} width={28} height={30} fill="#0A0D11" />
                <rect x={LODGE.x + dx - 14} y={lodgeBase - 62} width={28} height={30} fill={C.amber} opacity={levels[2 + i]} />
              </g>
            ))}
          </g>

          {/* Igloos */}
          {IGLOOS.map((g, i) => {
            const by = yTop(g.x) + 6;
            const lv = levels[i];
            const dx = g.r * 0.35;
            const dw = g.r * 0.26;
            const dh = g.r * 0.5;
            return (
              <g key={i}>
                <path d={`M ${g.x - g.r},${by} A ${g.r} ${g.r} 0 0 1 ${g.x + g.r},${by} Z`} fill={C.paper} />
                {[0.35, 0.68].map((f) => (
                  <path
                    key={f}
                    d={`M ${g.x - g.r * Math.sqrt(1 - f * f)},${by - g.r * f} L ${g.x + g.r * Math.sqrt(1 - f * f)},${by - g.r * f}`}
                    stroke={C.fog}
                    strokeWidth={2}
                    opacity={0.6}
                  />
                ))}
                <path
                  d={`M ${g.x + dx - dw},${by} L ${g.x + dx - dw},${by - dh + dw} A ${dw} ${dw} 0 0 1 ${g.x + dx + dw},${by - dh + dw} L ${g.x + dx + dw},${by} Z`}
                  fill="#0A0D11"
                />
                <path
                  d={`M ${g.x + dx - dw},${by} L ${g.x + dx - dw},${by - dh + dw} A ${dw} ${dw} 0 0 1 ${g.x + dx + dw},${by - dh + dw} L ${g.x + dx + dw},${by} Z`}
                  fill={C.amber}
                  opacity={lv}
                />
              </g>
            );
          })}

          {/* Lamp posts */}
          {LAMPS.map((x, i) => {
            const by = yTop(x) + 4;
            const lv = levels[5 + i];
            return (
              <g key={x}>
                <line x1={x} x2={x} y1={by} y2={by - 50} stroke={C.slate} strokeWidth={4} />
                <circle cx={x} cy={by - 54} r={7} fill="#0A0D11" />
                <circle cx={x} cy={by - 54} r={7} fill={C.amber} opacity={lv} />
              </g>
            );
          })}

          {/* Glow halos */}
          {LIGHTS.map((L, i) => (
            <circle key={`g${i}`} cx={L.x} cy={L.y} r={L.r * (1 + 0.04 * Math.sin(t * 4 + i))} fill="url(#cp-glow)" opacity={levels[i]} />
          ))}

          {/* Penguins */}
          {PENGUINS.map((p, i) => {
            const pin = spring({ frame: frame - p.inAt * fps, fps, config: { damping: 12, stiffness: 170 } });
            const pout = interpolate(t, [p.outAt, p.outAt + 0.4], [1, 0], clamp);
            if (pin <= 0.001 || pout <= 0.001) return null;
            const wob = Math.sin(t * 7 + p.phase);
            const walk = p.walker ? Math.sin(t * 0.7 + p.phase) * 14 : 0;
            const face = p.walker ? (Math.cos(t * 0.7 + p.phase) >= 0 ? 1 : -1) : p.face;
            return (
              <g key={i} transform={`translate(${p.x + walk} ${p.y})`} opacity={pout}>
                <ellipse cx={0} cy={1} rx={11 * p.s} ry={3 * p.s} fill="#0A0D11" opacity={0.25} />
                <Penguin s={p.s * pin} face={face} tilt={wob * (p.walker ? 7 : 3)} bob={p.walker ? -Math.abs(wob) * 2 : 0} />
              </g>
            );
          })}
        </g>

        {/* Snowfall (screen space) */}
        {FLAKES.map((f, i) => (
          <circle
            key={i}
            cx={f.x + Math.sin(t * 1.1 + f.ph) * 18}
            cy={((f.y + t * f.v) % 1120) - 20}
            r={f.r}
            fill={C.paper}
            opacity={0.35}
          />
        ))}
      </svg>

      {/* Vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.6) 100%)" }} />

      {/* Counter */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: cTop,
          textAlign: "center",
          opacity: counterFade * interpolate(t, [0, 0.3], [0, 1], clamp),
        }}
      >
        <div style={{ fontFamily: F.mono, fontWeight: 500, fontSize: cSize, color: C.paper, lineHeight: 1, letterSpacing: -2 }}>
          {fmt(200_000_000 * countP)}
          <span style={{ color: C.amber, display: "inline-block", transform: `scale(${plus})`, marginLeft: 4 }}>+</span>
        </div>
        <div
          style={{
            marginTop: 18,
            fontFamily: F.body,
            fontWeight: 600,
            fontSize: interpolate(settle, [0, 1], [40, 30]),
            letterSpacing: 10,
            textTransform: "uppercase",
            color: C.fog,
            opacity: label,
            transform: `translateY(${(1 - label) * 16}px)`,
          }}
        >
          accounts
        </div>
      </div>

      {/* Fade from black at the top, darkness at the end */}
      <AbsoluteFill style={{ backgroundColor: "#05070A", opacity: Math.max(dark, intro) }} />
    </AbsoluteFill>
  );
};
