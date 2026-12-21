import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import cues from "../../../videos/blackberry-demo/cues.json";
import media from "../../../videos/blackberry-demo/media.json";
import music from "../../../videos/blackberry-demo/music.json";
import { MusicCurve } from "../../templates/MusicCurve";
import { ChapterMarks } from "../../templates/ChapterMark";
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
import { TimelineRail } from "../../templates/TimelineBeat";
import { Institution } from "../../templates/Institution";
import { MediaClip } from "../../templates/MediaClip";
import { PhotoShot } from "../../templates/PhotoShot";
import { PhotoCard } from "../../components/PhotoCard";
import { C } from "../../theme";

/** Seconds the end card holds after the last word */
export const END_HOLD = 3.2;
export const TOTAL = cues.total + END_HOLD;

type Id = keyof typeof cues.scenes;
const IDS = Object.keys(cues.scenes) as Id[];

/** Map a time in the original voiceover take onto the padded timeline. */
const at = (orig: number) => {
  let add = 0;
  for (const sh of cues.shifts) if (sh.from <= orig) add = sh.add;
  return orig + add;
};

// Word-level moments, in original-take seconds, mapped onto the padded timeline
const W = {
  y2008: at(1.6),
  crackberry: at(8.7),
  waterloo: at(10.5),
  rim: at(14.6),
  eightyBillion: at(23.8),
  iphone: at(28.4),
  browser: at(30.9),
  toy: at(34.0),
  security: at(35.8),
  apps: at(39.0),
  android: at(41.49),
  officeToo: at(44.0),
  fall: at(47.0),
  nothing: at(49.4),
  jan2022: at(55.2),
  switchedOff: at(56.8),
  drawer: at(61.22),
  lastWord: at(62.37),
};

/** Real media supplied for this video (videos/blackberry-demo/media.json); undefined until ingested */
type MediaItem = { id: string; ready?: boolean; src?: string; credit?: string; what: string };
const M = (id: string) => (media.items as MediaItem[]).find((i) => i.id === id);
const ready = (id: string) => (M(id)?.ready ? M(id) : undefined);

const ORIGIN_RAIL = ["1984", "1999", "2008"];
const END_RAIL = ["2016", "2022"];

export type DemoProps = { voiceover: string; music: string };

/** Story-curve music: one track per act, crossfaded at the act breaks, ducked under the clip. */
const ducks = [{ from: cues.scenes.c01, to: cues.scenes.s10 }];

