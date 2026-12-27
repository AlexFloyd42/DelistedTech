import React, { useMemo } from "react";
import { interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { geoInterpolate, geoMercator, geoPath, geoGraticule10 } from "d3-geo";
import { feature } from "topojson-client";
import type { FeatureCollection, Geometry } from "geojson";
import world from "world-atlas/countries-50m.json";
import { Eyebrow, Ground } from "../components/kit";
import { C, F } from "../theme";

// Natural Earth 1:50m countries (public domain), via world-atlas
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const COUNTRIES = feature(world as any, (world as any).objects.countries) as unknown as FeatureCollection<Geometry, { name: string }>;
const GRATICULE = geoGraticule10();

export type MapPoint = {
  lon: number;
  lat: number;
  /** Natural Earth country name to fill, e.g. "Finland" */
  country?: string;
  label?: string;
  /** Seconds (scene-relative) the point lands; negative = already there */
  at: number;
  /** Label offset from the pin, px */
  dx?: number;
  dy?: number;
  color?: string;
  /** Draws a flow of dots from this point to `hub`; the number is dots per second */
  flow?: number;
};

export type PointMapProps = {
  points: MapPoint[];
  /** Where flows end */
  hub?: [number, number];
  center: [number, number];
  scale: number;
  eyebrow?: string;
  /** Size of the pins and of the people on the arcs */
  pinScale?: number;
  /** Pin style: a small lit hotel or a plain dot */
  pin?: "hotel" | "dot";
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Hotel: React.FC<{ c: string; t: number }> = ({ c, t }) => (
  <g>
    <ellipse cx={0} cy={2} rx={34} ry={9} fill="#000" opacity={0.35} />
    <rect x={-26} y={-78} width={52} height={80} fill={C.ink} />
    <rect x={-22} y={-74} width={44} height={74} fill={c} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <rect key={i} x={-15 + (i % 2) * 18} y={-66 + Math.floor(i / 2) * 18} width={12} height={11} fill={t > 0.25 + i * 0.12 ? "#fff0c0" : C.slate} />
    ))}
    <rect x={-7} y={-12} width={14} height={12} fill={C.ink} />
  </g>
);

/** One map, several real places: pins land one by one, and people can flow between them along arcs. */
export const PointMap: React.FC<PointMapProps> = ({ points, hub, center, scale, eyebrow, pin = "hotel", pinScale = 1 }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const [cx, cy] = center;
  const { projection, land, grat } = useMemo(() => {
    const pr = geoMercator().scale(scale).center([cx, cy]).translate([width / 2, height / 2]).clipExtent([[-10, -10], [width + 10, height + 10]]);
    const path = geoPath(pr);
    return { projection: pr, land: COUNTRIES.features.map((f) => ({ name: f.properties.name, d: path(f) ?? "" })).filter((f) => f.d), grat: path(GRATICULE) ?? "" };
  }, [scale, cx, cy, width, height]);
  const at = (lonLat: [number, number]) => projection(lonLat) ?? [0, 0];
  return (
    <Ground>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <path d={grat} fill="none" stroke={C.slate} strokeWidth={1.5} opacity={0.5} />
        {land.map((f, i) => <path key={i} d={f.d} fill="#232a33" stroke="#3b4450" strokeWidth={1.5} />)}
        {points.filter((p) => p.country).map((p, i) => {
          const o = interpolate(t, [p.at - 0.1, p.at + 0.35], [0, 1], clamp);
          const f = land.find((l) => l.name === p.country);
          return f && o > 0 ? <path key={i} d={f.d} fill={p.color ?? C.amber} fillOpacity={0.3 * o} stroke={p.color ?? C.amber} strokeWidth={2.5} strokeOpacity={o} /> : null;
        })}
        {hub ? points.filter((p) => p.flow).map((p, i) => {
          const g = geoInterpolate([p.lon, p.lat], hub);
          const [ax, ay] = at([p.lon, p.lat]);
          const [bx, by] = at(hub);
          const lift = Math.min(130, Math.hypot(bx - ax, by - ay) * 0.2);
          const pos = (k: number) => { const [x, y] = at(g(k)); return [x, y - lift * 4 * k * (1 - k)]; };
          const drawn = interpolate(t, [p.at, p.at + 0.8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
          const line = Array.from({ length: 41 }, (_, k) => pos((k / 40) * drawn)).map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" L");
          const n = Math.max(0, Math.floor((t - p.at - 0.3) * p.flow!));
          const c = p.color ?? C.amber;
          return (
            <g key={i}>
              {drawn > 0 ? <path d={`M${line}`} fill="none" stroke={c} strokeWidth={3} strokeOpacity={0.45} /> : null}
              {Array.from({ length: n + 1 }, (_, k) => {
                const u = (t - p.at - 0.3 - k / p.flow!) / 1.7;
                if (u <= 0 || u >= 1) return null;
                const [x, y] = pos(u);
                return (
                  <g key={k} transform={`translate(${x},${y + ((k * 37) % 26) - 13}) scale(${1.5 * pinScale})`}>
                    <circle cy={-13} r={7} fill={c} /><path d="M-10,8 Q-10,-5 0,-5 Q10,-5 10,8 Z" fill={c} />
                  </g>
                );
              })}
            </g>
          );
        }) : null}
        {points.map((p, i) => {
          if (t < p.at) return null;
          const [x, y] = at([p.lon, p.lat]);
          const k = Math.min(1, (t - p.at) / 0.4);
          const s = 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2;
          const ring = ((t - p.at) * 0.7) % 1;
          const c = p.color ?? C.amber;
          return (
            <g key={i} transform={`translate(${x},${y})`}>
              <circle r={14 + ring * 50} fill="none" stroke={c} strokeWidth={3} opacity={(1 - ring) * 0.9} />
              <g transform={`translate(0,${(1 - k) * -90}) scale(${Math.max(0.01, s * pinScale)})`}>{pin === "hotel" ? <Hotel c={c} t={t - p.at} /> : <circle r={13} fill={c} stroke={C.ink} strokeWidth={4} />}</g>
            </g>
          );
        })}
      </svg>
      {points.map((p, i) => {
        if (!p.label || t < p.at) return null;
        const [x, y] = at([p.lon, p.lat]);
        return (
          <div key={i} style={{ position: "absolute", left: x + (p.dx ?? 44), top: y + (p.dy ?? -66), opacity: interpolate(t, [p.at + 0.1, p.at + 0.35], [0, 1], clamp), background: "rgba(18,22,28,.88)", borderLeft: `6px solid ${p.color ?? C.amber}`, padding: "8px 20px", fontFamily: F.head, fontWeight: 800, fontSize: 42, color: C.paper, whiteSpace: "nowrap" }}>{p.label}</div>
        );
      })}
      {eyebrow ? <div style={{ position: "absolute", left: 120, top: 90 }}><Eyebrow>{eyebrow}</Eyebrow></div> : null}
    </Ground>
  );
};
