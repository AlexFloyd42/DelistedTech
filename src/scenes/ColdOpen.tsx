import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Eyebrow, Ground, usePop, useProgress, Wipe } from "../components/kit";
import { PhotoCard } from "../components/PhotoCard";
import { C, F } from "../theme";

type Props = { showChips?: boolean; dur: number; presidents: number; wallStreet: number; crackberry: number; photo?: string; credit?: string };

const Chip: React.FC<{ at: number; label: string; sub: string }> = ({ at, label, sub }) => {
  const p = usePop(at);
  return (
    <div style={{ opacity: p, transform: `translateX(${(1 - p) * 60}px)`, marginBottom: 34 }}>
      <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 64, color: C.paper, letterSpacing: -1 }}>{label}</div>
      <div style={{ fontFamily: F.body, fontSize: 28, color: C.fog }}>{sub}</div>
    </div>
  );
};

export const ColdOpen: React.FC<Props> = ({ showChips = true, dur, presidents, wallStreet, crackberry, photo, credit }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const push = interpolate(frame, [0, dur * fps], [1, 1.08]);
  const stamp = usePop(crackberry);
  const cardIn = useProgress(0.1, 0.9);
  return (
    <Ground>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <div style={{ position: "absolute", left: 180, top: 150, transform: `translateY(${(1 - cardIn) * 80}px)`, opacity: cardIn }}>
          <PhotoCard src={photo} credit={credit} caption="The BlackBerry: business's must-have device" width={560} />
        </div>
        <div style={{ position: "absolute", left: 960, top: 210, width: 800 }}>
          <Wipe at={0.4}>
            <Eyebrow color={C.amber}>2008 · The business world</Eyebrow>
          </Wipe>
          <div style={{ height: 50 }} />
          {showChips ? (
            <>
              <Chip at={presidents} label="Presidents" sub="carried one" />
              <Chip at={wallStreet} label="Wall Street" sub="couldn't put it down" />
            </>
          ) : (
            <Chip at={0.5} label="People called it…" sub="a nickname that stuck" />
          )}
        </div>
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 900,
          top: 700,
          padding: "14px 34px",
          border: `6px solid ${C.amber}`,
          color: C.amber,
          fontFamily: F.head,
          fontWeight: 900,
          fontSize: 92,
          letterSpacing: 2,
          opacity: stamp,
          transform: `rotate(-6deg) scale(${interpolate(stamp, [0, 1], [2.2, 1])})`,
        }}
      >
        “CRACKBERRY”
      </div>
    </Ground>
  );
};
