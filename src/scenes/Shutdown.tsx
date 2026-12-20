import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Timeline } from "./Timeline";
import { KeyboardPhone } from "../components/devices";
import { C } from "../theme";

export const Shutdown: React.FC<{ y2016: number; y2022: number; off: number }> = ({ y2016, y2022, off }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const glow = interpolate(frame / fps, [off, off + 1.0], [0.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const flick = frame / fps > off && frame / fps < off + 0.6 && frame % 4 < 2 ? 0.25 : 0;
  return (
    <Timeline
      eyebrow="The end of the line"
      milestones={[
        { at: y2016, date: "2016", title: "Stops designing its own phones", sub: "Hardware handed to licensing partners", color: C.brick },
        { at: y2022, date: "4 Jan 2022", title: "The old phones are switched off", sub: "Legacy BlackBerry services shut down", color: C.brick },
      ]}
    >
      <div style={{ position: "absolute", right: 110, top: 260, opacity: 0.95 }}>
        <KeyboardPhone width={300} glow={glow + flick} screenText={frame / fps > off + 0.9 ? "NO SERVICE" : undefined} />
      </div>
    </Timeline>
  );
};
