import React from "react";
import { Composition, Still, continueRender, delayRender } from "remotion";
import { BlackBerryDemo as BlackBerryDemoV1 } from "./BlackBerryDemo";
import { BlackBerryDemo, TOTAL as BB_TOTAL } from "./videos/blackberry-demo/BlackBerryDemo";
import { BlackBerry, TOTAL as BLACKBERRY_TOTAL } from "./videos/blackberry/BlackBerry";
import { Habbo, HabboSheet, TOTAL as HABBO_TOTAL } from "./videos/habbo/Habbo";
import { CUES } from "./cues";
import { fontsReady } from "./theme";
import { GALLERY_COUNT, TemplateGallery } from "./dev/TemplateGallery";
import { HabboThumbA, HabboThumbB } from "./thumbnails/HabboThumbs";
import { ThumbA, ThumbB } from "./thumbnails/BlackBerryThumbs";

const handle = delayRender("Loading fonts");
fontsReady.then(() => continueRender(handle));

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Habbo" component={Habbo} durationInFrames={Math.round(HABBO_TOTAL * 30)} fps={30} width={1920} height={1080} defaultProps={{ voiceover: "vo/habbo.mp3", music: true }} />
      <Composition id="HabboSheet" component={HabboSheet} durationInFrames={Math.round(HABBO_TOTAL * 30)} fps={30} width={1920} height={1080} />
      <Composition
        id="BlackBerry"
        component={BlackBerry}
        durationInFrames={Math.round(BLACKBERRY_TOTAL * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ voiceover: "vo/blackberry.mp3", music: "curve" }}
      />
      <Composition
        id="BlackBerryDemo"
        component={BlackBerryDemo}
        durationInFrames={Math.round(BB_TOTAL * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ voiceover: "vo/blackberry-demo.mp3", music: "curve" }}
      />
      <Composition
        id="BlackBerryDemoV1"
        component={BlackBerryDemoV1}
        durationInFrames={Math.round(CUES.total * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ voiceover: "vo/blackberry-60.mp3", photo: "", photoCredit: "" }}
      />
      <Still id="HabboThumbA" component={HabboThumbA} width={1280} height={720} />
      <Still id="HabboThumbB" component={HabboThumbB} width={1280} height={720} />
      <Still id="BlackBerryThumbA" component={ThumbA} width={1280} height={720} />
      <Still id="BlackBerryThumbB" component={ThumbB} width={1280} height={720} />
      <Composition id="TemplateGallery" component={TemplateGallery} durationInFrames={GALLERY_COUNT * 180} fps={30} width={1920} height={1080} />
    </>
  );
};
