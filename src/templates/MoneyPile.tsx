import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Eyebrow, Ground } from "../components/kit";
import { Device, IconArt, Icon, type DeviceKind } from "../components/things";
import { buildTrack, fmtNum, itemEvents, rnd, valueAt } from "../components/valueTrack";
import { C, F } from "../theme";

export type MoneyStep = { value: number; label?: string; tone?: "gain" | "loss" };

export type MoneyPileProps = {
  /** Value the pile eases to, in the units of the label (e.g. 83 for "$83 billion") */
  value: number;
  /** Starting value (default 0). Above `value` the pile shrinks: bags tumble away. */
  from?: number;
  /** Value that fills the whole pile (default the largest value shown) */
  max?: number;
  /** Shown as "lo–value" once the count passes lo */
  rangeLow?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  /** "value" shows the pile's value; "change" shows how much has gone (a loss) or come in */
  display?: "value" | "change";
  /** Currency mark on the bags */
  mark?: string;
  /** Short label under the figure (at most seven words) */
  label?: string;
  eyebrow?: string;
  accent?: string;
  /** loss: figure in brick; gain: verdigris */
  tone?: "gain" | "loss";
  /** Bags carry a brick warning tag (money that is wrong, e.g. accounting errors) */
  flag?: boolean;
  /** Seconds the pile starts to change, and how long it takes */
  at?: number;
  dur?: number;
  /** The first change starts fast and settles (good for an opening shot) */
  fast?: boolean;
  /** A device that drops in beside the pile from the first frame */
  device?: DeviceKind;
  /** Seconds at which the device's screen goes dark */
  deviceDarkAt?: number;
  /** Bags fly in from a labelled source on the left (e.g. "Venture investors") */
  source?: string;
  /** A second pile on the right for comparison: its size as a share of `max` */
  compare?: { label: string; share: number; value?: string; color?: string };
  /** Seconds the main pile overtakes the comparison (a "passes" flash) */
  passAt?: number;
  /** Visual beats: further values the pile eases to, one per entry of `beats` */
  steps?: MoneyStep[];
  beats?: number[];
  railClear?: boolean;
};

const ROWS_SOLO = [8, 7, 6, 5, 4, 3, 2, 1];
const ROWS_PAIR = [6, 5, 4, 3, 2, 1];
const BAG_COLS = ["#3C9A8F", "#358c82", "#44a597"];

type Slot = { x: number; y: number; r: number };

const slotsFor = (rows: number[], S: number): Slot[] => {
  const out: Slot[] = [];
  rows.forEach((w, r) => {
    // centre-out within each row so the pile stays balanced while it fills
    const order = [...Array(w)].map((_, c) => c).sort((a, b) => Math.abs(a - (w - 1) / 2) - Math.abs(b - (w - 1) / 2));
    order.forEach((c) => {
      const i = out.length;
      out.push({ x: (c - (w - 1) / 2) * S * 0.92 + (rnd(i) - 0.5) * S * 0.12, y: -r * S * 0.74 - rnd(i, 2) * S * 0.06, r: (rnd(i, 3) - 0.5) * 16 });
    });
  });
  return out;
};

