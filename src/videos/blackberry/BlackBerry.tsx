import React from "react";
import { AbsoluteFill, Sequence, getStaticFiles, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import cuesJson from "../../../videos/blackberry/cues.json";
import curve from "../../../videos/blackberry/curve.json";
import musicJson from "../../../videos/blackberry/music.json";
import scenesJson from "../../../videos/blackberry/scenes.json";
import { SceneFade } from "../../components/kit";
import { Acquisition, type AcquisitionProps } from "../../templates/Acquisition";
import { Avatar2D, AvatarFigure, type Avatar2DProps, type Person } from "../../templates/Avatar2D";
import { BarLineChart, type Callout } from "../../templates/BarLineChart";
import { CalendarDate, type CalendarDateProps } from "../../templates/CalendarDate";
import { CellTower, type CellTowerProps } from "../../templates/CellTower";
import { ChapterMarks } from "../../templates/ChapterMark";
import { Courtroom, type CourtroomProps } from "../../templates/Courtroom";
import { DeviceScreen, type DeviceScreenProps } from "../../templates/DeviceScreen";
import { Factory, type FactoryProps } from "../../templates/Factory";
import { FilmTitleCard, type FilmTitleCardProps } from "../../templates/FilmTitleCard";
import { Headline, type HeadlineProps } from "../../templates/Headline";
import { Institution, type InstitutionProps } from "../../templates/Institution";
import { KineticNumber, type KineticNumberProps } from "../../templates/KineticNumber";
import { KineticText, type KineticTextProps } from "../../templates/KineticText";
import { MediaClip, type MediaClipProps } from "../../templates/MediaClip";
import { MotionMap, type MotionMapProps } from "../../templates/MotionMap";
import { MusicCurve } from "../../templates/MusicCurve";
import { NetworkOutage, type NetworkOutageProps } from "../../templates/NetworkOutage";
import { PhotoShot, type PhotoShotProps } from "../../templates/PhotoShot";
import { PushDiagram, type PushDiagramProps } from "../../templates/PushDiagram";
import { QuoteCard, type QuoteCardProps } from "../../templates/QuoteCard";
import { RulingStamp, type RulingStampProps } from "../../templates/RulingStamp";
import { StockBoard, type StockBoardProps } from "../../templates/StockBoard";
import { TimelineRail } from "../../templates/TimelineBeat";
import { C } from "../../theme";
import { OS_ROWS, OS_SERIES, OS_SOURCE } from "./osShare";

/**
 * Data-driven: one shot per entry of videos/blackberry/scenes.json, timed only by cues.json
 * (provisional until pad-gaps.mjs writes the real one from the voiceover).
 */

type Props = Record<string, unknown>;
type Scene = { id: string; act: string; template: string; props: Props };
const SCENES = scenesJson as unknown as Scene[];
const cues = cuesJson as unknown as { total: number; scenes: Record<string, number>; speech: Record<string, number>; acts: Record<string, number> };

export const TOTAL = cues.total + curve.endHold;

const startOf = (i: number) => (i < SCENES.length ? cues.scenes[SCENES[i].id] : TOTAL);

const ACTS = curve.acts.map((a, i) => ({
  id: a.id,
  label: a.label,
  energy: a.energy,
  start: cues.acts[a.id],
  end: i < curve.acts.length - 1 ? cues.acts[curve.acts[i + 1].id] : TOTAL,
}));

/** What a template needs to know about its shot (all seconds are scene-relative) */
type Ctx = {
  id: string;
  dur: number;
  speech: number;
  /** default landing time: just after the narration starts, never in the last second */
  at: number;
  /** a point `frac` of the way through the narration */
  mid: (frac: number) => number;
  timeline: boolean;
  actStart: boolean;
};

/** Roof signs are narrow; long names get a short form */
const SIGNS: Record<string, string> = {
  "Research In Motion": "RIM",
  "General Motors": "GM",
  "Ontario Securities Commission": "OSC",
  "Fairfax Financial": "Fairfax",
  "TCL Communication": "TCL",
  "Malikie Innovations": "Malikie",
};

/** Per-scene additions the plan does not carry (layout, and timing as fractions of the narration) */
const TWEAKS: Record<string, (c: Ctx) => Props> = {
  s13: () => ({ fromCenter: [-80.5, 43.5], fromScale: 500 }),
  s19: (c) => ({ at: [c.mid(0.31), c.mid(0.41), c.mid(0.5)] }),
  s36: (c) => ({ saysAt: c.mid(0.45) }),
  s38: (c) => ({ at: c.mid(0.55), labelAt: c.at }),
  s50: (c) => ({ at: [c.at, c.mid(0.55)] }),
  s53: (c) => ({ saysAt: c.mid(0.45) }),
  s54: (c) => ({ saysAt: c.mid(0.5) }),
  s62: () => ({ focus: [480, 600] }),
  s63: () => ({ zoomStart: 0.1, zoomDur: 1.8 }),
  s80: (c) => ({ at: [c.at, c.mid(0.55)] }),
  s88: (c) => ({ at: [c.mid(0.45), c.mid(0.72)] }),
};

type Chart = { shownTo: number; drawTo: number; callouts: Omit<Callout, "at">[] };

/** One chart told over four shots: each opens where the previous one stopped */
const CHARTS: Record<string, Chart> = {
  s57: { shownTo: 2007, drawTo: 2009, callouts: [{ x: 2009, key: "blackberry", title: "19.9%", sub: "BlackBerry, 2009" }] },
  s58: { shownTo: 2009, drawTo: 2010, callouts: [{ x: 2010, key: "android", title: "22.7%", sub: "passes BlackBerry's 16%" }] },
  s67: {
    shownTo: 2010,
    drawTo: 2014,
    callouts: [
      { x: 2012, key: "android", title: "66.4%", sub: "Android, 2012", side: "left" },
      { x: 2012, key: "blackberry", title: "5%", sub: "BlackBerry, 2012", dy: -110, leader: true },
    ],
  },
  s77: { shownTo: 2014, drawTo: 2016, callouts: [{ x: 2016, key: "blackberry", title: "0.0%", sub: "About 208,000 phones", side: "left", dx: 20, dy: -130, leader: true }] },
};

const has = (path: string) => getStaticFiles().some((f) => f.name === path);
/** The templates print "Photo:" / "Source:" themselves */
const bareCredit = (p: Props) => (typeof p.credit === "string" ? p.credit.replace(/^(Photo|Source):\s*/, "") : undefined);
const mediaSrc = (p: Props) => (typeof p.src === "string" && has(p.src) ? p.src : undefined);

/** Fit a framed print above its caption (and above the timeline rail) */
const photoLayout = (p: PhotoShotProps, c: Ctx): Partial<PhotoShotProps> => {
  if (p.layout !== "card") return {};
  const aspect = p.cardAspect ?? 1200 / 760;
  const captionBottom = c.timeline ? 160 : 70;
  const floor = c.timeline ? 750 : 840; // lowest edge of the print
  let width = Math.min(p.cardWidth ?? 1200, (floor - 82) * aspect);
  if (c.actStart) width = Math.min(width, 920); // keep clear of the chapter mark, top right
  const outer = width / aspect + 32;
  return { cardWidth: width, captionBottom, cardTop: Math.max(50, Math.min((floor - outer) / 2 + 20, floor - outer)) };
};

const renderTemplate = (template: string, raw: Props, c: Ctx): React.ReactNode => {
  const { motion: _motion, ...base } = raw;
  const tweak = TWEAKS[c.id]?.(c) ?? {};
  const p: Props = { ...base, ...tweak };
  switch (template) {
    case "CalendarDate":
      return <CalendarDate at={c.at} {...(p as CalendarDateProps)} />;
    case "Institution": {
      const q = p as InstitutionProps;
      // the template adds its own ▲ separators
      const ticker = q.ticker?.map((x) => x.replace(/\s*▲$/, ""));
      return <Institution at={c.at} {...q} sign={q.sign ?? SIGNS[q.name]} ticker={ticker} seamlessTicker />;
    }
    case "MotionMap":
      return <MotionMap {...(p as MotionMapProps)} />;
    case "Avatar2D": {
      const q = p as Avatar2DProps & { saysAt?: number };
      const people = q.people.map((x) => (x.says ? { ...x, saysAt: q.saysAt ?? c.at, sayWidth: x.says.length > 30 ? 660 : undefined } : x));
      return <Avatar2D people={people} eyebrow={q.eyebrow} caption={q.caption} />;
    }
    case "PhotoShot": {
      const q = p as PhotoShotProps;
      return <PhotoShot {...q} {...photoLayout(q, c)} credit={bareCredit(p)} src={mediaSrc(p)} need={q.caption} />;
    }
    case "MediaClip":
      return <MediaClip {...(p as MediaClipProps)} credit={bareCredit(p)} src={mediaSrc(p)} />;
    case "KineticText":
      return <KineticText {...(p as KineticTextProps)} />;
    case "KineticNumber":
      return <KineticNumber at={c.at} {...(p as KineticNumberProps)} />;
    case "QuoteCard": {
      // a speaker who has already been introduced stands beside their quote
      const q = p as QuoteCardProps & { speaker?: Person };
      const { speaker, ...rest } = q;
      return <QuoteCard {...rest} side={speaker ? <AvatarFigure p={speaker} size={360} /> : undefined} />;
    }
    case "DeviceScreen":
      return <DeviceScreen at={c.at} railClear={c.timeline} {...(p as DeviceScreenProps)} />;
    case "Courtroom":
      return <Courtroom at={c.at} railClear={c.timeline} {...(p as CourtroomProps)} />;
    case "CellTower":
      return <CellTower at={c.at} {...(p as CellTowerProps)} />;
    case "StockBoard":
      return <StockBoard at={c.at} {...(p as StockBoardProps)} />;
    case "Headline":
      return <Headline {...(p as HeadlineProps)} />;
    case "Factory":
      return <Factory at={c.at} {...(p as FactoryProps)} />;
    case "Acquisition":
      return <Acquisition at={c.at} railClear={c.timeline} {...(p as AcquisitionProps)} />;
    case "RulingStamp":
      return <RulingStamp quoteAt={c.at} {...(p as RulingStampProps)} />;
    case "NetworkOutage":
      return <NetworkOutage failAt={Math.min(c.at + 0.4, Math.max(0.5, c.dur - 2.2))} {...(p as NetworkOutageProps)} />;
    case "PushDiagram": {
      const q = p as PushDiagramProps;
      // s14 comes from the radio network; the old way is a desktop computer
      const extra: PushDiagramProps = q.from === "Network" ? { source: "mast" } : q.mode === "pull" ? { from: "Desktop" } : {};
      return <PushDiagram {...q} {...extra} />;
    }
    case "FilmTitleCard":
      return <FilmTitleCard {...(p as FilmTitleCardProps)} />;
    case "BarLineChart": {
      const chart = CHARTS[c.id];
      if (!chart) throw new Error(`No chart settings for scene ${c.id}`);
      const drawAt = c.at;
      const drawDur = Math.max(1, Math.min(2.4, c.dur - drawAt - 2));
      const calloutAt = Math.min(drawAt + drawDur, Math.max(0.3, c.dur - 1.3));
      return (
        <BarLineChart
          title="Smartphone sales by operating system"
          rows={OS_ROWS}
          series={OS_SERIES}
          source={OS_SOURCE}
          xDomain={[2007, 2016]}
          yMax={100}
          focus="blackberry"
          footnoteXs={[2011]}
          shownTo={chart.shownTo}
          drawTo={chart.drawTo}
          drawAt={drawAt}
          drawDur={drawDur}
          callouts={chart.callouts.map((x) => ({ ...x, at: calloutAt }))}
        />
      );
    }
    default:
      throw new Error(`Unknown template "${template}" in scene ${c.id}`);
  }
};

type Inner = { template: string; props: Props };
type Beat = { index: number; labels: string[]; accent?: string; inner: Inner };

/** Runs of consecutive TimelineBeat scenes; each run gets one persistent rail */
const RAILS = SCENES.reduce<{ first: number; last: number; beat: Beat }[]>((runs, s, i) => {
  if (s.template !== "TimelineBeat") return runs;
  const beat = s.props as unknown as Beat;
  const run = runs[runs.length - 1];
  if (run && run.last === i - 1 && run.beat.labels.join() === beat.labels.join()) run.last = i;
  else runs.push({ first: i, last: i, beat });
  return runs;
}, []);

const CLIPS = SCENES.map((s, i) => ({ s, from: startOf(i), to: startOf(i + 1) })).filter((x) => x.s.template === "MediaClip");

export type BlackBerryProps = { voiceover: string; music: string };

export const BlackBerry: React.FC<BlackBerryProps> = ({ voiceover, music }) => {
  const { fps } = useVideoConfig();
  const frames = (s: number) => Math.round(s * fps);

  // music files may not exist yet: play only the tracks that are on disk, timed by cues.json
  const tracks = musicJson.tracks
    .filter((t) => has(t.src))
    .map((t) => {
      const act = ACTS.find((a) => a.id === t.act)!;
      return { ...t, ready: true, start: act.start, end: act.end };
    });

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      {SCENES.map((s, i) => {
        const start = startOf(i);
        const last = i === SCENES.length - 1;
        const slot = startOf(i + 1) - start;
        const dur = slot + (last ? 0 : 0.25);
        const speech = Math.max(0, cues.speech[s.id] - start);
        const beat = s.template === "TimelineBeat" ? (s.props as unknown as Beat) : null;
        const ctx: Ctx = {
          id: s.id,
          dur: slot,
          speech,
          at: Math.min(speech + 0.3, Math.max(0.3, slot - 1.3)),
          mid: (f) => speech + f * (slot - speech),
          timeline: beat !== null,
          actStart: i > 0 && SCENES[i - 1].act !== s.act,
        };
        return (
          <Sequence key={s.id} name={s.id} from={frames(start)} durationInFrames={frames(start + dur) - frames(start)}>
            {/* the outgoing shot stays opaque; the incoming one fades in on top, so shared elements never dip */}
            <SceneFade dur={dur} inS={i === 0 ? 0.01 : 0.25} outS={0.01}>
              {beat ? renderTemplate(beat.inner.template, beat.inner.props, ctx) : renderTemplate(s.template, s.props, ctx)}
            </SceneFade>
          </Sequence>
        );
      })}
      {RAILS.map((r) => {
        const from = startOf(r.first);
        const steps = SCENES.slice(r.first, r.last + 1).map((_, k) => startOf(r.first + k) - from);
        return (
          <Sequence key={r.first} name={`rail ${SCENES[r.first].id}-${SCENES[r.last].id}`} from={frames(from)} durationInFrames={frames(startOf(r.last + 1)) - frames(from)}>
            <TimelineRail labels={r.beat.labels} steps={steps} accent={r.beat.accent} fade={0.25} />
          </Sequence>
        );
      })}
      <ChapterMarks acts={ACTS} total={TOTAL} />
      {voiceover && has(voiceover) ? <Audio src={staticFile(voiceover)} /> : null}
      {music ? (
        <MusicCurve tracks={tracks} base={0.091} total={TOTAL} crossfade={musicJson.crossfade} ducks={CLIPS.map(({ from, to }) => ({ from, to }))} liftAt={cues.total + 0.4} />
      ) : null}
    </AbsoluteFill>
  );
};
