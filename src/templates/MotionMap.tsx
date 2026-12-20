import React, { useMemo } from "react";
import { interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { geoMercator, geoPath, geoGraticule10 } from "d3-geo";
import { feature } from "topojson-client";
import type { FeatureCollection, Geometry } from "geojson";
import world from "world-atlas/countries-50m.json";
import { Ground, usePop, useProgress, Eyebrow } from "../components/kit";
import { C, F } from "../theme";

// Natural Earth 1:50m countries (public domain), via world-atlas
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const COUNTRIES = feature(world as any, (world as any).objects.countries) as unknown as FeatureCollection<Geometry, { name: string }>;
const GRATICULE = geoGraticule10();

export type MotionMapProps = {
  /** Target place */
  lon: number;
  lat: number;
  label: string;
  sub?: string;
  eyebrow?: string;
  /** Country to highlight, by Natural Earth name, e.g. "Canada" */
  country?: string;
  /** Map scale at start and end (Mercator scale; ~300 = whole world on 1920 px, ~9000 = city region) */
  fromScale?: number;
  toScale?: number;
  /** Where the camera starts (defaults to a world view) */
  fromCenter?: [number, number];
  /** Seconds (scene-relative) for the zoom and the pin drop */
  zoomStart?: number;
  zoomDur?: number;
  /** Where the target sits on screen (px) */
  focus?: [number, number];
};

export const MotionMap: React.FC<MotionMapProps> = ({
  lon,
  lat,
  label,
  sub,
  eyebrow,
  country,
  fromScale = 320,
  toScale = 6000,
  fromCenter = [-30, 30],
  zoomStart = 0.2,
  zoomDur = 2.6,
  focus = [760, 560],
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const p = interpolate(t, [zoomStart, zoomStart + zoomDur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  // keep drifting slowly after landing
  const drift = interpolate(frame, [0, durationInFrames], [1, 1.06]);
  const scale = Math.exp(interpolate(p, [0, 1], [Math.log(fromScale), Math.log(toScale)])) * drift;
  const cLon = interpolate(p, [0, 1], [fromCenter[0], lon]);
  const cLat = interpolate(p, [0, 1], [fromCenter[1], lat]);
  const sx = interpolate(p, [0, 1], [width / 2, focus[0]]);
  const sy = interpolate(p, [0, 1], [height / 2, focus[1]]);

  const projection = useMemo(() => geoMercator(), []);
  projection.scale(scale).center([cLon, cLat]).translate([sx, sy]).clipExtent([[-10, -10], [width + 10, height + 10]]);
  const path = geoPath(projection);
  const [px, py] = projection([lon, lat]) ?? [focus[0], focus[1]];

  const pin = usePop(zoomStart + zoomDur - 0.3);
  const ring = (t * 0.8) % 1;
  const card = usePop(zoomStart + zoomDur);
  const intro = useProgress(0, 0.5);

  return (
    <Ground>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0, opacity: intro }}>
        <path d={path(GRATICULE) ?? ""} fill="none" stroke={C.slate} strokeWidth={1.5} opacity={0.5} />
        {COUNTRIES.features.map((f, i) => {
          const hit = country && f.properties.name === country;
          return (
            <path
              key={i}
              d={path(f) ?? ""}
              fill={hit ? "#3a3326" : "#232a33"}
              stroke={hit ? C.amber : "#3b4450"}
              strokeWidth={hit ? 2.5 : 1.5}
            />
          );
        })}
        {/* pin */}
        <g transform={`translate(${px},${py})`}>
          <circle r={18 + ring * 60} fill="none" stroke={C.amber} strokeWidth={3} opacity={pin * (1 - ring)} />
          <g transform={`translate(0, ${(1 - pin) * -80}) scale(${pin})`}>
            <path d="M0,0 C-6,-14 -22,-26 -22,-44 A22,22 0 1 1 22,-44 C22,-26 6,-14 0,0 Z" fill={C.amber} stroke={C.ink} strokeWidth={3} />
            <circle cy={-44} r={8} fill={C.ink} />
          </g>
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          left: px + 60,
          top: py - 150,
          opacity: card,
          transform: `translateX(${(1 - card) * 30}px)`,
          background: "rgba(18,22,28,.85)",
          borderLeft: `6px solid ${C.amber}`,
          padding: "18px 28px",
        }}
      >
        <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 64, color: C.paper, whiteSpace: "nowrap" }}>{label}</div>
        {sub ? <div style={{ fontFamily: F.body, fontSize: 30, color: C.fog, marginTop: 6, whiteSpace: "nowrap" }}>{sub}</div> : null}
      </div>
      {eyebrow ? (
        <div style={{ position: "absolute", left: 120, top: 90 }}>
          <Eyebrow>{eyebrow}</Eyebrow>
        </div>
      ) : null}
    </Ground>
  );
};
