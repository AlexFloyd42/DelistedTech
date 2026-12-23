import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Eyebrow, Ground, usePop } from "../components/kit";
import { C, F } from "../theme";

/**
 * Like-for-like flat 2D drawings of specific BlackBerry hardware (build rule 8: no product photos).
 * Each model keeps its real proportions, colours and defining features (thumbwheel, SureType keys,
 * trackball, chrome frets, SurePress screen, slider), drawn in the house style with one soft shadow.
 * Reference photos were used for drawing only. No logos are drawn.
 */

export type DeviceModelId = "850" | "957" | "5810" | "pearl" | "bold9000" | "storm" | "playbook" | "z10" | "q10" | "priv";
export type ScreenKind = "home" | "email" | "noemail" | "bbm" | "logo" | "clock" | "off";

export type DeviceStep = {
  /** A callout card (at most seven words) with a leader line that draws to `target` */
  callout?: string;
  sub?: string;
  /** Feature to point at: screen, keyboard, trackball, thumbwheel, headset, battery, keys, edge, camera */
  target?: string;
  /** Which device of a pair this step is about (default 0) */
  device?: 0 | 1;
  /** Swap the screen to new content */
  screen?: ScreenKind;
  /** Storm: SurePress click (the whole screen presses down) */
  press?: boolean;
  /** Priv: the keyboard slides out */
  slide?: boolean;
  /** 5810: a headset cable draws on from the jack */
  headset?: boolean;
  /** 850: a single AA battery slides out */
  battery?: boolean;
  /** Pair: the other device steps back and dims */
  spotlight?: 0 | 1;
};

export type DeviceModelProps = {
  model: DeviceModelId;
  /** Starting screen (default per model) */
  screen?: ScreenKind;
  /** A second device beside the first, e.g. Z10 + Q10 */
  pair?: { model: DeviceModelId; screen?: ScreenKind };
  caption?: string;
  sub?: string;
  eyebrow?: string;
  accent?: string;
  /** Size multiplier (1 fills the left of the frame) */
  scale?: number;
  /** rise: up from below. slide: in from the left */
  enter?: "rise" | "slide";
  /** Degrees; default a slight -3 */
  tilt?: number;
  /** Seconds (scene-relative) the caption lands and the screen starts its own animation */
  at?: number;
  /** Priv starts with the keyboard out */
  open?: boolean;
  /** Staged reveals, one per entry of `beats` */
  steps?: DeviceStep[];
  beats?: number[];
  /** Keep the bottom clear for a TimelineRail */
  railClear?: boolean;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const io = Easing.inOut(Easing.cubic);
const ramp = (t: number, a: number, d: number) => interpolate(t, [a, a + d], [0, 1], { ...clamp, easing: io });

type St = { t: number; press: number; ripple: number; slide: number; headset: number; battery: number };
type Os = "pager" | "classic" | "playbook" | "bb10" | "android";
type Spec = {
  name: string;
  w: number;
  h: number;
  /** real height in mm of the drawn orientation (pairs are drawn to the same scale) */
  mm: number;
  scr: [number, number, number, number];
  os: Os;
  mono?: boolean;
  screen: ScreenKind;
  features: (s: St) => Record<string, [number, number]>;
  /** current vertical extent (the Priv grows as it opens) */
  bounds?: (s: St) => [number, number];
  draw: (s: St, screen: React.ReactNode) => React.ReactNode;
};

/* ---------- shared parts ---------- */

const KEY = "#1d2025";
const KEY_EDGE = "#474d56";
const LCD = "#a6ad8a";
const LCD_INK = "#2c3226";
const CHROME = "#bfc4cb";

const Txt: React.FC<{ x: number; y: number; s: number; c?: string; w?: number; f?: string; a?: "middle" | "start" | "end"; children: React.ReactNode }> = ({ x, y, s, c = C.paper, w = 600, f = F.body, a = "middle", children }) => (
  <text x={x} y={y} fontSize={s} fill={c} fontWeight={w} fontFamily={f} textAnchor={a} dominantBaseline="central">
    {children}
  </text>
);

/** A row of round or oval pager keys */
const PagerRow: React.FC<{ labels: string[]; cx: number; y: number; gap: number; rx: number; ry: number; fs: number }> = ({ labels, cx, y, gap, rx, ry, fs }) => (
  <g>
    {labels.map((l, i) => {
      const x = cx + (i - (labels.length - 1) / 2) * gap;
      const orange = l === "•";
      return (
        <g key={i}>
          <ellipse cx={x} cy={y + 2} rx={rx} ry={ry} fill="#0a0b0d" />
          <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={orange ? "#f0a020" : KEY} stroke={orange ? "#c47d0e" : KEY_EDGE} strokeWidth={2} />
          {orange ? null : (
            <Txt x={x} y={y} s={l.length > 1 ? fs * 0.6 : fs} w={700}>
              {l}
            </Txt>
          )}
        </g>
      );
    })}
  </g>
);

/** A thumbwheel on the right side, with ridges, and the escape key below it */
const Thumbwheel: React.FC<{ x: number; y: number; h: number; escY: number }> = ({ x, y, h, escY }) => (
  <g>
    <rect x={x} y={y} width={24} height={h} rx={10} fill="#2b2f35" stroke="#0b0d10" strokeWidth={2} />
    {[...Array(Math.floor(h / 9) - 1)].map((_, i) => (
      <rect key={i} x={x + 6} y={y + 7 + i * 9} width={14} height={3} rx={1.5} fill="#454b54" />
    ))}
    <rect x={x - 2} y={escY} width={20} height={42} rx={9} fill="#2b2f35" stroke="#0b0d10" strokeWidth={2} />
  </g>
);

/** Phone-row key: call (green), menu, back, end (red) */
const NavKey: React.FC<{ x: number; y: number; w: number; h: number; kind: "call" | "menu" | "back" | "end"; fill?: string }> = ({ x, y, w, h, kind, fill = "#1b1e23" }) => {
  const cx = x + w / 2;
  const cy = y + h / 2;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={Math.min(12, h / 2.4)} fill={fill} stroke="#3a3f47" strokeWidth={2} />
      {kind === "call" ? <path d={`M${cx - 12},${cy + 2} Q${cx},${cy - 10} ${cx + 12},${cy + 2}`} stroke="#3fae5a" strokeWidth={5} fill="none" strokeLinecap="round" /> : null}
      {kind === "end" ? <path d={`M${cx - 12},${cy - 2} Q${cx},${cy + 10} ${cx + 12},${cy - 2}`} stroke="#d8402f" strokeWidth={5} fill="none" strokeLinecap="round" /> : null}
      {kind === "menu"
        ? [0, 1, 2].map((r) => [0, 1].map((c) => <circle key={`${r}${c}`} cx={cx - 5 + c * 10 + (r === 1 ? -3 : 0)} cy={cy - 8 + r * 8} r={2.6} fill={C.paper} opacity={0.85} />))
        : null}
      {kind === "back" ? <path d={`M${cx + 9},${cy + 6} Q${cx + 9},${cy - 6} ${cx - 3},${cy - 6} L${cx - 9},${cy - 6} M${cx - 4},${cy - 11} L${cx - 9},${cy - 6} L${cx - 4},${cy - 1}`} stroke={C.paper} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.85} /> : null}
    </g>
  );
};

