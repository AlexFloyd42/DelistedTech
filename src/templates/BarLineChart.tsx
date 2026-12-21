import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { evolvePath } from "@remotion/paths";
import { Eyebrow, Ground, Source, usePop } from "../components/kit";
import { C, F } from "../theme";

export type SeriesDef = { key: string; label: string; color: string };
export type Row = { x: number; label?: string; [k: string]: number | string | undefined };
export type Callout = { x: number; key: string; title: string; sub?: string; at?: number; side?: "above" | "below" | "left"; dx?: number; dy?: number; leader?: boolean };

export type BarLineChartProps = {
  title: string;
  rows: Row[];
  series: SeriesDef[];
  /** Fixed axis window, so every shot of one chart lines up */
  xDomain: [number, number];
  yMax: number;
  yStep?: number;
  ySuffix?: string;
  /** Lines are already drawn up to this x when the shot opens (continuity with the previous shot) */
  shownTo?: number;
  /** Lines draw on to this x during the shot */
  drawTo: number;
  /** Seconds (scene-relative) the new segment takes to draw */
  drawAt?: number;
  drawDur?: number;
  callouts?: Callout[];
  /** Rows whose x is marked with a footnote dagger, e.g. a different source */
  footnoteXs?: number[];
  source: string;
  /** Series to emphasise (thicker); others thinner */
  focus?: string;
};

const L = 230, T = 220, W = 1440, H = 600;

/** Line chart for a share or trend that runs across several shots. Axes are static (no flicker); lines draw on. */
export const BarLineChart: React.FC<BarLineChartProps> = ({ title, rows, series, xDomain, yMax, yStep = 20, ySuffix = "%", shownTo, drawTo, drawAt = 0.4, drawDur = 1.8, callouts = [], footnoteXs = [], source, focus }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const push = interpolate(frame, [0, durationInFrames], [1, 1.03]);
  const [x0, x1] = xDomain;
  const sx = (v: number) => L + ((v - x0) / (x1 - x0)) * W;
  const sy = (v: number) => T + H - (v / yMax) * H;
  const start = shownTo ?? x0;
  const p = interpolate(t, [drawAt, drawAt + drawDur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  const reach = start + (drawTo - start) * p;
  const ticks = [];
  for (let v = 0; v <= yMax; v += yStep) ticks.push(v);
  const xs = rows.map((r) => r.x).filter((x) => x >= x0 && x <= x1);
  const fresh = usePop(0.1);

  return (
    <Ground>
      <div style={{ position: "absolute", left: 120, top: 90 }}>
        <Eyebrow>{title}</Eyebrow>
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "50% 55%" }}>
        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
          {ticks.map((v) => (
            <g key={v}>
              <line x1={L} x2={L + W} y1={sy(v)} y2={sy(v)} stroke={C.slate} strokeWidth={2} />
              <text x={L - 24} y={sy(v) + 9} textAnchor="end" fontFamily="IBM Plex Mono" fontSize={26} fill={C.fog}>
                {v}
                {ySuffix}
              </text>
            </g>
          ))}
          {xs.map((x) => {
            const r = rows.find((q) => q.x === x)!;
            const lit = x <= reach + 0.001;
            return (
              <text key={x} x={sx(x)} y={T + H + 50} textAnchor="middle" fontFamily="IBM Plex Mono" fontSize={26} fill={lit ? C.paper : C.fog} opacity={lit ? 1 : 0.6}>
                {r.label ?? x}
                {footnoteXs.includes(x) ? "†" : ""}
              </text>
            );
          })}
          {series.map((s) => {
            const pts = rows.filter((r) => typeof r[s.key] === "number" && r.x >= x0 && r.x <= drawTo);
            if (pts.length < 2) return null;
            const d = "M " + pts.map((r) => `${sx(r.x)},${sy(r[s.key] as number)}`).join(" L ");
            // fraction of path length up to `reach`, so a later shot opens exactly where the last one ended
            let done = 0;
            let len = 0;
            for (let i = 1; i < pts.length; i++) {
              const a = pts[i - 1];
              const b = pts[i];
              const seg = Math.hypot(sx(b.x) - sx(a.x), sy(b[s.key] as number) - sy(a[s.key] as number));
              len += seg;
              done += seg * Math.max(0, Math.min(1, (reach - a.x) / (b.x - a.x)));
            }
            const frac = done / len;
            const ev = evolvePath(frac, d);
            const last = pts.filter((r) => r.x <= reach + 0.001).pop();
            const w = focus && focus !== s.key ? 7 : 12;
            return (
              <g key={s.key}>
                <path d={d} fill="none" stroke={s.color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
                {last ? <circle cx={sx(last.x)} cy={sy(last[s.key] as number)} r={w + 2} fill={s.color} /> : null}
              </g>
            );
          })}
        </svg>
        {/* legend */}
        <div style={{ position: "absolute", right: 130, top: 150, display: "flex", gap: 36, opacity: fresh }}>
          {series.map((s) => (
            <div key={s.key} style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: F.body, fontWeight: 600, fontSize: 28, color: C.paper }}>
              <div style={{ width: 34, height: 10, borderRadius: 5, background: s.color }} />
              {s.label}
            </div>
          ))}
        </div>
        {callouts.map((c, i) => (
          <CalloutLabel key={i} c={c} sx={sx} sy={sy} rows={rows} color={series.find((s) => s.key === c.key)?.color ?? C.paper} />
        ))}
      </div>
      <Source>{source}</Source>
    </Ground>
  );
};

const CalloutLabel: React.FC<{ c: Callout; sx: (v: number) => number; sy: (v: number) => number; rows: Row[]; color: string }> = ({ c, sx, sy, rows, color }) => {
  const pop = usePop(c.at ?? 2);
  const r = rows.find((q) => q.x === c.x);
  const v = r ? (r[c.key] as number) : 0;
  const side = c.side ?? "above";
  const left = (side === "left" ? sx(c.x) - 420 : sx(c.x) - 60) + (c.dx ?? 0);
  const top = (side === "below" ? sy(v) + 40 : sy(v) - 150) + (c.dy ?? 0);
  return (
    <>
    {c.leader ? (
      // ties a label that had to sit away from its point back to it
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, opacity: pop }}>
        <line x1={sx(c.x)} x2={sx(c.x)} y1={top + 128} y2={sy(v) - 22} stroke={color} strokeWidth={3} strokeDasharray="4 10" strokeLinecap="round" />
      </svg>
    ) : null}
    <div style={{ position: "absolute", left, top, width: 400, textAlign: side === "left" ? "right" : "left", opacity: pop, transform: `translateY(${(1 - pop) * 16}px)` }}>
      <div style={{ fontFamily: F.head, fontWeight: 900, fontSize: 68, color }}>{c.title}</div>
      {c.sub ? <div style={{ fontFamily: F.mono, fontSize: 26, color: C.paper }}>{c.sub}</div> : null}
    </div>
    </>
  );
};
