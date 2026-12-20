import React from "react";
import { AbsoluteFill, Sequence, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { SceneFade } from "../../components/kit";
import { Timeline } from "../../scenes/Timeline";
import { Ending } from "../../scenes/Ending";
import { C } from "../../theme";
import { ColdOpenIsland } from "./scenes/ColdOpenIsland";
import { GrowthChart } from "./scenes/GrowthChart";
import { DealSplit } from "./scenes/DealSplit";
import { SeizedBrowser } from "./scenes/SeizedBrowser";
import cues from "../../../videos/club-penguin/cues.json";

export const CP_FPS = 30;
export const CP_TOTAL_FRAMES = Math.round((cues.total + cues.end_hold) * CP_FPS);

const OVERLAP = 0.3; // seconds of crossfade between scenes
const S = cues.scenes;
const END = cues.total + cues.end_hold;

export const ClubPenguinDemo: React.FC = () => {
  const { fps } = useVideoConfig();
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
      {scene(S.s1, S.s2, () => <ColdOpenIsland />)}
      {scene(S.s2, S.s3, () => (
        <Timeline
          eyebrow="Kelowna, Canada · 2005"
          milestones={[
            { at: 0.4, date: "2005", title: "Club Penguin launches", sub: "A browser world for kids", color: C.amber },
            { at: 3.6, date: "Kelowna, BC", title: "Three founders", sub: "Lance Priebe · Lane Merrifield · Dave Krysko", color: C.amber },
          ]}
        />
      ))}
      {scene(S.s3, S.s4, () => <GrowthChart />)}
      {scene(S.s4, S.s5, () => <DealSplit />)}
      {scene(S.s5, S.s6, (_d, r) => {
        const b = cues.beats.s5;
        return (
          <Timeline
            eyebrow="The end of the island"
            dateSize={72}
            milestones={[
              { at: Math.max(0.3, r(b.layoffs_2015)), date: "2015", title: "Around 30 staff laid off", sub: "Reported job cuts", color: C.brick },
              { at: r(b.announce_jan_2017), date: "30 Jan 2017", title: "Disney announces the end", sub: "The original game will close", color: C.brick },
              { at: r(b.closed_mar_2017), date: "End of Mar 2017", title: "The original closes", sub: "Servers go dark", color: C.brick },
              { at: r(b.island_dec_2018), date: "Dec 2018", title: "Club Penguin Island shuts", sub: "The mobile-only successor", color: C.brick },
            ]}
          />
        );
      })}
      {scene(S.s6, S.s7, () => <SeizedBrowser />)}
      {scene(
        S.s7,
        END,
        (dur) => <Ending dur={dur} drawer={1.6} delisted={3.0} line1="The penguins never left." line2="The servers did." />,
        true,
      )}
      <Audio src={staticFile("vo/club-penguin.mp3")} />
    </AbsoluteFill>
  );
};