/** Trackball with its ring; pearl = the Pearl's white ball */
const Trackball: React.FC<{ cx: number; cy: number; r: number; pearl?: boolean }> = ({ cx, cy, r, pearl }) => (
  <g>
    <circle cx={cx} cy={cy} r={r + 6} fill={pearl ? "#d9dce0" : "#5f656e"} stroke="#0b0d10" strokeWidth={2} />
    <circle cx={cx} cy={cy} r={r} fill={pearl ? "#f6f4ee" : "#e6e5e0"} />
    <circle cx={cx - r * 0.35} cy={cy - r * 0.35} r={r * 0.32} fill="#ffffff" opacity={0.9} />
  </g>
);

/** QWERTY rows for the Bold / Q10 / Priv style keyboards; `curve` bends the rows into a smile */
const Qwerty: React.FC<{ x: number; y: number; w: number; rowH: number; rows: string[][]; curve?: number; frets?: boolean; keyFill?: string; fs?: number; numKeys?: boolean }> = ({ x, y, w, rowH, rows, curve = 0, frets, keyFill = KEY, fs = 15, numKeys }) => {
  const cx = x + w / 2;
  const bend = (px: number) => curve * (1 - Math.pow((px - cx) / (w / 2), 2));
  const NUM: Record<string, string> = { W: "1", E: "2", R: "3", S: "4", D: "5", F: "6", Z: "7", X: "8", C: "9" };
  return (
    <g>
      {rows.map((row, r) => {
        const units = row.map((l) => (l === "SPACE" ? 3 : 1));
        const total = units.reduce((a, b) => a + b, 0);
        const unit = w / total;
        let acc = 0;
        return (
          <g key={r}>
            {frets ? <path d={`M${x - 4},${y + r * rowH - 3} Q${cx},${y + r * rowH - 3 + 2 * curve} ${x + w + 4},${y + r * rowH - 3}`} stroke={CHROME} strokeWidth={5} fill="none" /> : null}
            {row.map((l, k) => {
              const kw = units[k] * unit;
              const kx = x + acc;
              acc += kw;
              const mid = kx + kw / 2;
              const ky = y + r * rowH + 3 + bend(mid);
              const num = numKeys ? NUM[l] : undefined;
              return (
                <g key={k}>
                  <rect x={kx + 1.5} y={ky} width={kw - 3} height={rowH - 9} rx={6} fill={keyFill} stroke="#050607" strokeWidth={1.5} />
                  <rect x={kx + 5} y={ky + 3} width={kw - 10} height={4} rx={2} fill="#ffffff" opacity={0.08} />
                  <Txt x={mid + (num ? 4 : 0)} y={ky + (rowH - 9) / 2 + 2} s={l === "SPACE" ? fs * 0.7 : fs} w={600}>
                    {l === "SPACE" ? "space" : l}
                  </Txt>
                  {num ? (
                    <Txt x={mid - 7} y={ky + (rowH - 9) / 2 - 4} s={fs * 0.72} c="#e0533c" w={700}>
                      {num}
                    </Txt>
                  ) : null}
                </g>
              );
            })}
          </g>
        );
      })}
      {frets ? <path d={`M${x - 4},${y + rows.length * rowH - 3} Q${cx},${y + rows.length * rowH - 3 + 2 * curve} ${x + w + 4},${y + rows.length * rowH - 3}`} stroke={CHROME} strokeWidth={5} fill="none" /> : null}
    </g>
  );
};

const ROWS_FULL = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L", "⌫"],
  ["alt", "Z", "X", "C", "V", "B", "N", "M", "$", "↵"],
  ["⇧", "0", "SPACE", "sym", "⇧"],
];

/** Glass on a screen: a faint diagonal reflection */
const Glass: React.FC<{ w: number; h: number }> = ({ w, h }) => <path d={`M0,0 L${w * 0.55},0 L${w * 0.2},${h} L0,${h} Z`} fill="#ffffff" opacity={0.045} />;

/* ---------- screens ---------- */

const ICONS = [C.amber, C.verdigris, "#5b8bd6", C.brick, "#9b7bd0", C.paper, "#e0c35a", "#4fb3c8"];

const Status: React.FC<{ w: number; h: number; ink: string; time?: string; dark?: boolean }> = ({ w, h, ink, time = "10:03" }) => (
  <g>
    <Txt x={h * 0.4} y={h / 2} s={h * 0.62} c={ink} w={600} f={F.mono} a="start">
      {time}
    </Txt>
    {[0, 1, 2, 3, 4].map((i) => (
      <rect key={i} x={w - h * 0.4 - (4 - i) * h * 0.22 - h * 0.14} y={h * 0.8 - (i + 1) * h * 0.12} width={h * 0.14} height={(i + 1) * h * 0.12} fill={ink} />
    ))}
  </g>
);

const IconGrid: React.FC<{ x: number; y: number; w: number; h: number; cols: number; rows: number; round?: boolean; t: number }> = ({ x, y, w, h, cols, rows, round, t }) => {
  const cw = w / cols;
  const rh = h / rows;
  const s = Math.min(cw, rh) * 0.66;
  return (
    <g>
      {[...Array(cols * rows)].map((_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const p = ramp(t, 0.05 * i, 0.4);
        const cx = x + c * cw + cw / 2;
        const cy = y + r * rh + rh / 2;
        return (
          <g key={i} opacity={p} transform={`translate(${cx}, ${cy + (1 - p) * 10}) scale(${0.85 + 0.15 * p})`}>
            {round ? <circle r={s / 2} fill={ICONS[(i * 3) % ICONS.length]} /> : <rect x={-s / 2} y={-s / 2} width={s} height={s} rx={s * 0.24} fill={ICONS[(i * 3) % ICONS.length]} />}
            <rect x={-s * 0.22} y={-s * 0.08} width={s * 0.44} height={s * 0.16} rx={s * 0.08} fill="#ffffff" opacity={0.55} />
          </g>
        );
      })}
    </g>
  );
};

const Envelope: React.FC<{ x: number; y: number; s: number; c: string; fill?: string }> = ({ x, y, s, c, fill = "none" }) => (
  <g>
    <rect x={x} y={y} width={s} height={s * 0.7} rx={s * 0.08} fill={fill} stroke={c} strokeWidth={Math.max(2, s * 0.1)} />
    <path d={`M${x + s * 0.05},${y + s * 0.08} L${x + s / 2},${y + s * 0.42} L${x + s * 0.95},${y + s * 0.08}`} fill="none" stroke={fill === "none" ? c : C.ink} strokeWidth={Math.max(2, s * 0.08)} />
  </g>
);

