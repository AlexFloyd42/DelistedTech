import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Eyebrow, Ground } from "../components/kit";
import { CROWD, Device, IconArt, type DeviceKind, type IconKind } from "../components/things";
import { buildTrack, fmtNum, itemEvents, rnd, valueAt } from "../components/valueTrack";
import { C, F } from "../theme";

export type SwarmStep = { value?: number; label?: string; highlight?: number };

export type PeopleSwarmProps = {
  /** The pictogram (people by default; trophies, documents, phones also work) */
  icon?: IconKind;
  /** Icons on screen when the value reaches `max` */
  count?: number;
  /** Value the crowd grows to (e.g. 41 for "41 million") */
  value?: number;
  from?: number;
  max?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  /** Hide the ticking figure (the icons say it) */
  hideFigure?: boolean;
  label?: string;
  eyebrow?: string;
  accent?: string;
  /** Share (0..1) of the icons that light up in the accent, e.g. 0.34 for "over a third" */
  highlight?: number;
  highlightAt?: number;
  at?: number;
  dur?: number;
  /** swarm: a crowd that pours out from the centre; row: big icons in neat rows (awards, documents) */
  layout?: "swarm" | "row";
  /** A device at the centre of the crowd */
  hero?: DeviceKind;
  /** The crowd walks from `hero` over to another device (users moving on) */
  migrate?: { to: DeviceKind; at: number; stay?: number; fromLabel?: string; toLabel?: string };
  /** Visual beats: further values, labels or highlights, one per entry of `beats` */
  steps?: SwarmStep[];
  beats?: number[];
  railClear?: boolean;
};

type P = { x: number; y: number };

const swarmSlots = (n: number, box: { x: number; y: number; w: number; h: number }, hole?: { x: number; y: number; w: number; h: number }) => {
  const cell = Math.sqrt((box.w * box.h) / (n * (hole ? 1.35 : 1.08)));
  const cols = Math.floor(box.w / cell);
  const rows = Math.floor(box.h / (cell * 0.9));
  const pts: P[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const x = box.x + (c + 0.5 + (r % 2 ? 0.25 : -0.25)) * (box.w / cols) + (rnd(r * 97 + c) - 0.5) * cell * 0.3;
      const y = box.y + (r + 0.5) * (box.h / rows) + (rnd(r * 31 + c, 4) - 0.5) * cell * 0.25;
      if (hole && x > hole.x && x < hole.x + hole.w && y > hole.y && y < hole.y + hole.h) continue;
      pts.push({ x, y });
    }
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  pts.sort((a, b) => Math.hypot(a.x - cx, (a.y - cy) * 1.3) - Math.hypot(b.x - cx, (b.y - cy) * 1.3));
  return { pts: pts.slice(0, n), cell: Math.min(cell, 130) };
};

/** A crowd gathered in front of a device standing at (cx, cy): arcs below and beside it */
const ringSlots = (n: number, cx: number, cy: number, inner: number) => {
  const pts: P[] = [];
  let ring = 0;
  const a0 = -0.3;
  const a1 = Math.PI + 0.3;
  while (pts.length < n) {
    const r = inner + ring * 58;
    const k = Math.floor(((a1 - a0) * r) / 70);
    for (let i = 0; i < k && pts.length < n; i++) {
      const a = a0 + ((i + (ring % 2) * 0.5) / k) * (a1 - a0);
      pts.push({ x: cx + Math.cos(a) * r, y: cy + 70 + Math.sin(a) * r * 0.42 });
    }
    ring++;
  }
  return pts.sort((a, b) => a.y - b.y);
};

