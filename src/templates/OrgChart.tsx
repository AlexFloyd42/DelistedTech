import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Eyebrow, Ground } from "../components/kit";
import { CROWD, IconArt } from "../components/things";
import { C, F } from "../theme";
import { AvatarFigure, type Person } from "./Avatar2D";

export type OrgStep = {
  /** Leaders in focus; the others dim */
  spotlight?: number[];
  /** Replaces the caption between the leaders (at most five words) */
  caption?: string;
  sub?: string;
};

export type OrgChartProps = {
  /** One to three people at the top of the company */
  leaders: Person[];
  /** Title on the shared top box, e.g. "Co-CEOs" */
  title?: string;
  caption?: string;
  eyebrow?: string;
  accent?: string;
  steps?: OrgStep[];
  beats?: number[];
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const STAFF = [6, 10, 14];

/** A company drawn as an org chart: who sits at the top, and the staff below. */
export const OrgChart: React.FC<OrgChartProps> = ({ leaders, title, caption, eyebrow, accent = C.amber, steps = [], beats = [] }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const push = interpolate(frame, [0, durationInFrames], [1, 1.03]);
  const sp = steps.map((x, i) => ({ x, at: beats[i] ?? 9999, p: interpolate(t, [beats[i] ?? 9999, (beats[i] ?? 9999) + 0.7], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }) }));
  const weight = leaders.map((_, i) => sp.reduce((w, { x, p }) => (x.spotlight ? w + ((x.spotlight.includes(i) ? 1 : 0) - w) * p : w), 1));
  const xs = leaders.map((_, i) => 960 + (i - (leaders.length - 1) / 2) * 800);
  const lines = interpolate(t, [0.6, 1.6], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const caps = [{ caption, sub: undefined as string | undefined, at: 0.6 }, ...sp.filter((s) => s.x.caption).map((s) => ({ caption: s.x.caption, sub: s.x.sub, at: s.at }))].filter((c) => c.caption);
  return (
    <Ground>
      {eyebrow ? (
        <div style={{ position: "absolute", left: 120, top: 90 }}>
          <Eyebrow color={accent}>{eyebrow}</Eyebrow>
        </div>
      ) : null}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})` }}>
        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {/* connectors: each leader down to one shared bar, then to the staff */}
          {xs.map((x, i) => (
            <path key={i} d={`M${x},540 L${x},600 L960,600`} fill="none" stroke={accent} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lines} opacity={0.4 + 0.6 * weight[i]} />
          ))}
          <path d="M960,600 L960,660" stroke={accent} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lines} />
          {STAFF.map((n, r) =>
            [...Array(n)].map((_, k) => {
              const x = 960 + (k - (n - 1) / 2) * 92;
              const y = 760 + r * 104;
              const a = 0.9 + r * 0.25 + Math.abs(k - (n - 1) / 2) * 0.05;
              const p = interpolate(t, [a, a + 0.35], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
              return (
                <g key={`${r}-${k}`} transform={`translate(${x}, ${y}) scale(${0.72 * p}) translate(-50, -100)`}>
                  <IconArt kind="person" color={CROWD[(r * 5 + k) % CROWD.length]} />
                </g>
              );
            }),
          )}
        </svg>
        {leaders.map((p, i) => {
          const e = interpolate(t, [0.1 + i * 0.2, 0.7 + i * 0.2], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
          return (
            <div key={i} style={{ position: "absolute", left: xs[i] - 220, top: 30, width: 440, display: "flex", flexDirection: "column", alignItems: "center", opacity: e * (0.4 + 0.6 * weight[i]), transform: `translateY(${(1 - e) * 60}px) scale(${0.9 + 0.1 * weight[i]})`, transformOrigin: "50% 100%" }}>
              <AvatarFigure p={p} size={300} phase={i * 1.7} />
              <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 44, color: C.paper, marginTop: 2, whiteSpace: "nowrap" }}>{p.name}</div>
              {p.role ? <div style={{ fontFamily: F.body, fontSize: 28, color: weight[i] > 0.9 && sp.some((s) => s.x.spotlight?.length === 1 && s.p > 0) ? accent : C.fog }}>{p.role}</div> : null}
            </div>
          );
        })}
        {title ? (
          <div style={{ position: "absolute", left: 960, top: 600, transform: "translate(-50%, -50%)", opacity: lines, background: accent, color: C.ink, fontFamily: F.mono, fontWeight: 500, fontSize: 30, padding: "6px 22px", borderRadius: 10 }}>{title}</div>
        ) : null}
        {caps.map((c, k) => {
          const pin = interpolate(t, [c.at, c.at + 0.5], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
          const next = caps[k + 1];
          const pout = next ? interpolate(t, [next.at - 0.05, next.at + 0.3], [0, 1], clamp) : 0;
          if (pin <= 0 || pout >= 1) return null;
          return (
            <div key={k} style={{ position: "absolute", left: 960 - 230, width: 460, top: 230, textAlign: "center", opacity: pin * (1 - pout), transform: `translateY(${(1 - pin) * 24}px)` }}>
              <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 54, lineHeight: 1.08, color: C.paper }}>{c.caption}</div>
              {c.sub ? <div style={{ fontFamily: F.mono, fontWeight: 500, fontSize: 32, color: accent, marginTop: 12 }}>{c.sub}</div> : null}
            </div>
          );
        })}
      </div>
    </Ground>
  );
};
