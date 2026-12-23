import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Ground } from "../components/kit";
import { Device, IconArt, type DeviceKind } from "../components/things";
import { C, F } from "../theme";

export type JourneyStop = { kind: "office" | "train" | "airport" | "dinner"; label: string };

export type JourneyProps = {
  stops: JourneyStop[];
  /** The device that follows the traveller; new mail lands on it at every stop */
  device?: DeviceKind;
  /** Seconds the camera arrives at each stop after the first */
  times?: number[];
  accent?: string;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Person: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 2.6, color = "#8f8a7e" }) => (
  <g transform={`translate(${x}, ${y}) scale(${s}) translate(-50, -100)`}>
    <IconArt kind="person" color={color} />
  </g>
);

const Scene: React.FC<{ kind: JourneyStop["kind"]; t: number }> = ({ kind, t }) => {
  if (kind === "office")
    return (
      <g>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={220 + i * 300} y={140} width={260} height={360} rx={6} fill="#1e2a36" stroke="#3a4552" strokeWidth={6} />
        ))}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <rect key={i} x={250 + (i % 4) * 300 + 40} y={(i < 4 ? 330 : 270) + (i % 3) * 30} width={60} height={170 - (i % 3) * 30} fill="#2c3846" />
        ))}
        <rect x={360} y={700} width={900} height={30} rx={6} fill="#5b4b3c" />
        <rect x={400} y={730} width={20} height={240} fill="#4a3d31" />
        <rect x={1200} y={730} width={20} height={240} fill="#4a3d31" />
        <rect x={860} y={520} width={300} height={180} rx={10} fill="#1c2027" stroke={C.fog} strokeWidth={6} />
        <rect x={990} y={700} width={40} height={10} fill={C.fog} />
        <Person x={640} y={760} />
      </g>
    );
  if (kind === "train") {
    const drift = (t * 600) % 600;
    return (
      <g>
        <rect x={120} y={180} width={1300} height={330} rx={40} fill="#26323d" />
        <clipPath id="trainwin">
          <rect x={160} y={220} width={1220} height={250} rx={30} />
        </clipPath>
        <g clipPath="url(#trainwin)">
          <rect x={160} y={220} width={1220} height={250} fill="#2f5a6a" />
          {[...Array(6)].map((_, i) => (
            <g key={i} transform={`translate(${((i * 300 - drift + 1800) % 1800) - 200}, 0)`}>
              <circle cx={0} cy={420} r={70} fill="#2e6b56" />
              <rect x={-8} y={420} width={16} height={60} fill="#3b2f25" />
            </g>
          ))}
          <rect x={160} y={440} width={1220} height={30} fill="#3c4a3a" />
        </g>
        {[300, 700, 1100].map((x) => (
          <g key={x}>
            <rect x={x - 70} y={560} width={150} height={260} rx={24} fill="#7a3b32" />
            <rect x={x - 70} y={780} width={190} height={50} rx={14} fill="#8a453a" />
          </g>
        ))}
        <rect x={0} y={900} width={1920} height={30} fill="#2a313b" />
        <Person x={760} y={840} />
      </g>
    );
  }
  if (kind === "airport")
    return (
      <g>
        <rect x={140} y={140} width={1240} height={420} rx={10} fill="#25303c" />
        <path d={`M${300 + ((t * 120) % 900)},330 l160,-20 l40,-40 l20,0 l-20,50 l90,-10 l10,20 l-100,20 l-60,50 l-20,0 l20,-50 l-150,10 Z`} fill={C.fog} opacity={0.8} />
        <rect x={300} y={600} width={620} height={240} rx={10} fill="#0f141b" stroke="#3a4552" strokeWidth={6} />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <rect x={330} y={630 + i * 40} width={200} height={22} rx={3} fill={C.amber} opacity={0.85} />
            <rect x={560} y={630 + i * 40} width={120} height={22} rx={3} fill={C.paper} opacity={0.5} />
            <rect x={720} y={630 + i * 40} width={170} height={22} rx={3} fill={i === 2 ? C.brick : C.verdigris} opacity={0.8} />
          </g>
        ))}
        <rect x={0} y={900} width={1920} height={30} fill="#2a313b" />
        <rect x={1060} y={760} width={110} height={140} rx={14} fill="#5d6b78" />
        <rect x={1095} y={720} width={40} height={44} rx={8} fill="none" stroke="#5d6b78" strokeWidth={8} />
        <Person x={1000} y={900} s={3} />
      </g>
    );
  return (
    <g>
      <circle cx={760} cy={200} r={90} fill={C.amber} opacity={0.18} />
      <path d="M700,80 L820,80 L790,160 L730,160 Z" fill="#4a3d31" />
      <rect x={260} y={720} width={1000} height={34} rx={8} fill={C.paper} />
      <path d="M260,754 L1260,754 L1220,880 L300,880 Z" fill="#d8d1c3" />
      <ellipse cx={520} cy={712} rx={110} ry={20} fill="#f4f1ea" stroke="#c9c2b4" strokeWidth={4} />
      <ellipse cx={1000} cy={712} rx={110} ry={20} fill="#f4f1ea" stroke="#c9c2b4" strokeWidth={4} />
      <rect x={752} y={620} width={16} height={90} rx={4} fill={C.paper} />
      <path d="M760,600 C750,612 752,620 760,622 C768,620 770,612 760,600 Z" fill={C.amber} />
      {[650, 870].map((x) => (
        <g key={x}>
          <path d={`M${x - 22},600 L${x + 22},600 L${x + 12},650 L${x - 12},650 Z`} fill="#7a2f3a" opacity={0.8} />
          <rect x={x - 3} y={650} width={6} height={60} fill={C.fog} />
        </g>
      ))}
      <Person x={520} y={700} />
      <Person x={1000} y={700} color="#6f7f7a" />
    </g>
  );
};

