import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { evolvePath } from "@remotion/paths";
import { Ground, usePop, useProgress, Eyebrow } from "../components/kit";
import { C, F } from "../theme";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export type CalendarDateProps = {
  year: number;
  /** 1-12. Omit for a year flip. */
  month?: number;
  /** 1-31. Omit to show the month page without a circled day. */
  day?: number;
  /** Eyebrow above the caption, e.g. "The end of the line" */
  eyebrow?: string;
  /** Main line, max seven words */
  caption?: string;
  sub?: string;
  /** Seconds (scene-relative) when the date lands */
  at?: number;
  accent?: string;
  /** Optional element shown to the right of the caption (an illustration) */
  side?: React.ReactNode;
  /** Wrap in the ink ground (set false when nesting) */
  ground?: boolean;
  /** Visual beats: event cards that join the caption one per entry of `beats` (at most seven words each) */
  notes?: { text: string; sub?: string; color?: string }[];
  /** Seconds (scene-relative) each note lands */
  beats?: number[];
};

/** An event card under the caption; it opens its own space so the column re-centres smoothly */
const Note: React.FC<{ text: string; sub?: string; color: string; at: number }> = ({ text, sub, color, at }) => {
  const p = useProgress(at, 0.8, Easing.inOut(Easing.cubic));
  return (
    <div style={{ maxHeight: 190 * p, overflow: "visible", marginTop: 30 * p }}>
      <div style={{ opacity: p, transform: `translateX(${(1 - p) * 80}px)`, background: C.slate, borderLeft: `10px solid ${color}`, borderRadius: 14, padding: "20px 30px", boxShadow: "0 20px 44px rgba(0,0,0,.45)" }}>
        <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 48, lineHeight: 1.08, color: C.paper }}>{text}</div>
        {sub ? <div style={{ fontFamily: F.mono, fontSize: 26, color: C.fog, marginTop: 8 }}>{sub}</div> : null}
      </div>
    </div>
  );
};

/** Odometer-style digit that rolls to its value */
const RollDigit: React.FC<{ to: number; from: number; p: number; size: number; color: string }> = ({ to, from, p, size, color }) => {
  const steps = (to - from + 10) % 10 || 10;
  const pos = from + steps * p;
  const h = size * 1.15;
  return (
    <div style={{ height: h, overflow: "hidden", width: size * 0.62, position: "relative" }}>
      <div style={{ transform: `translateY(${-(pos % 10) * h}px)` }}>
        {[...Array(11)].map((_, i) => (
          <div key={i} style={{ height: h, lineHeight: `${h}px`, fontFamily: F.mono, fontWeight: 500, fontSize: size, color, textAlign: "center" }}>
            {i % 10}
          </div>
        ))}
      </div>
    </div>
  );
};

const YearFlip: React.FC<{ year: number; at: number; accent: string }> = ({ year, at, accent }) => {
  const p = useProgress(Math.max(0, at - 1.2), 1.2, Easing.out(Easing.cubic));
  const digits = String(year).split("").map(Number);
  const start = String(year - 23).split("").map(Number);
  return (
    <div style={{ background: C.paper, borderRadius: 18, padding: "34px 40px 26px", boxShadow: "0 40px 80px rgba(0,0,0,.55)", position: "relative" }}>
      <div style={{ position: "absolute", top: -22, left: 0, right: 0, display: "flex", justifyContent: "space-around" }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ width: 18, height: 44, borderRadius: 9, background: C.slate }} />
        ))}
      </div>
      <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: 6, color: C.ink, opacity: 0.6, textAlign: "center", marginBottom: 6 }}>YEAR</div>
      <div style={{ display: "flex", background: C.ink, borderRadius: 10, padding: "6px 14px" }}>
        {digits.map((d, i) => (
          <RollDigit key={i} to={d} from={start[i]} p={p} size={190} color={accent} />
        ))}
      </div>
    </div>
  );
};