const ScreenView: React.FC<{ kind: ScreenKind; w: number; h: number; os: Os; mono?: boolean; t: number; accent: string }> = ({ kind, w, h, os, mono, t, accent }) => {
  const ink = mono ? LCD_INK : C.paper;
  const bgId = `bg-${os}-${kind}-${Math.round(w)}`;
  const u = Math.min(w, h);
  const bar = Math.max(14, h * 0.09);
  const BG: Record<Os, [string, string]> = {
    pager: [LCD, LCD],
    classic: ["#1c3c6e", "#6b9fd0"],
    playbook: ["#3a1a12", "#b4532c"],
    bb10: ["#1a1438", "#4f3184"],
    android: ["#0d3240", "#2b7f8a"],
  };
  const bg = (
    <>
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={BG[os][0]} />
          <stop offset="1" stopColor={BG[os][1]} />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill={mono ? LCD : kind === "email" || kind === "bbm" ? "#eef0f2" : kind === "off" || kind === "logo" || kind === "noemail" ? "#07090c" : `url(#${bgId})`} />
    </>
  );
  let body: React.ReactNode = null;
  if (kind === "off") body = null;
  else if (kind === "noemail") {
    const p = ramp(t, 0.25, 0.5);
    const s = u * 0.32;
    body = (
      <g>
        <Envelope x={w / 2 - s / 2} y={h * 0.42 - s * 0.35} s={s} c={C.fog} />
        <path d={`M${w / 2 - s * 0.6},${h * 0.42 + s * 0.45} L${w / 2 + s * 0.6},${h * 0.42 - s * 0.45}`} stroke={C.brick} strokeWidth={u * 0.03} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        <Txt x={w / 2} y={h * 0.74} s={u * 0.07} c={C.paper} w={700} f={F.head}>
          No email app
        </Txt>
      </g>
    );
  }
  else if (kind === "logo") {
    const p = ramp(t, 0.2, 1.6);
    body = (
      <g>
        <Txt x={w / 2} y={h * 0.46} s={u * 0.15} c={mono ? LCD_INK : C.paper} w={800} f={F.head}>
          BlackBerry
        </Txt>
        <rect x={w * 0.3} y={h * 0.62} width={w * 0.4} height={u * 0.025} rx={u * 0.012} fill={mono ? "#7f8668" : "#2a313b"} />
        <rect x={w * 0.3} y={h * 0.62} width={w * 0.4 * p} height={u * 0.025} rx={u * 0.012} fill={mono ? LCD_INK : accent} />
      </g>
    );
  } else if (kind === "clock") {
    body = (
      <g>
        <Txt x={w * 0.06} y={h * 0.2} s={h * 0.2} c={ink} w={700} f={F.mono} a="start">
          4:15 AM
        </Txt>
        <Txt x={w * 0.06} y={h * 0.44} s={h * 0.12} c={ink} w={600} f={F.mono} a="start">
          MON, JAN 4
        </Txt>
        {[...Array(7)].map((_, i) => {
          const p = ramp(t, 0.2 + i * 0.12, 0.3);
          return <rect key={i} x={w * 0.06 + i * w * 0.13} y={h * 0.62} width={w * 0.09} height={h * 0.2} rx={2} fill="none" stroke={ink} strokeWidth={3} opacity={p} />;
        })}
      </g>
    );
  } else if (kind === "home") {
    if (os === "pager") {
      body = (
        <g>
          <Txt x={w * 0.05} y={h * 0.15} s={h * 0.13} c={ink} w={700} f={F.mono} a="start">
            10:03 AM
          </Txt>
          <IconGrid x={0} y={h * 0.3} w={w} h={h * 0.68} cols={w > h * 1.6 ? 7 : 4} rows={w > h * 1.6 ? 2 : 3} t={t} />
        </g>
      );
    } else if (os === "playbook") {
      body = (
        <g>
          <rect width={w} height={bar * 1.2} fill="#000" opacity={0.45} />
          <Txt x={w / 2} y={bar * 0.6} s={bar * 0.7} c={C.paper} f={F.mono}>
            10:03
          </Txt>
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={w * 0.14 + i * w * 0.15} y={bar * 1.5} width={w * 0.12} height={bar * 0.75} rx={bar * 0.2} fill={i === 0 ? "#2f8fd8" : "#ffffff"} opacity={i === 0 ? 0.95 : 0.12} />
          ))}
          <IconGrid x={w * 0.06} y={bar * 2.6} w={w * 0.88} h={h - bar * 3} cols={6} rows={3} t={t} />
        </g>
      );
    } else if (os === "bb10") {
      body = (
        <g>
          <Status w={w} h={bar} ink={C.paper} />
          <IconGrid x={w * 0.04} y={bar * 1.4} w={w * 0.92} h={h - bar * 3.2} cols={4} rows={w > h * 0.8 ? 3 : 5} t={t} />
          <rect y={h - bar * 1.5} width={w} height={bar * 1.5} fill="#000" opacity={0.35} />
          <path d={`M${w * 0.15 - 8},${h - bar * 0.7} Q${w * 0.15},${h - bar * 1.1} ${w * 0.15 + 8},${h - bar * 0.7}`} stroke={C.paper} strokeWidth={3} fill="none" />
          <circle cx={w / 2 - 2} cy={h - bar * 0.78} r={bar * 0.25} stroke={C.paper} strokeWidth={3} fill="none" />
          <rect x={w * 0.85 - 9} y={h - bar * 1.0} width={18} height={13} rx={3} stroke={C.paper} strokeWidth={3} fill="none" />
        </g>
      );
    } else if (os === "android") {
      body = (
        <g>
          <Status w={w} h={bar} ink={C.paper} time="7:06" />
          <Txt x={w / 2} y={h * 0.2} s={u * 0.22} c={C.paper} w={300} f={F.body}>
            7:06
          </Txt>
          <IconGrid x={w * 0.06} y={h * 0.36} w={w * 0.88} h={h * 0.34} cols={4} rows={3} round t={t} />
          <IconGrid x={w * 0.06} y={h * 0.74} w={w * 0.88} h={h * 0.1} cols={5} rows={1} round t={t - 0.3} />
          <rect y={h - bar * 1.3} width={w} height={bar * 1.3} fill="#000" />
          <path d={`M${w * 0.25 + 7},${h - bar * 1.0} L${w * 0.25 - 7},${h - bar * 0.65} L${w * 0.25 + 7},${h - bar * 0.3} Z`} stroke={C.paper} strokeWidth={2.5} fill="none" />
          <circle cx={w / 2} cy={h - bar * 0.65} r={bar * 0.3} stroke={C.paper} strokeWidth={2.5} fill="none" />
          <rect x={w * 0.75 - 7} y={h - bar * 0.95} width={14} height={14} stroke={C.paper} strokeWidth={2.5} fill="none" />
        </g>
      );
    } else {
      // classic BlackBerry OS: clock top left, a ribbon of icons along the bottom
      const landscape = w > h * 1.2;
      body = (
        <g>
          <Status w={w} h={bar} ink={C.paper} time="" />
          <Txt x={w * 0.06} y={h * 0.24} s={u * 0.14} c={C.paper} w={700} f={F.mono} a="start">
            10:03
          </Txt>
          <path d={`M0,${h * 0.62} Q${w * 0.5},${h * 0.48} ${w},${h * 0.6} L${w},${h} L0,${h} Z`} fill="#3f8a4a" opacity={0.85} />
          <IconGrid x={w * 0.03} y={landscape ? h * 0.56 : h * 0.46} w={w * 0.94} h={landscape ? h * 0.42 : h * 0.52} cols={landscape ? 6 : 4} rows={landscape ? 2 : 3} t={t} />
        </g>
      );
    }
  } else if (kind === "email") {
    const head = Math.max(18, h * 0.12);
    const rowH = (h - head) / 5;
    const n = 6;
    const arrived = (i: number) => (i < 2 ? 1 : ramp(t, 0.4 + (i - 2) * 1.0, 0.45));
    let y = head;
    const rows: React.ReactNode[] = [];
    for (let i = n - 1; i >= 0; i--) {
      const p = arrived(i);
      if (p <= 0) continue;
      const fresh = i >= 2;
      rows.push(
        <g key={i} opacity={p} transform={`translate(${(1 - p) * w * 0.3}, ${y})`}>
          <rect width={w} height={rowH} fill={fresh && !mono ? "#fbecd2" : "transparent"} />
          <Envelope x={w * 0.05} y={rowH * 0.3} s={rowH * 0.42} c={mono ? LCD_INK : fresh ? accent : C.fog} fill={fresh ? (mono ? LCD_INK : accent) : "none"} />
          <rect x={w * 0.2} y={rowH * 0.26} width={w * (0.42 + ((i * 37) % 20) / 100)} height={rowH * 0.16} rx={rowH * 0.08} fill={mono ? LCD_INK : "#2a313b"} opacity={fresh ? 0.95 : 0.6} />
          <rect x={w * 0.2} y={rowH * 0.56} width={w * (0.55 + ((i * 53) % 18) / 100)} height={rowH * 0.12} rx={rowH * 0.06} fill={mono ? LCD_INK : "#7c8590"} opacity={0.6} />
          <rect y={rowH - 2} width={w} height={2} fill={mono ? LCD_INK : "#cfd3d8"} opacity={0.5} />
        </g>,
      );
      y += rowH * p;
    }
    const unread = [...Array(n)].reduce((a, _, i) => a + (i >= 2 && arrived(i) > 0.5 ? 1 : 0), 0);
    body = (
      <g>
        <rect width={w} height={head} fill={mono ? LCD_INK : "#1a212b"} />
        <Txt x={w * 0.05} y={head / 2} s={head * 0.55} c={mono ? LCD : C.paper} w={700} f={F.head} a="start">
          Messages
        </Txt>
        {unread ? (
          <Txt x={w * 0.95} y={head / 2} s={head * 0.48} c={mono ? LCD : accent} w={600} f={F.mono} a="end">
            {`${unread} new`}
          </Txt>
        ) : null}
        {rows}
      </g>
    );
  } else if (kind === "bbm") {
    const head = Math.max(18, h * 0.12);
    const lines = [1, 1, 2, 1, 1, 2, 1, 1];
    const bh = (l: number) => (h * 0.09) * l + h * 0.05;
    const gap = h * 0.035;
    const ps = lines.map((_, i) => (i === 0 ? 1 : ramp(t, 0.3 + (i - 1) * 0.9, 0.4)));
    let total = 0;
    lines.forEach((l, i) => (total += (bh(l) + gap) * ps[i]));
    const scroll = Math.max(0, total - (h - head - gap * 2));
    let y = head + gap - scroll;
    body = (
      <g>
        {lines.map((l, i) => {
          const p = ps[i];
          if (p <= 0) return null;
          const mine = i % 2 === 0;
          const bw = w * (0.42 + ((i * 29) % 22) / 100);
          const top = y;
          y += (bh(l) + gap) * p;
          const x = mine ? w - bw - w * 0.05 : w * 0.05;
          return (
            <g key={i} opacity={p} transform={`translate(${x}, ${top + (1 - p) * 12})`}>
              <rect width={bw} height={bh(l)} rx={h * 0.04} fill={mine ? accent : "#2d3540"} />
              {[...Array(l)].map((_, k) => (
                <rect key={k} x={bw * 0.08} y={h * 0.035 + k * h * 0.09} width={bw * (k === l - 1 && l > 1 ? 0.5 : 0.8)} height={h * 0.04} rx={h * 0.02} fill={mine ? C.ink : C.paper} opacity={0.7} />
              ))}
            </g>
          );
        })}
        <rect width={w} height={head} fill="#1a212b" />
        <rect y={head - 3} width={w} height={3} fill={accent} />
        <Txt x={w * 0.05} y={head / 2} s={head * 0.55} c={C.paper} w={800} f={F.head} a="start">
          Jess
        </Txt>
        <Txt x={w * 0.95} y={head / 2} s={head * 0.45} c={C.fog} f={F.mono} a="end">
          BBM
        </Txt>
      </g>
    );
  }
  return (
    <g>
      {bg}
      {body}
      {mono ? <rect width={w} height={h} fill="none" stroke="#000" strokeOpacity={0.18} strokeWidth={8} /> : <Glass w={w} h={h} />}
    </g>
  );
};

