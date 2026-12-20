import React from "react";
import { AbsoluteFill, Sequence, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { CUES } from "./cues";
import { SceneFade } from "./components/kit";
import { ColdOpen } from "./scenes/ColdOpen";
import { Timeline } from "./scenes/Timeline";
import { ValueCounter } from "./scenes/ValueCounter";
import { LineUp } from "./scenes/LineUp";
import { ShareChart } from "./scenes/ShareChart";
import { Shutdown } from "./scenes/Shutdown";
import { Ending } from "./scenes/Ending";
import { C } from "./theme";

export type DemoProps = { voiceover: string; photo: string; photoCredit: string };

const OVERLAP = 0.3; // seconds of crossfade between scenes

export const BlackBerryDemo: React.FC<DemoProps> = ({ voiceover, photo, photoCredit }) => {
  const { fps } = useVideoConfig();
  const c = CUES;
  const scene = (start: number, end: number, node: (dur: number, rel: (s: number) => number) => React.ReactNode, last = false) => {
    const dur = end - start + (last ? 0 : OVERLAP);
    return (
      <Sequence from={Math.round(start * fps)} durationInFrames={Math.round(dur * fps)}>
        <SceneFade dur={dur} inS={start === 0 ? 0.01 : OVERLAP} outS={last ? 0.01 : OVERLAP}>
          {node(dur, (s) => s - start)}
        </SceneFade>
      </Sequence>
    );
  };
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      {scene(c.s1, c.s2, (dur, r) => (
        <ColdOpen dur={dur} presidents={r(c.presidents)} wallStreet={r(c.wallStreet)} crackberry={r(c.crackberry)} photo={photo || undefined} credit={photoCredit || undefined} />
      ))}
      {scene(c.s2, c.s3, (_d, r) => (
        <Timeline
          eyebrow="Waterloo, Ontario"
          milestones={[
            { at: r(c.y1984), date: "1984", title: "Research In Motion is founded", sub: "A small engineering firm in Waterloo, Canada" },
            { at: r(c.y1999), date: "1999", title: "The BlackBerry email pager", sub: "The office, in your pocket" },
          ]}
        />
      ))}
      {scene(c.s3, c.s4, (_d, r) => <ValueCounter value={r(c.value)} />)}
      {scene(c.s4, c.s5, (_d, r) => (
        <LineUp
          iphone={r(c.iphone)}
          noKeyboard={r(c.noKeyboard)}
          browser={r(c.browser)}
          toy={r(c.toy)}
          wrong={r(c.wrong)}
          apps={r(c.apps)}
          android={r(c.android)}
          officeToo={r(c.officeToo)}
        />
      ))}
      {scene(c.s5, c.s6, (_d, r) => <ShareChart shareFall={r(c.shareFall)} nothing={r(c.nothing)} />)}
      {scene(c.s6, c.s7, (_d, r) => <Shutdown y2016={r(c.y2016)} y2022={r(c.y2022)} off={r(c.switchedOff)} />)}
      {scene(c.s7, c.total, (dur, r) => <Ending dur={dur} delisted={r(c.delisted)} drawer={r(c.drawer)} />, true)}
      {voiceover ? <Audio src={staticFile(voiceover)} /> : null}
    </AbsoluteFill>
  );
};
