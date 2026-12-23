import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { C, F } from "../theme";
import { Ground } from "./kit";

/**
 * Visual beats (build rule 9b, docs/style.md): no more than about 4-5 s of narration
 * with the same finished picture. A shot lists beats; each lands at a natural pause in
 * the narration (videos/<slug>/beats.json, from scripts/beats.mjs) or, where the take has
 * no usable pause, in the middle of the longest still stretch.
 */

/**
 * When a beat lands. Both are optional:
 * - at: seconds from the shot start
 * - pause: index of a natural pause in the shot (0 = the first pause in beats.json for this shot)
 * - neither: the planner picks the pause (or point) that best splits the longest still stretch
 */
export type BeatAt = { at?: number; pause?: number };

/**
 * Times for `items`, in order. Explicit times are kept; the rest fill the longest gaps
 * between `start` (the shot's first animation has settled) and `end` (narration ends),
 * preferring natural pauses that split a gap evenly.
 */
export const planBeats = (
  items: BeatAt[],
  pauses: number[],
  start: number,
  end: number,
  minGap = 1.1,
): number[] => {
  const fixed = items.map((x) =>
    x.at !== undefined
      ? x.at
      : x.pause !== undefined && pauses[x.pause] !== undefined
        ? pauses[x.pause]
        : null,
  );
  const anchors = [
    start,
    end,
    ...fixed.filter((x): x is number => x !== null),
  ].sort((a, b) => a - b);
  const free = pauses.filter((p) => p > start && p < end);
  const placed: number[] = [];
  const missing = fixed.filter((x) => x === null).length;
  for (let k = 0; k < missing; k++) {
    const pts = [...anchors, ...placed].sort((a, b) => a - b);
    let gi = 0;
    for (let i = 1; i < pts.length - 1; i++)
      if (pts[i + 1] - pts[i] > pts[gi + 1] - pts[gi]) gi = i;
    const [a, b] = [pts[gi], pts[gi + 1]];
    const cands = free.filter(
      (p) => p - a >= minGap && b - p >= minGap * 0.6 && !placed.includes(p),
    );
    // the pause that leaves the smaller half largest, i.e. closest to the middle
    const best = cands.sort(
      (x, y) => Math.min(y - a, b - y) - Math.min(x - a, b - x),
    )[0];
    const mid = (a + b) / 2;
    placed.push(
      best !== undefined && Math.min(best - a, b - best) > (b - a) * 0.22
        ? best
        : mid,
    );
  }
  placed.sort((a, b) => a - b);
  let k = 0;
  return fixed.map((x) => (x === null ? placed[k++] : x));
};