/* ---------- the models ---------- */

const SPECS: Record<DeviceModelId, Spec> = {
  // 1999 two-way pager: wide, black, small LCD above a round-key QWERTY, thumbwheel on the right edge
  "850": {
    name: "BlackBerry 850",
    w: 560,
    h: 400,
    mm: 64,
    scr: [92, 72, 336, 124],
    os: "pager",
    mono: true,
    screen: "clock",
    features: () => ({ screen: [260, 134], keyboard: [260, 290], thumbwheel: [528, 120], battery: [494, 469], body: [260, 200] }),
    draw: (s, screen) => (
      <g>
        {/* the AA cell slides out from behind */}
        <g transform={`translate(${300 + 40 * s.battery}, ${250 + 200 * s.battery}) rotate(${-8 * s.battery} 95 27)`} opacity={s.battery > 0 ? 1 : 0}>
          <rect x={0} y={0} width={190} height={54} rx={12} fill={C.amber} stroke="#0b0d10" strokeWidth={3} />
          <rect x={120} y={0} width={70} height={54} rx={12} fill="#2a313b" />
          <rect x={190} y={16} width={12} height={22} rx={4} fill={CHROME} />
          <Txt x={62} y={27} s={26} c={C.ink} w={800} f={F.head}>
            AA
          </Txt>
        </g>
        <Thumbwheel x={510} y={78} h={86} escY={176} />
        <rect x={14} y={18} width={504} height={366} rx={66} fill="#1b1e22" stroke="#3d434b" strokeWidth={4} />
        <rect x={28} y={32} width={476} height={338} rx={54} fill="none" stroke="#262a30" strokeWidth={3} />
        <rect x={226} y={30} width={80} height={20} rx={6} fill="#9ba1a9" />
        <rect x={232} y={35} width={68} height={10} rx={4} fill="#6f757d" />
        <rect x={78} y={58} width={364} height={152} rx={16} fill="#0c0e11" />
        {screen}
        <PagerRow labels={["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"]} cx={266} y={244} gap={38} rx={16} ry={15} fs={15} />
        <PagerRow labels={["A", "S", "D", "F", "G", "H", "J", "K", "L", "↵"]} cx={272} y={284} gap={38} rx={16} ry={15} fs={15} />
        <PagerRow labels={["•", "Z", "X", "C", "V", "B", "N", "M", "▲"]} cx={242} y={324} gap={38} rx={16} ry={15} fs={15} />
        <ellipse cx={270} cy={358} rx={46} ry={11} fill={KEY} stroke={KEY_EDGE} strokeWidth={2} />
        <Txt x={270} y={358} s={10} w={700}>
          SYMBOL
        </Txt>
      </g>
    ),
  },
  // 2000: taller pager, big olive LCD in a silver surround, oval keys, thumbwheel and escape on the right
  "957": {
    name: "BlackBerry 957",
    w: 430,
    h: 550,
    mm: 104,
    scr: [72, 72, 266, 230],
    os: "pager",
    mono: true,
    screen: "email",
    features: () => ({ screen: [205, 187], keyboard: [205, 400], thumbwheel: [404, 190] }),
    draw: (_s, screen) => (
      <g>
        <Thumbwheel x={392} y={150} h={76} escY={238} />
        <rect x={12} y={12} width={386} height={526} rx={52} fill="#34373c" stroke="#50555d" strokeWidth={4} />
        <rect x={24} y={24} width={362} height={502} rx={44} fill="none" stroke="#2a2d31" strokeWidth={3} />
        <rect x={165} y={20} width={80} height={22} rx={7} fill="#141619" />
        <rect x={52} y={52} width={306} height={270} rx={12} fill="#aeb1b5" />
        <rect x={68} y={68} width={274} height={238} rx={4} fill="#5d6048" />
        {screen}
        <PagerRow labels={["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"]} cx={205} y={352} gap={34} rx={15} ry={12} fs={14} />
        <PagerRow labels={["A", "S", "D", "F", "G", "H", "J", "K", "L", "←"]} cx={205} y={387} gap={34} rx={15} ry={12} fs={14} />
        <PagerRow labels={["•", "Z", "X", "C", "V", "B", "N", "M", "DEL", "↵"]} cx={205} y={422} gap={34} rx={15} ry={12} fs={14} />
        <ellipse cx={120} cy={455} rx={30} ry={11} fill={KEY} stroke={KEY_EDGE} strokeWidth={2} />
        <ellipse cx={205} cy={455} rx={62} ry={12} fill={KEY} stroke={KEY_EDGE} strokeWidth={2} />
        <ellipse cx={290} cy={455} rx={30} ry={11} fill={KEY} stroke={KEY_EDGE} strokeWidth={2} />
        <Txt x={120} y={455} s={10} c={C.amber} w={700}>
          NUM
        </Txt>
        <Txt x={205} y={455} s={11} w={700}>
          SPACE
        </Txt>
        <Txt x={290} y={455} s={10} c={C.amber} w={700}>
          CAP
        </Txt>
        <rect x={132} y={482} width={150} height={26} rx={10} fill="#1d1f23" />
        <path d="M338,506 L352,478 L366,506 Z" fill="#b8bcc2" />
      </g>
    ),
  },
  // 2002: the 957 shape in a darker charcoal body, first with voice: a headset jack on the top edge
  "5810": {
    name: "BlackBerry 5810",
    w: 430,
    h: 570,
    mm: 117,
    scr: [74, 80, 262, 246],
    os: "pager",
    mono: true,
    screen: "email",
    features: () => ({ screen: [205, 203], keyboard: [205, 425], thumbwheel: [404, 210], headset: [334, 14] }),
    draw: (s, screen) => {
      const cable = "M334,14 C334,-60 470,-90 500,-10 C520,40 470,70 488,130";
      return (
        <g>
          <rect x={325} y={4} width={18} height={16} rx={4} fill="#4a4f57" />
          <Thumbwheel x={392} y={168} h={76} escY={256} />
          <rect x={12} y={14} width={386} height={544} rx={50} fill="#25282c" stroke="#43484f" strokeWidth={4} />
          <rect x={24} y={26} width={362} height={520} rx={42} fill="none" stroke="#1c1e22" strokeWidth={3} />
          <rect x={150} y={26} width={110} height={22} rx={6} fill="#15171a" />
          <rect x={54} y={58} width={302} height={288} rx={14} fill="#b9bdc1" />
          <rect x={70} y={76} width={270} height={254} rx={4} fill="#5d6048" />
          {screen}
          <PagerRow labels={["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"]} cx={205} y={378} gap={34} rx={15} ry={12} fs={14} />
          <PagerRow labels={["A", "S", "D", "F", "G", "H", "J", "K", "L", "←"]} cx={205} y={412} gap={34} rx={15} ry={12} fs={14} />
          <PagerRow labels={["•", "Z", "X", "C", "V", "B", "N", "M", "DEL", "↵"]} cx={205} y={446} gap={34} rx={15} ry={12} fs={14} />
          <ellipse cx={120} cy={478} rx={30} ry={11} fill={KEY} stroke={KEY_EDGE} strokeWidth={2} />
          <ellipse cx={205} cy={478} rx={62} ry={12} fill={KEY} stroke={KEY_EDGE} strokeWidth={2} />
          <ellipse cx={290} cy={478} rx={30} ry={11} fill={KEY} stroke={KEY_EDGE} strokeWidth={2} />
          <Txt x={205} y={478} s={11} w={700}>
            SPACE
          </Txt>
          <rect x={140} y={504} width={130} height={26} rx={10} fill="#141518" />
          <path d="M336,528 L350,500 L364,528 Z" fill="#b8bcc2" />
          {s.headset > 0 ? (
            <g>
              <path d={cable} stroke="#6a717b" strokeWidth={7} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - s.headset} />
              <g opacity={interpolate(s.headset, [0.7, 1], [0, 1], clamp)}>
                <ellipse cx={488} cy={146} rx={26} ry={30} fill="#1b1d21" stroke="#4a4f57" strokeWidth={3} />
                <ellipse cx={488} cy={146} rx={13} ry={15} fill="#33373d" />
                <rect x={430} y={-62} width={22} height={40} rx={10} fill="#1b1d21" stroke="#4a4f57" strokeWidth={3} transform="rotate(-35 441 -42)" />
              </g>
            </g>
          ) : null}
        </g>
      );
    },
  },
  // Pearl 8100 (2006): slim black candybar, colour screen, the pearl trackball, SureType keys (white centre block)
  pearl: {
    name: "BlackBerry Pearl",
    w: 250,
    h: 530,
    mm: 107,
    scr: [26, 56, 198, 204],
    os: "classic",
    screen: "home",
    features: () => ({ screen: [125, 158], trackball: [125, 290], keyboard: [125, 410] }),
    draw: (_s, screen) => {
      const pairs = [
        ["QW", "ER", "TY", "UI", "OP"],
        ["AS", "DF", "GH", "JK", "L"],
        ["ZX", "CV", "BN", "M", "⌫"],
        ["⇧", "*", "0", "#", "↵"],
      ];
      const nums = [["1", "2", "3"], ["4", "5", "6"], ["7", "8", "9"], ["", "", ""]];
      return (
        <g>
          <rect x={8} y={8} width={234} height={514} rx={48} fill="#8d939b" />
          <rect x={13} y={12} width={224} height={506} rx={44} fill="#141519" />
          <rect x={96} y={28} width={58} height={8} rx={4} fill="#050607" stroke="#3a3f47" strokeWidth={1.5} />
          <rect x={20} y={50} width={210} height={216} rx={8} fill="#050607" />
          {screen}
          <NavKey x={22} y={276} w={42} h={28} kind="call" />
          <NavKey x={68} y={276} w={32} h={28} kind="menu" />
          <NavKey x={150} y={276} w={32} h={28} kind="back" />
          <NavKey x={186} y={276} w={42} h={28} kind="end" />
          <Trackball cx={125} cy={290} r={13} pearl />
          {pairs.map((row, r) =>
            row.map((l, c) => {
              const white = c >= 1 && c <= 3;
              const x = 22 + c * 42;
              const y = 322 + r * 46 + (c === 0 || c === 4 ? 6 : 0);
              return (
                <g key={`${r}${c}`}>
                  <rect x={x} y={y} width={38} height={40} rx={10} fill={white ? "#efeee9" : "#24262b"} stroke="#050607" strokeWidth={2} />
                  <Txt x={x + 19} y={y + (white && nums[r][c - 1] ? 13 : 20)} s={11} c={white ? C.ink : C.paper} w={700}>
                    {l}
                  </Txt>
                  {white && nums[r][c - 1] ? (
                    <Txt x={x + 19} y={y + 29} s={13} c="#3a414c" w={700}>
                      {nums[r][c - 1]}
                    </Txt>
                  ) : null}
                </g>
              );
            }),
          )}
        </g>
      );
    },
  },
  // Bold 9000 (2008): wide body in a chrome bezel, big landscape screen, trackball row, wide QWERTY on chrome frets, leather back
  bold9000: {
    name: "BlackBerry Bold",
    w: 400,
    h: 650,
    mm: 114,
    scr: [36, 64, 300, 200],
    os: "classic",
    screen: "home",
    features: () => ({ screen: [186, 164], trackball: [186, 306], keyboard: [186, 470], edge: [10, 330], back: [382, 560], keys: [64, 306] }),
    draw: (_s, screen) => (
      <g>
        {/* leather-textured back, just showing past the chrome */}
        <rect x={22} y={20} width={364} height={620} rx={60} fill="#2b2622" />
        <rect x={34} y={32} width={340} height={596} rx={52} fill="none" stroke="#5a4b3f" strokeWidth={2} strokeDasharray="6 6" />
        <rect x={6} y={6} width={360} height={622} rx={60} fill={CHROME} stroke="#868c94" strokeWidth={3} />
        <rect x={17} y={17} width={338} height={600} rx={51} fill="#101215" />
        <rect x={146} y={32} width={80} height={12} rx={6} fill="#24282e" stroke="#8d939b" strokeWidth={2} />
        <rect x={30} y={58} width={312} height={212} rx={8} fill="#050607" />
        {screen}
        <rect x={28} y={280} width={316} height={54} rx={18} fill="#181b1f" />
        <NavKey x={34} y={286} w={58} h={40} kind="call" />
        <NavKey x={96} y={286} w={50} h={40} kind="menu" />
        <NavKey x={226} y={286} w={50} h={40} kind="back" />
        <NavKey x={280} y={286} w={58} h={40} kind="end" />
        <Trackball cx={186} cy={306} r={15} />
        <Qwerty x={30} y={348} w={312} rowH={62} rows={ROWS_FULL} curve={10} frets numKeys fs={15} />
      </g>
    ),
  },
  // Storm 9530 (2008): all-touch portrait screen that clicks down (SurePress), chrome trim, four keys below
  storm: {
    name: "BlackBerry Storm",
    w: 350,
    h: 640,
    mm: 112,
    scr: [26, 76, 298, 440],
    os: "classic",
    screen: "home",
    features: () => ({ screen: [175, 300], touchscreen: [175, 300], keys: [175, 560] }),
    draw: (s, screen) => (
      <g>
        <rect x={6} y={6} width={338} height={628} rx={52} fill="#b3b8bf" stroke="#7d838b" strokeWidth={3} />
        <rect x={13} y={13} width={324} height={614} rx={46} fill="#0f1114" />
        <rect x={120} y={34} width={110} height={16} rx={8} fill="#8f959d" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <rect key={i} x={128 + i * 11} y={38} width={5} height={8} rx={2} fill="#3a3f47" />
        ))}
        <rect x={18} y={68} width={314} height={456} rx={8} fill="#050607" />
        <g transform={`translate(0, ${s.press * 7})`}>
          {screen}
          <rect x={26} y={76} width={298} height={440} fill="#000" opacity={0.22 * s.press} />
          {s.ripple > 0 && s.ripple < 1 ? (
            <circle cx={175} cy={300} r={30 + 120 * s.ripple} fill="none" stroke={C.paper} strokeWidth={6} opacity={(1 - s.ripple) * 0.9} />
          ) : null}
          {s.ripple > 0 && s.ripple < 1 ? <circle cx={175} cy={300} r={26} fill={C.paper} opacity={0.5 * (1 - s.ripple)} /> : null}
        </g>
        <path d="M18,534 L332,534 L332,580 Q175,616 18,580 Z" fill="#14171b" />
        <NavKey x={26} y={538} w={70} h={44} kind="call" />
        <NavKey x={100} y={540} w={72} h={46} kind="menu" />
        <NavKey x={178} y={540} w={72} h={46} kind="back" />
        <NavKey x={254} y={538} w={70} h={44} kind="end" />
      </g>
    ),
  },
  // PlayBook (2011): 7-inch landscape tablet, black, thick bezel, front camera, no home button
  playbook: {
    name: "BlackBerry PlayBook",
    w: 800,
    h: 520,
    mm: 130,
    scr: [78, 70, 644, 380],
    os: "playbook",
    screen: "home",
    features: () => ({ screen: [400, 260], camera: [400, 38], bezel: [400, 486] }),
    draw: () => null,
  },
  // Z10 (2013): all-touch slab, rounded rectangle, BB10 home screen, grey band at the foot
  z10: {
    name: "BlackBerry Z10",
    w: 340,
    h: 670,
    mm: 130,
    scr: [22, 70, 296, 508],
    os: "bb10",
    screen: "home",
    features: () => ({ screen: [170, 324], touchscreen: [170, 324], camera: [232, 38] }),
    draw: (_s, screen) => (
      <g>
        <rect x={8} y={8} width={324} height={654} rx={36} fill="#4a4f57" />
        <rect x={13} y={12} width={314} height={646} rx={32} fill="#111316" />
        <rect x={130} y={34} width={80} height={8} rx={4} fill="#050607" stroke="#3a3f47" strokeWidth={1.5} />
        <circle cx={232} cy={38} r={6} fill="#1c2430" stroke="#3a3f47" strokeWidth={2} />
        {screen}
        <path d="M13,612 L327,612 L327,626 Q327,658 295,658 L45,658 Q13,658 13,626 Z" fill="#3b3f46" />
      </g>
    ),
  },
  // Q10 (2013): square screen above a four-row QWERTY with steel frets
  q10: {
    name: "BlackBerry Q10",
    w: 340,
    h: 620,
    mm: 120,
    scr: [28, 54, 284, 284],
    os: "bb10",
    screen: "home",
    features: () => ({ screen: [170, 196], keyboard: [170, 478] }),
    draw: (_s, screen) => (
      <g>
        <path d="M44,8 L296,8 Q332,8 332,44 L332,540 Q332,612 260,612 L80,612 Q8,612 8,540 L8,44 Q8,8 44,8 Z" fill="#4a4f57" />
        <path d="M46,13 L294,13 Q327,13 327,46 L327,538 Q327,607 258,607 L82,607 Q13,607 13,538 L13,46 Q13,13 46,13 Z" fill="#111316" />
        <rect x={130} y={26} width={80} height={8} rx={4} fill="#050607" stroke="#3a3f47" strokeWidth={1.5} />
        {screen}
        <Qwerty x={22} y={362} w={296} rowH={58} rows={ROWS_FULL} frets fs={14} />
      </g>
    ),
  },
  // Priv (2015): Android slider, screen curved over both long edges, QWERTY slides out from under it
  priv: {
    name: "BlackBerry Priv",
    w: 360,
    h: 880,
    mm: 147,
    scr: [16, 262, 328, 560],
    os: "android",
    screen: "home",
    bounds: (s) => [200 - 200 * s.slide, 880],
    features: (s) => ({ screen: [180, 540 - 200 * s.slide], edge: [342, 540 - 200 * s.slide], keyboard: [180, 790] }),
    draw: (s, screen) => (
      <g>
        <rect x={16} y={640} width={328} height={240} rx={34} fill="#1a1c20" stroke="#3d434b" strokeWidth={3} />
        <rect x={30} y={860} width={300} height={10} rx={5} fill="#2b2f35" />
        <Qwerty x={28} y={696} w={304} rowH={40} rows={ROWS_FULL} fs={12} />
        <g transform={`translate(0, ${-200 * s.slide})`}>
          <rect x={8} y={200} width={344} height={680} rx={40} fill="#3e434a" />
          <rect x={12} y={204} width={336} height={672} rx={37} fill="#121417" />
          {[...Array(14)].map((_, i) => (
            <circle key={i} cx={118 + i * 9.5} cy={234} r={2.6} fill="#3a3f47" />
          ))}
          {[...Array(14)].map((_, i) => (
            <circle key={i} cx={118 + i * 9.5} cy={848} r={2.6} fill="#3a3f47" />
          ))}
          {screen}
          {/* the curved edges catch the light */}
          <defs>
            <linearGradient id="priv-l" x1="0" x2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity={0.35} />
              <stop offset="1" stopColor="#ffffff" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="priv-r" x1="1" x2="0">
              <stop offset="0" stopColor="#ffffff" stopOpacity={0.35} />
              <stop offset="1" stopColor="#ffffff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <rect x={16} y={262} width={20} height={560} fill="url(#priv-l)" />
          <rect x={324} y={262} width={20} height={560} fill="url(#priv-r)" />
        </g>
      </g>
    ),
  },
};

