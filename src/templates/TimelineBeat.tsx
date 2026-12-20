import React from "react";
import { AbsoluteFill } from "remotion";
import { useProgress } from "../components/kit";
import { C, F } from "../theme";

export type TimelineBeatProps = {
  /** 1-based position of this event in the sequence */
  index: number;
  of: number;
  /** Short label for each event, e.g. years */
  labels: string[];
  accent?: string;
  children: React.ReactNode;
};

/**
 * One event of a sequence, as its own shot. Wraps any shot (calendar, map, number)
 * and adds a small progress rail so the viewer sees where we are in the story.
 */
export const TimelineBeat: React.FC<TimelineBeatProps> = ({ index, of, labels, accent = C.amber, children }) => {
  const p = useProgress(0.2, 0.8);
  const W = 900;
  const step = of > 1 ? W / (of - 1) : 0;
  const fill = ((index - 2 + p) / Math.max(1, of - 1)) * W;
  return (
    <AbsoluteFill>
      {children}
      <div style={{ position: "absolute", left: (1920 - W) / 2, bottom: 110, width: W, height: 40 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 9, height: 4, background: C.slate }} />
        <div style={{ position: "absolute", left: 0, top: 9, height: 4, width: Math.max(0, Math.min(W, fill)), background: accent }} />
        {labels.slice(0, of).map((l, i) => {
          const done = i < index - 1 || (i === index - 1 && p > 0.95);
          const now = i === index - 1;
          return (
            <div key={i} style={{ position: "absolute", left: i * step - 11, top: 0 }}>
              <div style={{ width: 22, height: 22, borderRadius: 11, background: done ? accent : C.ink, border: `4px solid ${now || done ? accent : C.slate}`, boxSizing: "border-box", transform: `scale(${now ? 1 + 0.3 * p : 1})` }} />
              <div style={{ position: "absolute", top: 30, left: 11, transform: "translateX(-50%)", fontFamily: F.mono, fontSize: 22, color: now ? C.paper : C.fog, whiteSpace: "nowrap" }}>{l}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