const ease = Easing.inOut(Easing.cubic);
const prog = (t: number, at: number, dur: number) =>
  interpolate(t, [at, at + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

export type BeatInsert = {
  template: string;
  props: Record<string, unknown>;
  /** replace: cross-fades over the whole shot. right / left: the shot slides aside and this sits beside it. */
  layout?: "replace" | "right" | "left";
};

export type BeatSpec = BeatAt & {
  /**
   * Camera re-frame onto a point (1920x1080 coordinates) at this zoom. Rule 8a: only where it reveals
   * something (a point on a chart), at most a couple a video, and never zoomed back out and in again.
   */
  focus?: [number, number];
  zoom?: number;
  /** Key-fact chip, at most seven words */
  chip?: string;
  sub?: string;
  /** Chip colour (default the shot's accent or amber) */
  color?: string;
  /** A frame that draws on around a region of the shot: [x, y, w, h] in 1920x1080 coordinates */
  highlight?: [number, number, number, number];
  /** A second visual for the next sentence */
  insert?: BeatInsert;
};

type Cam = { z: number; tx: number; ty: number };
const camFor = (focus: [number, number] | undefined, zoom: number): Cam => {
  if (!focus || zoom <= 1) return { z: 1, tx: 0, ty: 0 };
  const clamp = (v: number, lo: number) => Math.max(lo, Math.min(0, v));
  return {
    z: zoom,
    tx: clamp(960 - focus[0] * zoom, 1920 * (1 - zoom)),
    ty: clamp(540 - focus[1] * zoom, 1080 * (1 - zoom)),
  };
};

/** A fact chip: paper card with an accent bar */
const Chip: React.FC<{
  text: string;
  sub?: string;
  color: string;
  p: number;
  dim: number;
}> = ({ text, sub, color, p, dim }) => (
  <div
    style={{
      background: C.paper,
      borderRadius: 14,
      padding: sub ? "18px 34px 16px 40px" : "20px 34px 20px 40px",
      position: "relative",
      boxShadow: "0 24px 50px rgba(0,0,0,.5)",
      opacity: Math.min(1, p * 1.6) * (1 - 0.45 * dim),
      transform: `translateX(${(1 - p) * 260}px) scale(${1 - 0.12 * dim})`,
      transformOrigin: "100% 50%",
      marginBottom: 18,
      whiteSpace: "nowrap",
    }}
  >
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 12,
        bottom: 12,
        width: 10,
        borderRadius: 5,
        background: color,
      }}
    />
    <div
      style={{
        fontFamily: F.head,
        fontWeight: 800,
        fontSize: 48,
        lineHeight: 1.08,
        color: C.ink,
      }}
    >
      {text}
    </div>
    {sub ? (
      <div
        style={{
          fontFamily: F.mono,
          fontSize: 24,
          color: "#4b515b",
          marginTop: 6,
        }}
      >
        {sub}
      </div>
    ) : null}
  </div>
);

/** An amber frame that draws on around a region */
const Highlight: React.FC<{
  r: [number, number, number, number];
  p: number;
  color: string;
}> = ({ r, p, color }) => {
  const [x, y, w, h] = r;
  const per = 2 * (w + h);
  return (
    <svg
      width={1920}
      height={1080}
      style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
    >
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={14}
        fill={color}
        fillOpacity={0.12 * p}
        stroke={color}
        strokeWidth={7}
        strokeDasharray={per}
        strokeDashoffset={per * (1 - p)}
      />
    </svg>
  );
};

export type BeatLayerProps = {
  items: BeatSpec[];
  times: number[];
  accent?: string;
  /** Where chips stack */
  chipPos?: "tr" | "tl" | "br" | "bl" | "mr";
  /** stack: chips pile up (at most three a shot). swap: each chip replaces the last */
  chipMode?: "stack" | "swap";
  /** Keep chips and inserts clear of a TimelineRail at the bottom */
  railClear?: boolean;
  /** Renders an inserted template; it starts its own clock at the beat */
  renderInsert: (ins: BeatInsert, dur: number) => React.ReactNode;
  children: React.ReactNode;
};

