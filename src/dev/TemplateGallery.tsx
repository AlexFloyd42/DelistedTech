import React from "react";
import { Sequence } from "remotion";
import { KineticText } from "../templates/KineticText";
import { KineticNumber } from "../templates/KineticNumber";
import { QuoteCard } from "../templates/QuoteCard";
import { FilmTitleCard } from "../templates/FilmTitleCard";
import { PushDiagram } from "../templates/PushDiagram";
import { BarLineChart } from "../templates/BarLineChart";
import { OS_ROWS, OS_SERIES, OS_SOURCE } from "../videos/blackberry/osShare";
import { DeviceScreen } from "../templates/DeviceScreen";
import { Courtroom } from "../templates/Courtroom";
import { CellTower } from "../templates/CellTower";
import { StockBoard } from "../templates/StockBoard";
import { Headline } from "../templates/Headline";
import { Factory } from "../templates/Factory";
import { Acquisition } from "../templates/Acquisition";
import { RulingStamp } from "../templates/RulingStamp";
import { NetworkOutage } from "../templates/NetworkOutage";
import { DeviceModel } from "../templates/DeviceModel";
import { C } from "../theme";

export const GALLERY_COUNT = 34;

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
    <DeviceScreen mode="chat" caption="BlackBerry Messenger" sub="43 million users by 2011" eyebrow="August 2005" />,
    <DeviceScreen mode="email" caption="It just arrived" eyebrow="Push email" />,
    <DeviceScreen mode="noservice" caption="The old services shut down" accent={C.brick} at={1} />,
    <Courtroom claimant="NTP" defendant="RIM" caption="A patent fight" sub="Settled in March 2006" eyebrow="NTP v. RIM" card={{ title: "Settlement", value: "$612.5 million" }} />,
    <CellTower name="Cingular" sub="“It's going to collapse the network”" eyebrow="Losing the Signal" overload accent={C.amber} />,
    <StockBoard exchange="Nasdaq" highlight={{ ticker: "RIMM", price: "147.55", change: "record", dir: "up" }} value={147.55} prefix="$" decimals={2} title="Record share price" sub="Worth about $83 billion" eyebrow="19 June 2008" />,
    <Headline headline="BlackBerry goes dark" deck="Email and BBM down for days" kicker="LEAD STORY" dateline="October 2011" dark />,
    <Factory name="TCL Communication" sub="Builds BlackBerry-branded phones" eyebrow="15 December 2016" />,
    <Factory name="BlackBerry" sub="Stops designing its own phones" eyebrow="28 September 2016" stop accent={C.brick} />,
    <Acquisition mode="merge" from="Cylance" to="BlackBerry" price="$1.4 billion" caption="BlackBerry buys Cylance" eyebrow="November 2018" />,
    <Acquisition mode="split" from="BlackBerry" piece="Cylance" to="Arctic Wolf" price="$160m + shares" caption="Cylance's assets sold" eyebrow="December 2024" accent={C.brick} />,
    <Acquisition mode="offer" from="BlackBerry" to="Fairfax Financial" price="$9 a share" caption="A buyout offer" eyebrow="23 September 2013" accent={C.brick} />,
    <RulingStamp issuer="Ontario Securities Commission" date="February 2009" quote="“There was a fundamental failure of governance”" caption="Balsillie barred from boards" sub="For at least a year" eyebrow="February 2009" />,
    <NetworkOutage fail={["Europe", "Middle East", "Africa", "India"]} caption="Email and BBM down" eyebrow="10 October 2011" failAt={1} />,
    <KineticNumber range={[25, 50]} prefix="$" suffix=" million" label="A presidential endorsement" at={1.5} labelAt={0.4} />,
    <Factory name="General Motors" sub="RIM's first contract" product="car" />,
    <DeviceModel model="850" caption="BlackBerry 850" eyebrow="January 1999" steps={[{ callout: "Two-way email pager", target: "screen" }, { callout: "Runs on one AA", target: "battery", battery: true }]} beats={[1.4, 3]} />,
    <DeviceModel model="957" caption="BlackBerry 957" eyebrow="2000" steps={[{ callout: "A bigger screen", target: "screen" }, { callout: "Thumbwheel", target: "thumbwheel" }]} beats={[1.4, 3]} />,
    <DeviceModel model="5810" caption="BlackBerry 5810" eyebrow="2002" steps={[{ callout: "It made calls", target: "screen" }, { callout: "Through a headset", target: "headset", headset: true }]} beats={[1.4, 3]} />,
    <DeviceModel model="pearl" caption="BlackBerry Pearl" eyebrow="September 2006" steps={[{ callout: "Trackball", target: "trackball" }, { callout: "Two letters a key", target: "keyboard" }]} beats={[1.4, 3]} />,
    <DeviceModel model="bold9000" caption="BlackBerry Bold" eyebrow="2008" steps={[{ callout: "QWERTY keyboard", target: "keyboard" }, { callout: "Trackball", target: "trackball", screen: "email" }]} beats={[1.4, 3]} />,
    <DeviceModel model="storm" caption="BlackBerry Storm" eyebrow="November 2008" steps={[{ callout: "Touchscreen", target: "touchscreen" }, { callout: "It clicks", target: "screen", press: true }]} beats={[1.4, 3]} />,
    <DeviceModel model="playbook" caption="BlackBerry PlayBook" eyebrow="April 2011" steps={[{ callout: "A 7-inch tablet", target: "screen" }]} beats={[1.4]} />,
    <DeviceModel model="z10" caption="BlackBerry Z10" eyebrow="2013" steps={[{ callout: "Touchscreen", target: "touchscreen" }]} beats={[1.4]} />,
    <DeviceModel model="q10" caption="BlackBerry Q10" eyebrow="2013" steps={[{ callout: "QWERTY keyboard", target: "keyboard" }]} beats={[1.4]} />,
    <DeviceModel model="priv" caption="BlackBerry Priv" eyebrow="November 2015" steps={[{ callout: "Runs Android", target: "screen" }, { callout: "Slide-out keyboard", target: "keyboard", slide: true }]} beats={[1.4, 3]} />,
    <DeviceModel model="z10" pair={{ model: "q10" }} caption="The Z10 and the Q10" eyebrow="30 January 2013" steps={[{ callout: "Touchscreen", target: "touchscreen", spotlight: 0 }, { callout: "Keyboard", target: "keyboard", device: 1, spotlight: 1 }]} beats={[1.4, 3]} />,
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
