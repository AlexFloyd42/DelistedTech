import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import cues from "../../../videos/blackberry-demo/cues.json";
import { SceneFade } from "../../components/kit";
import { KeyboardPhone } from "../../components/devices";
import { ColdOpen } from "../../scenes/ColdOpen";
import { ValueCounter } from "../../scenes/ValueCounter";
import { LineUp } from "../../scenes/LineUp";
import { ShareChart } from "../../scenes/ShareChart";
import { Ending } from "../../scenes/Ending";
import { CalendarDate } from "../../templates/CalendarDate";
import { MotionMap } from "../../templates/MotionMap";
import { Avatar2D } from "../../templates/Avatar2D";
import { TimelineBeat } from "../../templates/TimelineBeat";
import { C } from "../../theme";

/** Seconds the end card holds after the last word */
export const END_HOLD = 3.2;
export const TOTAL = cues.total + END_HOLD;

type Id = keyof typeof cues.scenes;
const IDS = Object.keys(cues.scenes) as Id[];

// Word-level moments on the padded timeline (original take time + shift from cues.shifts)
const W = {
  y2008: 1.6,
  crackberry: 13.44,
  waterloo: 16.9,
  eightyBillion: 32.9,
  iphone: 39.0,
  browser: 43.0,
  toy: 47.6,
  security: 49.4,
  apps: 54.1,
  android: 58.03,
  officeToo: 60.5,
  fall: 65.1,
  nothing: 67.5,
  jan2022: 76.3,
  switchedOff: 77.98,
  drawer: 83.81,
  lastWord: 84.96,
};

const ORIGIN_RAIL = ["1984", "1999", "2008"];
const END_RAIL = ["2016", "2022"];

export type DemoProps = { voiceover: string };