// The PlayBook has no keys at all, so it is drawn here (its screen node needs the spec's own coordinates)
SPECS.playbook.draw = (_s, screen) => (
  <g>
    <rect x={540} y={3} width={50} height={10} rx={4} fill="#2b2f35" />
    <rect x={604} y={3} width={24} height={10} rx={4} fill="#2b2f35" />
    <rect x={8} y={8} width={784} height={504} rx={36} fill="#3a3f47" />
    <rect x={13} y={13} width={774} height={494} rx={32} fill="#0d0f12" />
    <rect x={24} y={24} width={752} height={472} rx={24} fill="none" stroke="#1d2126" strokeWidth={3} />
    <circle cx={400} cy={40} r={7} fill="#1c2430" stroke="#3a3f47" strokeWidth={2} />
    {screen}
  </g>
);

export const DEVICE_MODELS = Object.keys(SPECS) as DeviceModelId[];

/* ---------- one device ---------- */

type Placed = { spec: Spec; k: number; left: number; top: number; cx: number; cy: number; st: St; screens: { kind: ScreenKind; at: number }[] };

const rotate = (x: number, y: number, cx: number, cy: number, deg: number): [number, number] => {
  const a = (deg * Math.PI) / 180;
  const dx = x - cx;
  const dy = y - cy;
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
};