const MonthPage: React.FC<{ year: number; month: number; day?: number; at: number; accent: string }> = ({ year, month, day, at, accent }) => {
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay(); // 0 = Sunday
  const offset = (first + 6) % 7; // Monday first
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cell = 74;
  const ring = useProgress(at, 0.7, Easing.inOut(Easing.cubic));
  const pop = usePop(at);
  const idx = day ? offset + day - 1 : -1;
  const cx = (idx % 7) * cell + cell / 2;
  const cy = Math.floor(idx / 7) * cell + cell / 2;
  const r = cell * 0.46;
  const circle = `M ${cx + r} ${cy} A ${r} ${r} 0 1 1 ${cx + r - 0.01} ${cy - 2}`;
  const ev = evolvePath(ring, circle);
  return (
    <div style={{ background: C.paper, borderRadius: 18, overflow: "hidden", boxShadow: "0 40px 80px rgba(0,0,0,.55)", width: cell * 7 + 60 }}>
      <div style={{ background: accent, padding: "18px 30px", display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 52, color: C.ink }}>{MONTHS[month - 1]}</div>
        <div style={{ fontFamily: F.mono, fontWeight: 500, fontSize: 40, color: C.ink }}>{year}</div>
      </div>
      <div style={{ padding: "18px 30px 26px" }}>
        <div style={{ display: "flex" }}>
          {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
            <div key={i} style={{ width: cell, textAlign: "center", fontFamily: F.mono, fontSize: 22, color: "#6b7079" }}>
              {d}
            </div>
          ))}
        </div>
        <div style={{ position: "relative", height: Math.ceil((offset + days) / 7) * cell }}>
          {[...Array(days)].map((_, i) => {
            const k = offset + i;
            const hit = i + 1 === day;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: (k % 7) * cell,
                  top: Math.floor(k / 7) * cell,
                  width: cell,
                  height: cell,
                  lineHeight: `${cell}px`,
                  textAlign: "center",
                  fontFamily: F.mono,
                  fontWeight: hit ? 500 : 400,
                  fontSize: hit ? 30 + 6 * pop : 28,
                  color: hit ? C.ink : "#4b515b",
                }}
              >
                {i + 1}
              </div>
            );
          })}
          {day ? (
            <svg width={cell * 7} height={cell * 6} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
              <path d={circle} fill="none" stroke={C.brick} strokeWidth={6} strokeLinecap="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
            </svg>
          ) : null}
        </div>
      </div>
    </div>
  );
};

/** A date as a calendar: year flip (year only) or a month page with the day circled. */
export const CalendarDate: React.FC<CalendarDateProps> = ({ year, month, day, eyebrow, caption, sub, at = 0.8, accent = C.amber, side, ground = true, notes = [], beats = [] }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const push = interpolate(frame, [0, durationInFrames], [1, 1.05]);
  const enter = useProgress(0, 0.7);
  const cap = usePop(at + 0.2);
  const body = (
    <div style={{ position: "absolute", inset: 0, transform: `scale(${push})` }}>
      <div style={{ position: "absolute", left: 170, top: 540, transform: `translateY(calc(-50% + ${(1 - enter) * 60}px)) rotate(-2deg)`, opacity: enter }}>
        {month ? <MonthPage year={year} month={month} day={day} at={at} accent={accent} /> : <YearFlip year={year} at={at} accent={accent} />}
      </div>
      <div style={{ position: "absolute", left: 960, top: 540, transform: "translateY(-50%)", width: 820 }}>
        {eyebrow ? <Eyebrow color={accent} style={{ opacity: enter, marginBottom: 24 }}>{eyebrow}</Eyebrow> : null}
        {caption ? (
          <div style={{ opacity: cap, transform: `translateY(${(1 - cap) * 24}px)` }}>
            <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 68, lineHeight: 1.05, color: C.paper }}>{caption}</div>
            {sub ? <div style={{ fontFamily: F.body, fontSize: 32, color: C.fog, marginTop: 16 }}>{sub}</div> : null}
          </div>
        ) : null}
        {side ? <div style={{ marginTop: 36, opacity: cap }}>{side}</div> : null}
        {notes.map((n, i) => (
          <Note key={i} text={n.text} sub={n.sub} color={n.color ?? accent} at={beats[i] ?? 9999} />
        ))}
      </div>
    </div>
  );
  void fps;
  return ground ? <Ground>{body}</Ground> : body;
};