export const BlackBerryDemo: React.FC<DemoProps> = ({ voiceover }) => {
  const { fps } = useVideoConfig();

  const shot = (id: Id, render: (r: (abs: number) => number, dur: number) => React.ReactNode) => {
    const i = IDS.indexOf(id);
    const start = cues.scenes[id];
    const end = i < IDS.length - 1 ? cues.scenes[IDS[i + 1]] : TOTAL;
    const last = i === IDS.length - 1;
    const dur = end - start + (last ? 0 : 0.25);
    return (
      <Sequence key={id} name={id} from={Math.round(start * fps)} durationInFrames={Math.round(dur * fps)}>
        <SceneFade dur={dur} inS={i === 0 ? 0.01 : 0.25} outS={last ? 0.01 : 0.25}>
          {render((abs) => abs - start, dur)}
        </SceneFade>
      </Sequence>
    );
  };

  const past = -10; // a beat that already happened in an earlier shot

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      {/* s01 "In 2008, one gadget ran the business world." */}
      {shot("s01", (r) => (
        <CalendarDate year={2008} at={r(W.y2008)} eyebrow="The business world" caption="One gadget ran it" side={<KeyboardPhone width={220} glow={0.4} />} />
      ))}
      {/* s02 "Presidents carried it." */}
      {shot("s02", (r) => (
        <Avatar2D
          enterAt={0.2}
          people={[{ name: "Presidents", role: "carried one", hair: "short", hairColour: "#8a8f96", skin: "#C98E64", suit: "#1f2a3a", tie: C.brick, holding: <KeyboardPhone width={90} glow={0.5} /> }]}
          eyebrow="Who used it"
        />
      ))}
      {/* s03 "Wall Street couldn't put it down." */}
      {shot("s03", (r) => (
        <MotionMap lon={-74.009} lat={40.706} label="Wall Street" sub="couldn't put it down" country="United States of America" toScale={9000} fromCenter={[-40, 35]} zoomStart={0.1} zoomDur={Math.max(1.6, r(cues.speech.s03) + 0.6)} />
      ))}
      {/* s04 "People called it the CrackBerry." */}
      {shot("s04", (r, dur) => (
        <ColdOpen showChips={false} dur={dur} presidents={past} wallStreet={past} crackberry={r(W.crackberry)} />
      ))}
      {/* s05 "It started in Waterloo, Canada, in 1984, as a small firm called Research In Motion." */}
      {shot("s05", (r) => (
        <TimelineBeat index={1} of={3} labels={ORIGIN_RAIL}>
          <MotionMap lon={-80.52} lat={43.465} label="Waterloo, Ontario" sub="1984 · Research In Motion" country="Canada" toScale={7000} fromCenter={[-60, 45]} zoomStart={0.1} zoomDur={Math.max(1.6, r(W.waterloo) + 0.4)} eyebrow="Where it began" />
        </TimelineBeat>
      ))}
      {/* s06 "In 1999 its email pager put the office in your pocket." */}
      {shot("s06", (r) => (
        <TimelineBeat index={2} of={3} labels={ORIGIN_RAIL}>
          <CalendarDate year={1999} at={r(cues.speech.s06) + 0.3} caption="The BlackBerry email pager" sub="The office, in your pocket" side={<KeyboardPhone width={200} glow={0.5} />} />
        </TimelineBeat>
      ))}
      {/* s07 "By June 2008, the company was worth more than eighty billion dollars." */}
      {shot("s07", (r) => (
        <TimelineBeat index={3} of={3} labels={ORIGIN_RAIL}>
          <ValueCounter value={r(W.eightyBillion) - 1.2} />
        </TimelineBeat>
      ))}
      {/* s08 "But a year earlier, Apple had unveiled the iPhone." */}
      {shot("s08", (r) => (
        <LineUp iphone={r(W.iphone)} noKeyboard={99} browser={99} toy={99} wrong={99} apps={99} android={99} officeToo={99} />
      ))}
      {/* s09 "No keyboard. A real web browser." */}
      {shot("s09", (r) => (
        <LineUp zoom={1.12} origin="72% 55%" iphone={past} noKeyboard={r(cues.speech.s09)} browser={r(W.browser)} toy={99} wrong={99} apps={99} android={99} officeToo={99} />
      ))}
      {/* s10 "BlackBerry's bosses saw a toy that couldn't pass a corporate security check." */}
      {shot("s10", (r) => (
        <Avatar2D
          eyebrow="BlackBerry's bosses · 2007"
          enterAt={0.2}
          people={[
            { name: "Mike Lazaridis", role: "Co-founder and co-CEO", hair: "swept", hairColour: "#d8d6d0", skin: "#E3B48D", suit: "#2a313b", tie: "#5b8bd6", says: "A toy.", saysAt: r(W.toy) },
            { name: "Jim Balsillie", role: "Co-CEO", hair: "receding", hairColour: "#4a3b30", skin: "#E0AE86", suit: "#1f2a3a", tie: C.brick, says: "Not secure.", saysAt: r(W.security) },
          ]}
        />
      ))}
      {/* s11 "They were wrong. People wanted apps, not just secure email." */}
      {shot("s11", (r) => (
        <LineUp iphone={past} noKeyboard={past} browser={past} toy={past} wrong={r(cues.speech.s11) + 0.2} apps={r(W.apps)} android={99} officeToo={99} />
      ))}
      {/* s12 "Then Android arrived, and the toy took over the office too." */}
      {shot("s12", (r) => (
        <LineUp zoom={1.03} iphone={past} noKeyboard={past} browser={past} toy={past} wrong={past} apps={past} android={r(W.android)} officeToo={r(W.officeToo)} />
      ))}
      {/* s13 "BlackBerry's share of smartphone sales fell from about one in five to almost nothing." */}
      {shot("s13", (r) => <ShareChart shareFall={r(W.fall)} nothing={r(W.nothing)} />)}
      {/* s14 "In 2016 it stopped designing its own phones." */}
      {shot("s14", (r) => (
        <TimelineBeat index={1} of={2} labels={END_RAIL} accent={C.brick}>
          <CalendarDate year={2016} month={9} day={28} at={r(cues.speech.s14) + 0.4} accent={C.brick} eyebrow="The end of the line" caption="Stops designing its own phones" sub="Announced 28 September 2016" />
        </TimelineBeat>
      ))}
      {/* s15 "And in January 2022, the old ones were switched off for good." */}
      {shot("s15", (r) => (
        <TimelineBeat index={2} of={2} labels={END_RAIL} accent={C.brick}>
          <CalendarDate year={2022} month={1} day={4} at={r(W.jan2022)} accent={C.brick} eyebrow="The end of the line" caption="The old phones switched off" sub="Legacy services shut down" side={<DarkPhone off={r(W.switchedOff)} />} />
        </TimelineBeat>
      ))}
      {/* s16 "From the pocket of every executive, to the back of the drawer." */}
      {shot("s16", (r, dur) => <Ending dur={dur} drawer={r(W.drawer)} delisted={r(W.lastWord) + 0.35} />)}
      {voiceover ? <Audio src={staticFile(voiceover)} /> : null}
    </AbsoluteFill>
  );
};

/** The old phone's screen flickers and dies on "switched off". */
const DarkPhone: React.FC<{ off: number }> = ({ off }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const glow = interpolate(t, [off, off + 0.8], [0.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const flick = t > off && t < off + 0.5 && frame % 4 < 2 ? 0.25 : 0;
  return <KeyboardPhone width={200} glow={glow + flick} screenText={t > off + 0.8 ? "NO SERVICE" : undefined} />;
};