export const BlackBerryDemo: React.FC<DemoProps> = ({ voiceover, music: musicOn }) => {
  const { fps } = useVideoConfig();

  const shot = (id: Id, render: (r: (abs: number) => number, dur: number) => React.ReactNode) => {
    const i = IDS.indexOf(id);
    const start = cues.scenes[id];
    const end = i < IDS.length - 1 ? cues.scenes[IDS[i + 1]] : TOTAL;
    const last = i === IDS.length - 1;
    const dur = end - start + (last ? 0 : 0.25);
    return (
      <Sequence key={id} name={id} from={Math.round(start * fps)} durationInFrames={Math.round(dur * fps)}>
        {/* the outgoing shot stays opaque; the incoming one fades in on top, so shared elements never dip */}
        <SceneFade dur={dur} inS={i === 0 ? 0.01 : 0.25} outS={0.01}>
          {render((abs) => abs - start, dur)}
        </SceneFade>
      </Sequence>
    );
  };

  const rail = (ids: Id[], labels: string[], stepsAbs: number[], accent: string) => {
    const first = cues.scenes[ids[0]];
    const lastIdx = IDS.indexOf(ids[ids.length - 1]);
    const end = lastIdx < IDS.length - 1 ? cues.scenes[IDS[lastIdx + 1]] : TOTAL;
    return (
      <Sequence name={`rail ${ids[0]}-${ids[ids.length - 1]}`} from={Math.round(first * fps)} durationInFrames={Math.round((end - first) * fps)}>
        <TimelineRail labels={labels} steps={stepsAbs.map((x) => x - first)} accent={accent} fade={0.25} />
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
      {shot("s02", () =>
        ready("i02") ? (
          <PhotoShot src={ready("i02")!.src} layout="card" cardWidth={560} cardAspect={300 / 320} eyebrow="Who used it" caption="Presidents carried one" credit={ready("i02")!.credit || undefined} focus={[50, 35]} />
        ) : (
        <Avatar2D
          enterAt={0.1}
          people={[{ name: "Presidents", role: "carried one", hair: "short", hairColour: "#8a8f96", skin: "#C98E64", suit: "#1f2a3a", tie: C.brick, holding: <KeyboardPhone width={90} glow={0.5} /> }]}
          eyebrow="Who used it"
        />
        ),
      )}
      {/* s03 "Wall Street couldn't put it down." (an institution, not a place: bank visual) */}
      {shot("s03", () => (
        <Institution kind="bank" name="Wall Street" sub="couldn't put it down" sign="Stock Exchange" at={0.3} ticker={["BLACKBERRY ▲", "MARKETS OPEN", "EMAIL ON THE MOVE"]} />
      ))}
      {/* s04 "People called it the CrackBerry." */}
      {shot("s04", (r, dur) => (
        <ColdOpen showChips={false} dur={dur} presidents={past} wallStreet={past} crackberry={r(W.crackberry)} photo={ready("i01")?.src ? staticFile(ready("i01")!.src!) : undefined} credit={ready("i01")?.credit || undefined} />
      ))}
      {/* s05 "It started in Waterloo, Canada, in 1984," (a place: map) */}
      {shot("s05", (r) => (
          <MotionMap lon={-80.52} lat={43.465} label="Waterloo, Ontario" sub="Canada · 1984" country="Canada" toScale={7000} fromCenter={[-60, 45]} zoomStart={0.1} zoomDur={Math.max(1.6, r(W.waterloo) + 0.4)} eyebrow="Where it began" />
      ))}
      {/* s06 "as a small firm called Research In Motion." (a company: office building) */}
      {shot("s06", (r) => (
          <Institution kind="office" name="Research In Motion" sub="A small engineering firm" sign="RIM" floors={4} at={r(W.rim)} eyebrow="Waterloo · 1984" />
      ))}
      {/* s07 "In 1999 its email pager put the office in your pocket." */}
      {shot("s07", (r) => (
          <CalendarDate year={1999} at={r(cues.speech.s07) + 0.3} caption="The BlackBerry email pager" sub="The office, in your pocket" side={ready("i03") ? <PhotoCard src={staticFile(ready("i03")!.src!)} caption="BlackBerry 850, 1999" credit={ready("i03")!.credit || undefined} width={440} tilt={2} aspect="3 / 2" /> : <KeyboardPhone width={200} glow={0.5} />} />
      ))}
      {/* s08 "By June 2008, the company was worth more than eighty billion dollars." */}
      {shot("s08", (r) => (
          <ValueCounter value={r(W.eightyBillion) - 1.2} />
      ))}
      {/* s09 "But a year earlier, Apple had unveiled the iPhone." */}
      {shot("s09", (r) => (
        <LineUp iphone={r(W.iphone)} noKeyboard={99} browser={99} toy={99} wrong={99} apps={99} android={99} officeToo={99} />
      ))}
      {/* c01 real footage: Jobs unveils the iPhone. Narration pauses; the clip plays with its own audio. */}
      {shot("c01", () => (
        <MediaClip src={ready("c01")?.src} caption="Steve Jobs unveils the iPhone" credit={ready("c01")?.credit || undefined} eyebrow="9 January 2007 · Macworld" need={M("c01")?.what} />
      ))}
      {/* s10 "No keyboard. A real web browser." */}
      {shot("s10", (r) => (
        <LineUp zoom={1.12} origin="72% 55%" iphone={past} noKeyboard={r(cues.speech.s10)} browser={r(W.browser)} toy={99} wrong={99} apps={99} android={99} officeToo={99} />
      ))}
      {/* s11 "BlackBerry's bosses saw a toy that couldn't pass a corporate security check." */}
      {shot("s11", (r) => (
        <Avatar2D
          eyebrow="BlackBerry's bosses · 2007"
          enterAt={0.1}
          people={[
            { name: "Mike Lazaridis", role: "Co-founder and co-CEO", hair: "swept", hairColour: "#d8d6d0", skin: "#E3B48D", suit: "#2a313b", tie: "#5b8bd6", says: "A toy.", saysAt: r(W.toy) },
            { name: "Jim Balsillie", role: "Co-CEO", hair: "receding", hairColour: "#4a3b30", skin: "#E0AE86", suit: "#1f2a3a", tie: C.brick, says: "Not secure.", saysAt: r(W.security) },
          ]}
        />
      ))}
      {/* s12 "They were wrong. People wanted apps, not just secure email." */}
      {shot("s12", (r) => (
        <LineUp iphone={past} noKeyboard={past} browser={past} toy={past} wrong={r(cues.speech.s12) + 0.2} apps={r(W.apps)} android={99} officeToo={99} />
      ))}
      {/* s13 "Then Android arrived, and the toy took over the office too." */}
      {shot("s13", (r) => (
        <LineUp zoom={1.03} iphone={past} noKeyboard={past} browser={past} toy={past} wrong={past} apps={past} android={r(W.android)} officeToo={r(W.officeToo)} />
      ))}
      {/* s14 "BlackBerry's share of smartphone sales fell from about one in five to almost nothing." */}
      {shot("s14", (r) => <ShareChart shareFall={r(W.fall)} nothing={r(W.nothing)} />)}
      {/* s15 "In 2016 it stopped designing its own phones." */}
      {shot("s15", (r) => (
          <CalendarDate year={2016} month={9} day={28} at={r(cues.speech.s15) + 0.4} accent={C.brick} eyebrow="The end of the line" caption="Stops designing its own phones" sub="Announced 28 September 2016" />
      ))}
      {/* s16 "And in January 2022, the old ones were switched off for good." */}
      {shot("s16", (r) => (
          <CalendarDate year={2022} month={1} day={4} at={r(W.jan2022)} accent={C.brick} eyebrow="The end of the line" caption="The old phones switched off" sub="Legacy services shut down" side={<DarkPhone off={r(W.switchedOff)} />} />
      ))}
      {/* s17 "From the pocket of every executive, to the back of the drawer." */}
      {shot("s17", (r, dur) => <Ending dur={dur} drawer={r(W.drawer)} delisted={r(W.lastWord) + 0.35} />)}
      {/* Progress rails: one persistent rail per run of timeline shots, above the shots, so it never crossfades with itself */}
      {rail(["s05", "s06", "s07", "s08"], ORIGIN_RAIL, [cues.scenes.s05, cues.scenes.s07, cues.scenes.s08], C.amber)}
      {rail(["s15", "s16"], END_RAIL, [cues.scenes.s15, cues.scenes.s16], C.brick)}
      {/* Story-curve chapter marks at each act break */}
      <ChapterMarks acts={music.tracks.map((t) => ({ id: t.act, label: t.label, start: t.start, end: t.end, energy: t.energy }))} total={TOTAL} />
      {voiceover ? <Audio src={staticFile(voiceover)} /> : null}
      {musicOn ? <MusicCurve tracks={music.tracks} total={TOTAL} crossfade={music.crossfade} ducks={ducks} liftAt={W.lastWord + 0.4} /> : null}
    </AbsoluteFill>
  );
};

/** The old phone's screen fades to dark on "switched off" (no strobe). */
const DarkPhone: React.FC<{ off: number }> = ({ off }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const glow = interpolate(t, [off, off + 0.8], [0.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <KeyboardPhone width={200} glow={glow} screenText={t > off + 0.8 ? "NO SERVICE" : undefined} />;
};