const Device: React.FC<{ d: Placed; t: number; accent: string; tilt: number; enterP: number; enter: "rise" | "slide"; dim: number }> = ({ d, t, accent, tilt, enterP, enter, dim }) => {
  const { spec, k, left, top, st, screens } = d;
  const [sx, sy, sw, sh] = spec.scr;
  let cur = 0;
  screens.forEach((s, i) => {
    if (t >= s.at) cur = i;
  });
  const p = cur > 0 ? ramp(t, screens[cur].at, 0.55) : 1;
  const view = (i: number, dx: number, o: number) => (
    <g key={i} transform={`translate(${dx}, 0)`} opacity={o}>
      <ScreenView kind={screens[i].kind} w={sw} h={sh} os={spec.os} mono={spec.mono} t={t - Math.max(0, screens[i].at)} accent={accent} />
    </g>
  );
  const screen = (
    <svg x={sx} y={sy} width={sw} height={sh} viewBox={`0 0 ${sw} ${sh}`} overflow="hidden">
      {cur > 0 && p < 1 ? view(cur - 1, -p * sw * 0.35, 1 - p) : null}
      {view(cur, (1 - p) * sw, 1)}
    </svg>
  );
  const W = spec.w * k;
  const H = spec.h * k;
  const [b0, b1] = spec.bounds ? spec.bounds(st) : [0, spec.h];
  const off = enter === "rise" ? `translateY(${(1 - enterP) * 170}px)` : `translateX(${(1 - enterP) * -260}px)`;
  return (
    <>
      <div style={{ position: "absolute", left: d.cx - W * 0.4, top: top + b1 * k - 10, width: W * 0.8, height: 40, borderRadius: "50%", background: "rgba(0,0,0,.55)", filter: "blur(18px)", opacity: enterP * (1 - 0.5 * dim) }} />
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${spec.w} ${spec.h}`}
        style={{
          position: "absolute",
          left,
          top,
          overflow: "visible",
          opacity: enterP * (1 - 0.55 * dim),
          transform: `${off} rotate(${tilt}deg) scale(${1 - 0.06 * dim})`,
          transformOrigin: `${d.cx - left}px ${(b0 + b1) / 2 * k}px`,
          filter: "drop-shadow(0 30px 40px rgba(0,0,0,.55))",
        }}
      >
        {spec.draw(st, screen)}
      </svg>
    </>
  );
};

/* ---------- the shot ---------- */

/** A like-for-like 2D model of a specific BlackBerry, with live screen content and staged callouts. */
export const DeviceModel: React.FC<DeviceModelProps> = ({ model, screen, pair, caption, sub, eyebrow, accent = C.amber, scale = 1, enter = "rise", tilt, at = 0.6, open, steps = [], beats = [], railClear }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const push = interpolate(frame, [0, durationInFrames], [1, 1.03]);
  const enterP = interpolate(t, [0, 0.9], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const pairEnter = interpolate(t, [0.25, 1.15], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const cap = usePop(Math.min(at, 1.2));
  const sp = steps.map((x, i) => ({ x, at: beats[i] ?? 9999 }));

  const models = pair ? [model, pair.model] : [model];
  const starts = pair ? [screen, pair.screen] : [screen];
  const cy0 = railClear ? 460 : 540;
  const maxH = (railClear ? 700 : 820) * scale;
  // pairs share one mm scale so relative sizes are true
  let mmScale = Infinity;
  if (pair) models.forEach((m) => (mmScale = Math.min(mmScale, maxH / SPECS[m].mm, (400 * scale) / ((SPECS[m].w / SPECS[m].h) * SPECS[m].mm))));
  const placed: Placed[] = models.map((m, i) => {
    const spec = SPECS[m];
    const mine = sp.filter((s) => (s.x.device ?? 0) === i);
    const bump = (a: number) => interpolate(t, [a, a + 0.14, a + 0.5], [0, 1, 0], clamp);
    const presses = mine.filter((s) => s.x.press);
    const lastPress = presses.filter((s) => t >= s.at).pop();
    const st: St = {
      t,
      press: Math.max(0, ...presses.map((s) => bump(s.at))),
      ripple: lastPress ? interpolate(t, [lastPress.at + 0.1, lastPress.at + 0.9], [0, 1], clamp) : 0,
      slide: Math.max(open ? 1 : 0, ...mine.filter((s) => s.x.slide).map((s) => ramp(t, s.at, 0.9))),
      headset: Math.max(0, ...mine.filter((s) => s.x.headset).map((s) => ramp(t, s.at, 1.1))),
      battery: Math.max(0, ...mine.filter((s) => s.x.battery).map((s) => ramp(t, s.at, 0.9))),
    };
    const screens = [{ kind: starts[i] ?? spec.screen, at: -1 }, ...mine.filter((s) => s.x.screen).map((s) => ({ kind: s.x.screen!, at: s.at }))];
    const k = pair ? (mmScale * spec.mm) / spec.h : Math.min((820 * scale) / spec.w, maxH / spec.h);
    const cx = pair ? 560 + (i === 0 ? -1 : 1) * 215 : 560;
    const [b0, b1] = spec.bounds ? spec.bounds(st) : [0, spec.h];
    return { spec, k, cx, cy: cy0, left: cx - (spec.w * k) / 2, top: cy0 - ((b0 + b1) / 2) * k, st, screens };
  });
  const tilts = pair ? [tilt ?? -4, tilt !== undefined ? -tilt : 4] : [tilt ?? -3];
  const dims = placed.map((_, i) => sp.reduce((w, s) => (s.x.spotlight !== undefined ? w + ((s.x.spotlight === i ? 0 : 1) - w) * ramp(t, s.at, 0.6) : w), 0));

  // callouts: cards in the right column, each with a leader line to its feature
  const callouts = sp.filter((s) => s.x.callout);
  const colTop = callouts.length ? (railClear ? 150 : 170) : 0;
  const cardY = (n: number) => (railClear ? 470 : 520) + n * (railClear ? 126 : 140);
  const pointOf = (dev: number, target?: string): [number, number] | null => {
    const d = placed[dev] ?? placed[0];
    const f = d.spec.features(d.st)[target ?? "screen"];
    if (!f) return null;
    const x = d.left + f[0] * d.k;
    const y = d.top + f[1] * d.k;
    const cyR = d.top + ((d.spec.bounds ? d.spec.bounds(d.st)[0] + d.spec.bounds(d.st)[1] : d.spec.h) / 2) * d.k;
    return rotate(x, y, d.cx, cyR, tilts[dev] ?? 0);
  };

  return (
    <Ground>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "40% 50%" }}>
        {placed.map((d, i) => (
          <Device key={i} d={d} t={t} accent={accent} tilt={tilts[i]} enterP={i === 0 ? enterP : pairEnter} enter={pair && i === 1 ? "rise" : enter} dim={dims[i]} />
        ))}
        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {callouts.map((c, n) => {
            const pt = pointOf(c.x.device ?? 0, c.x.target);
            if (!pt) return null;
            const later = callouts.slice(n + 1).reduce((a, x) => a + ramp(t, x.at, 0.5), 0);
            const fade = 1 - 0.55 * Math.min(1, later);
            const draw = ramp(t, c.at + 0.25, 0.6);
            const y = cardY(n) + 46;
            const sx = 1050;
            const ex = Math.min(sx - 40, Math.max(pt[0] + 90, 960));
            const len = sx - ex + Math.hypot(ex - pt[0], y - pt[1]);
            const dot = ramp(t, c.at + 0.7, 0.35);
            return (
              <g key={n} opacity={fade}>
                <path d={`M${sx},${y} L${ex},${y} L${pt[0]},${pt[1]}`} fill="none" stroke={accent} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
                <circle cx={pt[0]} cy={pt[1]} r={30 * dot} fill="none" stroke={accent} strokeWidth={5} opacity={dot} />
                <circle cx={pt[0]} cy={pt[1]} r={11 * dot} fill={accent} />
              </g>
            );
          })}
        </svg>
        <div style={{ position: "absolute", left: 1080, top: callouts.length ? colTop : railClear ? 470 : 540, transform: callouts.length ? undefined : "translateY(-50%)", width: 760 }}>
          {eyebrow ? <Eyebrow color={accent} style={{ opacity: enterP, marginBottom: 22 }}>{eyebrow}</Eyebrow> : null}
          {caption ? (
            <div style={{ opacity: cap, transform: `translateY(${(1 - cap) * 24}px)` }}>
              <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 68, lineHeight: 1.05, color: C.paper }}>{caption}</div>
              {sub ? <div style={{ fontFamily: F.body, fontSize: 34, color: C.fog, marginTop: 14 }}>{sub}</div> : null}
            </div>
          ) : null}
        </div>
        {callouts.map((c, n) => {
          const p = ramp(t, c.at, 0.5);
          const later = callouts.slice(n + 1).reduce((a, x) => a + ramp(t, x.at, 0.5), 0);
          return (
            <div
              key={n}
              style={{
                position: "absolute",
                left: 1050,
                top: cardY(n),
                background: C.paper,
                borderRadius: 14,
                padding: c.x.sub ? "14px 32px 12px 36px" : "18px 32px 18px 36px",
                boxShadow: "0 24px 50px rgba(0,0,0,.5)",
                opacity: Math.min(1, p * 1.6) * (1 - 0.4 * Math.min(1, later)),
                transform: `translateX(${(1 - p) * 240}px)`,
                whiteSpace: "nowrap",
              }}
            >
              <div style={{ position: "absolute", left: 0, top: 12, bottom: 12, width: 10, borderRadius: 5, background: accent }} />
              <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 46, lineHeight: 1.08, color: C.ink }}>{c.x.callout}</div>
              {c.x.sub ? <div style={{ fontFamily: F.mono, fontSize: 24, color: "#4b515b", marginTop: 4 }}>{c.x.sub}</div> : null}
            </div>
          );
        })}
      </div>
    </Ground>
  );
};

/* ---------- a bare device drawing, for other templates ---------- */

export type DeviceArtProps = {
  model: DeviceModelId;
  /** Drawn height in px */
  height: number;
  screen?: ScreenKind;
  /** Seconds the screen content has been running (drives its own small animations) */
  t?: number;
  accent?: string;
  /** 0..1: the screen goes dark */
  dark?: number;
  /** Optional overlay drawn in the device's own coordinates, e.g. a badge on its screen */
  overlay?: React.ReactNode;
};

/** The like-for-like drawing of one model, no shadow or staging, sized by height. */
export const DeviceArt: React.FC<DeviceArtProps> = ({ model, height, screen, t = 0, accent = C.amber, dark = 0, overlay }) => {
  const spec = SPECS[model];
  const [sx, sy, sw, sh] = spec.scr;
  const st: St = { t, press: 0, ripple: 0, slide: 0, headset: 0, battery: 0 };
  const [b0, b1] = spec.bounds ? spec.bounds(st) : [0, spec.h];
  const scr = (
    <svg x={sx} y={sy} width={sw} height={sh} viewBox={`0 0 ${sw} ${sh}`} overflow="hidden">
      <ScreenView kind={screen ?? spec.screen} w={sw} h={sh} os={spec.os} mono={spec.mono} t={t} accent={accent} />
      {dark > 0 ? <rect width={sw} height={sh} fill="#050607" opacity={dark} /> : null}
    </svg>
  );
  return (
    <svg width={(spec.w * height) / (b1 - b0)} height={height} viewBox={`0 ${b0} ${spec.w} ${b1 - b0}`} style={{ overflow: "visible" }}>
      {spec.draw(st, scr)}
      {overlay}
    </svg>
  );
};

/** Width/height of a model's drawing */
export const deviceAspect = (model: DeviceModelId) => SPECS[model].w / SPECS[model].h;