/** A traveller's day as a panorama: the camera moves stop to stop and new mail lands on the device at each one. */
export const Journey: React.FC<JourneyProps> = ({ stops, device = "850", times = [], accent = C.amber }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const dur = durationInFrames / fps;
  const arr = [0, ...stops.slice(1).map((_, i) => times[i] ?? ((i + 1) * (dur - 1)) / stops.length)];
  const pos = arr.reduce((acc, a, i) => (i === 0 ? 0 : acc + interpolate(t, [a, a + 0.9], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) })), 0);
  const devIn = interpolate(t, [0.1, 0.8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <Ground>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920 * stops.length, height: 1080, transform: `translateX(${-1920 * pos}px)` }}>
        {stops.map((s, i) => (
          <div key={i} style={{ position: "absolute", left: i * 1920, top: 0, width: 1920, height: 1080 }}>
            <svg width={1920} height={1080}>
              <Scene kind={s.kind} t={t} />
            </svg>
            <div style={{ position: "absolute", left: 140, top: 60, fontFamily: F.head, fontWeight: 800, fontSize: 70, color: C.paper }}>{s.label}</div>
          </div>
        ))}
      </div>
      {/* the device follows: one new mail at every stop */}
      <div style={{ position: "absolute", left: 1640, top: 600, transform: `translate(-50%, -50%) translateY(${(1 - devIn) * 200}px) rotate(6deg)`, filter: "drop-shadow(0 30px 40px rgba(0,0,0,.6))" }}>
        <Device kind={device} height={device === "850" ? 300 : 520} screen="email" t={t} />
        {arr.map((a, i) => {
          const p = interpolate(t, [a + 0.5, a + 1.2], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
          const ring = interpolate(t, [a + 1.15, a + 1.8], [0, 1], clamp);
          if (p <= 0 || ring >= 1) return null;
          return (
            <div key={i} style={{ position: "absolute", left: "50%", top: "30%" }}>
              {p < 1 ? (
                <svg width={110} height={110} viewBox="0 0 100 100" style={{ position: "absolute", left: -55 - (1 - p) * 500, top: -55 - (1 - p) * 300, opacity: p }}>
                  <IconArt kind="envelope" color={accent} />
                </svg>
              ) : null}
              <div style={{ position: "absolute", left: -40 - ring * 80, top: -40 - ring * 80, width: 80 + ring * 160, height: 80 + ring * 160, borderRadius: "50%", border: `6px solid ${accent}`, opacity: ring > 0 ? 1 - ring : 0 }} />
            </div>
          );
        })}
      </div>
    </Ground>
  );
};
