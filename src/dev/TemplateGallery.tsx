import React from "react";
import { Sequence } from "remotion";
import { KineticText } from "../templates/KineticText";
import { KineticNumber } from "../templates/KineticNumber";
import { QuoteCard } from "../templates/QuoteCard";
import { FilmTitleCard } from "../templates/FilmTitleCard";
import { PushDiagram } from "../templates/PushDiagram";
import { BarLineChart } from "../templates/BarLineChart";
import { OS_ROWS, OS_SERIES, OS_SOURCE } from "../videos/blackberry/osShare";
import { C } from "../theme";

/** Each template gets 6 s, for checking stills. */
export const TemplateGallery: React.FC = () => {
  const items: React.ReactNode[] = [
    <KineticText lines={["Not a phone that did email.", "A computer that made calls."]} strikeFirst accent={C.brick} />,
    <KineticNumber range={[25, 50]} prefix="$" suffix="m" label="A presidential endorsement" />,
    <QuoteCard quote={["“It wasn't secure.”", "“It had rapid battery drain and a lousy keyboard.”"]} attribution="A top RIM lieutenant, in Losing the Signal" accent={C.brick} />,
    <FilmTitleCard title="BlackBerry" year={2023} director="Matt Johnson" sub="A record 14 Canadian Screen Awards" />,
    <PushDiagram mode="push" from="Company server" to="Handset" caption="It just arrived" />,
    <PushDiagram mode="pull" from="Desktop" to="Handset" caption="Sync, or keep asking" />,
    <BarLineChart title="Smartphone sales by operating system" rows={OS_ROWS} series={OS_SERIES} xDomain={[2007, 2016]} yMax={100} shownTo={2009} drawTo={2014} footnoteXs={[2011, 2015, 2016]} source={OS_SOURCE} focus="blackberry" callouts={[{ x: 2012, key: "android", title: "66.4%", sub: "Android, 2012", side: "left", at: 2.2 }, { x: 2012, key: "blackberry", title: "5.0%", sub: "BlackBerry, 2012", side: "above", at: 2.6 }]} />,
  ];
  return (
    <>
      {items.map((el, i) => (
        <Sequence key={i} from={i * 180} durationInFrames={180}>
          {el}
        </Sequence>
      ))}
    </>
  );
};