/** Wraps a shot and stages its beats: camera re-frames, inserts, highlights and fact chips. */
export const BeatLayer: React.FC<BeatLayerProps> = ({
  items,
  times,
  accent = C.amber,
  chipPos = "tr",
  chipMode = "stack",
  railClear,
  renderInsert,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const dur = durationInFrames / fps;

  // camera: eased hand-over from one framing to the next
  let cam: Cam = { z: 1, tx: 0, ty: 0 };
  items.forEach((b, i) => {
    if (!b.focus && b.zoom === undefined) return;
    const next = camFor(b.focus, b.zoom ?? 1.3);
    const p = prog(t, times[i], 0.9);
    cam = {
      z: cam.z + (next.z - cam.z) * p,
      tx: cam.tx + (next.tx - cam.tx) * p,
      ty: cam.ty + (next.ty - cam.ty) * p,
    };
  });

  // inserts: the last one that has started decides the layout of the main shot
  const inserts = items.map((b, i) => ({ b, i })).filter((x) => x.b.insert);
  let side = 0; // 0 .. 1, how far the main shot has moved aside
  let sideDir = 1;
  let mainFade = 1;
  inserts.forEach(({ b, i }) => {
    const p = prog(t, times[i], 0.8);
    if (b.insert!.layout === "replace") mainFade = Math.min(mainFade, 1 - p);
    else {
      side = Math.max(side, p);
      sideDir = b.insert!.layout === "left" ? -1 : 1;
    }
  });
  const sideScale = 1 - 0.53 * side;
  const sideX = -sideDir * 490 * side;
  const sideY = railClear ? -60 * side : 0;

  const chips = items.map((b, i) => ({ b, i })).filter((x) => x.b.chip);
  const shownChips = chips.filter((x) => t >= times[x.i] - 0.05);
  const right = chipPos.includes("r");
  const top = chipPos.includes("t") || chipPos === "mr";

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {side > 0 || mainFade < 1 ? <Ground /> : null}
      {/* the camera frames the shot and anything inserted into it */}
      <AbsoluteFill
        style={{
          transformOrigin: "0 0",
          transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.z})`,
        }}
      >
        <AbsoluteFill
          style={{
            opacity: mainFade,
            transform: `translate(${sideX}px, ${sideY}px) scale(${sideScale})`,
            borderRadius: side > 0 ? 24 * side : 0,
            overflow: "hidden",
          }}
        >
          {children}
          {items.map((b, i) =>
            b.highlight ? (
              <Highlight
                key={i}
                r={b.highlight}
                p={prog(t, times[i], 0.7)}
                color={b.color ?? accent}
              />
            ) : null,
          )}
        </AbsoluteFill>
        {inserts.map(({ b, i }) => {
          const from = Math.round(times[i] * fps);
          const ins = b.insert!;
          const p = prog(t, times[i], 0.8);
          const replace = ins.layout === "replace";
          const sx = (ins.layout === "left" ? -1 : 1) * 490;
          return (
            <Sequence
              key={i}
              from={from}
              durationInFrames={Math.max(1, durationInFrames - from)}
              layout="none"
            >
              <AbsoluteFill
                style={
                  replace
                    ? { opacity: p, transform: `scale(${1.04 - 0.04 * p})` }
                    : {
                        opacity: p,
                        transform: `translate(${sx + (1 - p) * sx * 0.5}px, ${sideY}px) scale(0.47)`,
                        borderRadius: 24,
                        overflow: "hidden",
                        boxShadow: "0 30px 80px rgba(0,0,0,.6)",
                      }
                }
              >
                {renderInsert(ins, dur - times[i])}
              </AbsoluteFill>
            </Sequence>
          );
        })}
      </AbsoluteFill>
      {shownChips.length ? (
        <div
          style={{
            position: "absolute",
            [right ? "right" : "left"]: 90,
            opacity: 1 - side,
            [top ? "top" : "bottom"]: chipPos === "mr" ? 400 : top ? 90 : railClear ? 190 : 90,
            display: "flex",
            flexDirection: top ? "column" : "column-reverse",
            alignItems: right ? "flex-end" : "flex-start",
          }}
        >
          {/* keep it to three chips a shot; older ones shrink and dim as new ones land */}
          {shownChips.map(({ b, i }, k, arr) => {
            const later = arr
              .slice(k + 1)
              .reduce((a, x) => a + prog(t, times[x.i], 0.5), 0);
            // a chip leaves when a later insert replaces the picture it belongs to (or, in swap mode, when the next chip lands)
            const gone = Math.max(
              0,
              ...inserts
                .filter((x) => x.i > i && x.b.insert!.layout === "replace")
                .map((x) => prog(t, times[x.i], 0.6)),
              chipMode === "swap" ? Math.min(1, later * 1.5) : 0,
            );
            if (gone >= 1) return null;
            return (
              <div key={i} style={{ opacity: 1 - gone }}>
                <Chip
                  text={b.chip!}
                  sub={b.sub}
                  color={b.color ?? accent}
                  p={prog(t, times[i], 0.5)}
                  dim={chipMode === "swap" ? 0 : Math.min(1, later)}
                />
              </div>
            );
          })}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
