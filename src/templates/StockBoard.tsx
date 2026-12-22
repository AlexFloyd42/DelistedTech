import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Eyebrow, Ground, usePop } from "../components/kit";
import { C, F } from "../theme";

export type BoardRow = { ticker: string; price?: string; change?: string; dir?: "up" | "down" | "flat" };

export type StockBoardProps = {
  /** Exchange name on the board, e.g. "Nasdaq" */
  exchange: string;
  /** The company's row, highlighted */
  highlight: BoardRow;
  /** Background rows (dimmed); defaults to invented filler */
  rows?: BoardRow[];
  /** Big headline value that counts up, e.g. 147.55 */
  value?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  /** Title beside the board (defaults to the exchange) */
  title?: string;
  sub?: string;
  eyebrow?: string;
  accent?: string;
  /** Seconds (scene-relative) the highlight lands and the count starts */
  at?: number;
};

const FILLER: BoardRow[] = [
  { ticker: "NRTH", price: "24.10", change: "+0.30", dir: "up" },
  { ticker: "VLMX", price: "8.62", change: "-0.14", dir: "down" },
  { ticker: "QLTR", price: "51.07", change: "+1.12", dir: "up" },
  { ticker: "BRVN", price: "17.45", change: "-0.08", dir: "down" },
  { ticker: "KSTL", price: "33.90", change: "+0.41", dir: "up" },
  { ticker: "OMDA", price: "12.26", change: "-0.55", dir: "down" },
];

const fmt = (v: number, d: number) => v.toLocaleString("en-GB", { minimumFractionDigits: d, maximumFractionDigits: d });
const arrow = (d?: string) => (d === "down" ? "▼" : d === "up" ? "▲" : "■");
const dirCol = (d?: string) => (d === "down" ? C.brick : d === "up" ? C.verdigris : C.fog);

/** An exchange trading board with the company's ticker highlighted and an optional headline value counting up. */
export const StockBoard: React.FC<StockBoardProps> = ({ exchange, highlight, rows = FILLER, value, prefix = "", suffix = "", decimals = 0, title, sub, eyebrow, accent = C.verdigris, at = 0.7 }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const push = interpolate(frame, [0, durationInFrames], [1, 1.05]);
  const ease = (a: number, d: number, e = Easing.out(Easing.cubic)) => interpolate(t, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
  const board = ease(0, 0.8);
  const hl = ease(at, 0.6);
  const count = ease(at, 1.6);
  const label = usePop(at + 0.2);
  const all = [...rows.slice(0, 3), highlight, ...rows.slice(3, 6)];
  const hIndex = Math.min(3, rows.length);
  const tape = [highlight, ...rows].map((r) => `${r.ticker} ${r.price ?? ""} ${arrow(r.dir)}`).join("      ") + "      ";
  const unitW = tape.length * 15.6; // IBM Plex Mono advance at 26 px
  const tapeX = -((frame * 3) % unitW);
  const ROW = 78;
  return (
    <Ground>
      {eyebrow ? (
        <div style={{ position: "absolute", left: 120, top: 90 }}>
          <Eyebrow>{eyebrow}</Eyebrow>
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 110, top: 170, width: 900, transform: `scale(${push}) translateY(${(1 - board) * 40}px)`, transformOrigin: "0% 50%", opacity: board }}>
        <div style={{ background: "#0c1015", border: `4px solid ${C.slate}`, borderRadius: 16, boxShadow: "0 40px 80px rgba(0,0,0,.55)", overflow: "hidden" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 30px", background: C.slate }}>
            <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 34, letterSpacing: 3, color: C.paper, textTransform: "uppercase" }}>{exchange}</div>
            <div style={{ fontFamily: F.mono, fontSize: 24, color: C.fog }}>LAST · CHG</div>
          </div>
          <div style={{ position: "relative", padding: "10px 0" }}>
            <div style={{ position: "absolute", left: 10, right: 10, top: 10 + hIndex * ROW, height: ROW, borderRadius: 10, background: `${accent}33`, border: `3px solid ${accent}`, opacity: hl }} />
            {all.map((r, i) => {
              const hot = i === hIndex;
              const e = ease(0.2 + i * 0.07, 0.5);
              return (
                <div key={i} style={{ position: "relative", height: ROW, display: "flex", alignItems: "center", padding: "0 36px", fontFamily: F.mono, fontWeight: 500, fontSize: hot ? 40 : 36, whiteSpace: "nowrap", opacity: e * (hot ? 1 : 0.42), color: hot ? C.paper : C.fog, fontVariantNumeric: "tabular-nums", }}>
                  <div style={{ width: 230, color: hot ? accent : undefined }}>{r.ticker}</div>
                  <div style={{ width: 250, textAlign: "right" }}>{r.price ?? ""}</div>
                  <div style={{ flex: 1, textAlign: "right", color: dirCol(r.dir), opacity: hot ? 0.4 + 0.6 * hl : 1 }}>
                    {arrow(r.dir)} {r.change ?? ""}
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ height: 52, background: "#151b22", borderTop: `3px solid ${C.slate}`, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: tapeX, top: 9, whiteSpace: "pre", fontFamily: F.mono, fontSize: 26, color: accent }}>{tape.repeat(Math.ceil(900 / unitW) + 2)}</div>
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 1110, top: 540, transform: `translateY(-50%) translateY(${(1 - label) * 24}px)`, width: 720, opacity: label }}>
        <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 70, lineHeight: 1.05, color: C.paper }}>{title ?? exchange}</div>
        {value !== undefined ? (
          <div style={{ fontFamily: F.mono, fontWeight: 500, fontSize: 112, color: accent, marginTop: 14, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
            {prefix}
            {fmt(value * count, decimals)}
            {suffix}
          </div>
        ) : null}
        {sub ? <div style={{ fontFamily: F.body, fontSize: 34, color: C.fog, marginTop: 14 }}>{sub}</div> : null}
      </div>
    </Ground>
  );
};