/** A crowd of pictograms that pours in, multiplies, lights up or walks away, to show a count of people (or things). */
export const PeopleSwarm: React.FC<PeopleSwarmProps> = ({
  icon = "person",
  count = 120,
  value,
  from = 0,
  max,
  prefix = "",
  suffix = "",
  decimals = 0,
  hideFigure,
  label,
  eyebrow,
  accent = C.amber,
  highlight,
  highlightAt,
  at = 0.2,
  dur = 2.2,
  layout = "swarm",
  hero,
  migrate,
  steps = [],
  beats = [],
  railClear,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const push = interpolate(frame, [0, durationInFrames], [1, 1.03]);
  const stepList = steps.map((s, i) => ({ ...s, at: beats[i] ?? 9999 }));
  const target = value ?? count;
  const valSteps = stepList.filter((s) => s.value !== undefined).map((s) => ({ at: s.at, value: s.value! }));
  const segs = buildTrack(from, { at, dur, value: target }, valSteps);
  const top = max ?? Math.max(target, from, ...valSteps.map((s) => s.value));
  const v = valueAt(segs, t, from);
  const N = count;
  const cnt = (x: number) => (x <= 0.0001 ? 0 : Math.max(1, Math.min(N, Math.round((x / top) * N))));
  const { initial, ev } = itemEvents(segs, from, N, cnt);
  const cur = [...stepList].reverse().find((s) => t >= s.at && s.label);
  const nowLabel = cur?.label ?? label;

  // highlight share: the first `highlight` and any later step's share
  const hlTrack = [{ at: highlightAt ?? at + dur, share: highlight ?? 0 }, ...stepList.filter((s) => s.highlight !== undefined).map((s) => ({ at: s.at, share: s.highlight! }))];
  const hlShare = hlTrack.reduce((acc, h) => acc + (h.share - acc) * interpolate(t, [h.at, h.at + 1.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), 0);
  const order = [...Array(N)].map((_, i) => i).sort((a, b) => rnd(a, 9) - rnd(b, 9));
  const rank: number[] = [];
  order.forEach((i, k) => (rank[i] = k));

  const right = !migrate && !hideFigure;
  const box = layout === "row" ? null : migrate ? null : { x: 140, y: 170, w: right ? 1060 : 1640, h: railClear ? 620 : 720 };
  const heroBox = hero && box ? { x: box.x + box.w / 2 - 150, y: box.y + box.h / 2 - 250, w: 300, h: 500 } : undefined;
  let pts: P[];
  let size: number;
  if (migrate) {
    pts = ringSlots(N, 460, 640, 210);
    size = 64;
  } else if (layout === "row") {
    const per = Math.min(N, Math.ceil(N / Math.ceil(N / 8)));
    const rowsN = Math.ceil(N / per);
    size = Math.min(150, 1000 / per);
    const w = per * size * 1.12;
    pts = [...Array(N)].map((_, i) => ({ x: (right ? 680 : 960) - w / 2 + ((i % per) + 0.5) * size * 1.12, y: 540 - (rowsN * size * 1.25) / 2 + (Math.floor(i / per) + 0.5) * size * 1.25 + size / 2 }));
  } else {
    const s = swarmSlots(N, box!, heroBox);
    pts = s.pts;
    size = s.cell * 0.82;
  }
  const dest = migrate ? ringSlots(N, 1460, 640, 210) : pts;
  const migP = (i: number) => (migrate ? interpolate(t, [migrate.at + rnd(i, 7) * 1.4, migrate.at + rnd(i, 7) * 1.4 + 1.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) }) : 0);
  const stays = (i: number) => migrate && rnd(i, 11) < (migrate.stay ?? 0.06);

  const figure = `${prefix}${fmtNum(v, decimals)}${suffix}`;
  const textIn = interpolate(t, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const heroIn = interpolate(t, [0, 0.7], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const migAll = migrate ? interpolate(t, [migrate.at, migrate.at + 2.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;

  const items = pts.map((p, i) => {
    const list = ev[i];
    const last = [...list].reverse().find((e) => e.at <= t);
    const present = last ? last.on : i < initial;
    let sc = 1;
    let o = 1;
    let dy = 0;
    if (last && last.on) {
      sc = interpolate(t, [last.at, last.at + 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.6)) });
      dy = (1 - sc) * -30;
    } else if (last && !last.on) {
      const q = interpolate(t, [last.at, last.at + 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      o = 1 - q;
      dy = q * 40;
      if (q >= 1) return null;
    } else if (!present) return null;
    const m = stays(i) ? 0 : migP(i);
    const d = dest[i];
    const x = p.x + (d.x - p.x) * m;
    const walk = m > 0 && m < 1 ? Math.abs(Math.sin(m * Math.PI * 6)) * -10 : 0;
    const y = p.y + (d.y - p.y) * m + dy + walk;
    const lit = rank[i] < hlShare * N ? Math.min(1, (hlShare * N - rank[i]) / 3) : 0;
    const col = icon === "person" ? CROWD[i % CROWD.length] : undefined;
    return { i, x, y, sc, o, lit, col };
  });

  return (
    <Ground>
      {eyebrow ? (
        <div style={{ position: "absolute", left: 120, top: 90 }}>
          <Eyebrow color={accent}>{eyebrow}</Eyebrow>
        </div>
      ) : null}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})` }}>
        {migrate ? (
          <>
            <div style={{ position: "absolute", left: 460, top: 690, transform: `translate(-50%, -100%) translateY(${(1 - heroIn) * 80}px)`, opacity: heroIn * (1 - 0.45 * migAll), filter: "drop-shadow(0 30px 40px rgba(0,0,0,.6))" }}>
              <Device kind={hero ?? "bold9000"} height={420} t={t} />
            </div>
            <div style={{ position: "absolute", left: 1460, top: 690, transform: `translate(-50%, -100%) translateY(${(1 - heroIn) * 80}px)`, opacity: heroIn * (0.45 + 0.55 * migAll), filter: "drop-shadow(0 30px 40px rgba(0,0,0,.6))" }}>
              <Device kind={migrate.to} height={420} t={t} />
            </div>
            {migrate.fromLabel ? <div style={{ position: "absolute", left: 160, width: 600, top: 960, textAlign: "center", fontFamily: F.head, fontWeight: 800, fontSize: 46, color: C.paper, opacity: textIn }}>{migrate.fromLabel}</div> : null}
            {migrate.toLabel ? <div style={{ position: "absolute", left: 1160, width: 600, top: 960, textAlign: "center", fontFamily: F.head, fontWeight: 800, fontSize: 46, color: accent, opacity: migAll }}>{migrate.toLabel}</div> : null}
          </>
        ) : hero && box ? (
          <div style={{ position: "absolute", left: box.x + box.w / 2, top: box.y + box.h / 2, transform: `translate(-50%, -50%) translateY(${(1 - heroIn) * 80}px)`, opacity: heroIn, filter: "drop-shadow(0 30px 40px rgba(0,0,0,.6))" }}>
            <Device kind={hero} height={440} t={t} />
          </div>
        ) : null}
        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {items.map((it) =>
            it ? (
              <g key={it.i} transform={`translate(${it.x}, ${it.y}) scale(${(size / 100) * it.sc}) translate(-50, -100)`} opacity={it.o}>
                <IconArt kind={icon} color={it.lit > 0 ? (it.lit >= 1 ? accent : mix(it.col ?? C.fog, accent, it.lit)) : it.col} />
              </g>
            ) : null,
          )}
        </svg>
        {right ? (
          <div style={{ position: "absolute", left: layout === "row" ? 1360 : 1290, top: railClear ? 420 : 500, width: 560, transform: "translateY(-50%)", opacity: textIn }}>
            <div style={{ fontFamily: F.mono, fontWeight: 500, fontSize: Math.min(118, 540 / (0.6 * figure.length)), color: accent, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", lineHeight: 1 }}>{figure}</div>
            {nowLabel ? <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 52, lineHeight: 1.1, color: C.paper, marginTop: 20 }}>{nowLabel}</div> : null}
          </div>
        ) : !migrate && nowLabel ? (
          <div style={{ position: "absolute", left: 0, right: 0, bottom: railClear ? 200 : 80, textAlign: "center", fontFamily: F.head, fontWeight: 800, fontSize: 52, color: C.paper, opacity: textIn }}>{nowLabel}</div>
        ) : null}
      </div>
    </Ground>
  );
};

/** Blend two #rrggbb colours */
const mix = (a: string, b: string, k: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((x, i) => Math.round(x + (pb[i] - x) * k)).join(",")})`;
};
