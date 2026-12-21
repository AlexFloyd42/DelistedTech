import React from "react";
import { Composition, continueRender, delayRender } from "remotion";
import { BlackBerryDemo as BlackBerryDemoV1 } from "./BlackBerryDemo";
import { BlackBerryDemo, TOTAL as BB_TOTAL } from "./videos/blackberry-demo/BlackBerryDemo";
import { CUES } from "./cues";
import { fontsReady } from "./theme";
import { TemplateGallery } from "./dev/TemplateGallery";

const handle = delayRender("Loading fonts");
fontsReady.then(() => continueRender(handle));

export const RemotionRoot: React.FC = () => {
  return (
    <>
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
      <Composition id="TemplateGallery" component={TemplateGallery} durationInFrames={7 * 180} fps={30} width={1920} height={1080} />
    </>
  );
};