/** Bags of money piling up or tumbling away to show a value; optional device, source and comparison pile. */
export const MoneyPile: React.FC<MoneyPileProps> = ({
  value,
  from = 0,
  max,
  rangeLow,
  prefix = "$",
  suffix = "",
  decimals = 0,
  display = "value",
  mark = "$",
  label,
  eyebrow,
  accent,
  tone,
  flag,
  at = 0.2,
  dur = 2.2,
  fast,
  device,
  deviceDarkAt,
  source,
  compare,
  passAt,
  steps = [],
  beats = [],
  railClear,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const push = interpolate(frame, [0, durationInFrames], [1, 1.03]);
  const stepList = steps.map((s, i) => ({ ...s, at: beats[i] ?? 9999 }));
  const segs = buildTrack(from, { at, dur, value, out: fast }, stepList.map((s) => ({ at: s.at, value: s.value })));
  const top = max ?? Math.max(from, value, ...steps.map((s) => s.value));
  const v = valueAt(segs, t, from);
  const cur = [...stepList].reverse().find((s) => t >= s.at);
  const nowTone = cur?.tone ?? tone ?? (value < from ? "loss" : "gain");
  const figColor = accent ?? (nowTone === "loss" ? C.brick : C.verdigris);
  const nowLabel = cur?.label ?? label;

  const pair = !!compare;
  const S = pair ? 92 : source ? 92 : 100;
  const rows = pair ? ROWS_PAIR : ROWS_SOLO;
  const slots = slotsFor(rows, S);
  const N = slots.length;
  const count = (x: number) => (x <= 0.0001 ? 0 : Math.max(1, Math.min(N, Math.round((x / top) * N))));
  const { initial, ev } = itemEvents(segs, from, N, count);

  const baseY = railClear ? 800 : 880;
  const pileX = pair ? 640 : source ? 1000 : device ? 900 : 820;
  const srcX = 260;
  const srcY = 560;

  const bag = (i: number, s: Slot) => {
    const list = ev[i];
    const last = [...list].reverse().find((e) => e.at <= t);
    const present = last ? last.on : i < initial;
    let x = pileX + s.x;
    let y = baseY + s.y;
    let rot = s.r;
    let o = 1;
    let sc = 1;
    if (last && last.on) {
      const p = interpolate(t, [last.at, last.at + 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.3)) });
      if (source) {
        const q = interpolate(t, [last.at, last.at + 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
        const sx = srcX + 120;
        x = sx + (x - sx) * q;
        y = srcY + (y - srcY) * q - Math.sin(q * Math.PI) * 220;
        sc = 0.6 + 0.4 * q;
      } else {
        y = y - (1 - p) * 760;
        o = interpolate(t, [last.at, last.at + 0.12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      }
      rot = s.r * p;
    } else if (last && !last.on) {
      const p = interpolate(t, [last.at, last.at + 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
      const dir = s.x >= 0 ? 1 : -1;
      x += dir * (140 + rnd(i, 5) * 160) * p;
      y += 520 * p * p - Math.sin(p * Math.PI) * 60;
      rot = s.r + dir * 120 * p;
      o = 1 - p;
      if (p >= 1) return null;
    } else if (!present) return null;
    if (!present && !(last && !last.on)) return null;
    return (
      <g key={i} transform={`translate(${x - S / 2}, ${y - S}) rotate(${rot} ${S / 2} ${S}) scale(${(S / 100) * sc})`} opacity={o}>
        <ellipse cx={50} cy={96} rx={38} ry={6} fill="rgba(0,0,0,.35)" />
        <IconArt kind="bag" color={BAG_COLS[i % 3]} mark={mark} />
        {flag ? (
          <g>
            <circle cx={78} cy={34} r={15} fill={C.brick} stroke={C.ink} strokeWidth={3} />
            <text x={78} y={44} textAnchor="middle" fontFamily={F.head} fontWeight={900} fontSize={26} fill={C.paper}>
              !
            </text>
          </g>
        ) : null}
      </g>
    );
  };

  // the comparison pile builds quickly at the start
  const cmp = compare ? Math.round(compare.share * N) : 0;
  const cmpX = 1300;
  const cmpIn = (i: number) => interpolate(t, [0.1 + i * 0.03, 0.5 + i * 0.03], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

  const shown = display === "change" ? Math.abs(v - from) : v;
  const sign = display === "change" && v < from ? "−" : "";
  const fig = rangeLow !== undefined && shown > rangeLow + 0.05 ? `${prefix}${fmtNum(rangeLow, decimals)}–${fmtNum(shown, decimals)}${suffix}` : `${sign}${prefix}${fmtNum(shown, decimals)}${suffix}`;

  const devIn = interpolate(t, [-0.3, 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.1)) });
  const devDark = deviceDarkAt !== undefined ? interpolate(t, [deviceDarkAt, deviceDarkAt + 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const pass = passAt !== undefined ? interpolate(t, [passAt, passAt + 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }) : 0;
  const textIn = interpolate(t, [-0.2, 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <Ground>
      {eyebrow ? (
        <div style={{ position: "absolute", left: 120, top: 90 }}>
          <Eyebrow color={figColor}>{eyebrow}</Eyebrow>
        </div>
      ) : null}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "50% 80%" }}>
        {/* floor line */}
        <div style={{ position: "absolute", left: 120, right: 120, top: baseY + 2, height: 4, borderRadius: 2, background: C.slate }} />
        {source ? (
          <div style={{ position: "absolute", left: srcX - 150, top: srcY - 150, width: 300, display: "flex", flexDirection: "column", alignItems: "center", opacity: textIn }}>
            <div style={{ width: 240, height: 200, borderRadius: 22, background: C.slate, border: `4px solid ${C.fog}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 24px 50px rgba(0,0,0,.45)" }}>
              <Icon kind="building" size={150} color="#1f2630" />
            </div>
            <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 36, color: C.paper, marginTop: 18, textAlign: "center", lineHeight: 1.1 }}>{source}</div>
          </div>
        ) : null}
        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {compare
            ? slotsFor(rows, S)
                .slice(0, cmp)
                .map((s, i) => {
                  const p = cmpIn(i);
                  return (
                    <g key={`c${i}`} transform={`translate(${cmpX + s.x - S / 2}, ${baseY + s.y - S - (1 - p) * 300}) rotate(${s.r} ${S / 2} ${S}) scale(${S / 100})`} opacity={p * (1 - 0.35 * pass)}>
                      <ellipse cx={50} cy={96} rx={38} ry={6} fill="rgba(0,0,0,.35)" />
                      <IconArt kind="bag" color={compare.color ?? "#6b7480"} mark={mark} />
                    </g>
                  );
                })
            : null}
          {slots.map((s, i) => bag(i, s))}
        </svg>
        {device ? (
          <div style={{ position: "absolute", left: pileX - 600, top: baseY - 600, transform: `translateY(${(1 - devIn) * -900}px) rotate(${-6 * devIn}deg)`, transformOrigin: "50% 100%", filter: "drop-shadow(0 30px 40px rgba(0,0,0,.6))" }}>
            <Device kind={device} height={600} dark={devDark} t={t} />
          </div>
        ) : null}
        {pair ? (
          <>
            <div style={{ position: "absolute", left: pileX - 330, width: 660, top: baseY + 26, textAlign: "center", opacity: textIn }}>
              <div style={{ fontFamily: F.mono, fontWeight: 500, fontSize: Math.min(76, 640 / (0.6 * fig.length)), color: figColor, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{fig}</div>
              {nowLabel ? <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 42, color: C.paper, marginTop: 10 }}>{nowLabel}</div> : null}
            </div>
            <div style={{ position: "absolute", left: cmpX - 330, width: 660, top: baseY + 26, textAlign: "center", opacity: textIn * (1 - 0.4 * pass) }}>
              <div style={{ fontFamily: F.mono, fontWeight: 500, fontSize: 76, color: C.fog, lineHeight: 1 }}>{compare!.value ?? " "}</div>
              <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 42, color: C.paper, marginTop: 10 }}>{compare!.label}</div>
            </div>
            {pass > 0 ? (
              <div style={{ position: "absolute", left: pileX - 200, top: baseY - rows.length * S * 0.74 - 190, width: 400, textAlign: "center", opacity: pass, transform: `translateY(${(1 - pass) * 40}px)` }}>
                <div style={{ display: "inline-block", background: figColor, color: C.ink, fontFamily: F.head, fontWeight: 900, fontSize: 40, padding: "10px 26px", borderRadius: 12 }}>▲ Passes it</div>
              </div>
            ) : null}
          </>
        ) : (
          <div style={{ position: "absolute", left: 1300, top: railClear ? 420 : 470, width: 600, transform: "translateY(-50%)", opacity: textIn }}>
            <div style={{ fontFamily: F.mono, fontWeight: 500, fontSize: Math.min(118, 560 / (0.6 * fig.length)), color: figColor, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", lineHeight: 1 }}>{fig}</div>
            {nowLabel ? <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 52, lineHeight: 1.1, color: C.paper, marginTop: 20 }}>{nowLabel}</div> : null}
          </div>
        )}
      </div>
    </Ground>
  );
};
