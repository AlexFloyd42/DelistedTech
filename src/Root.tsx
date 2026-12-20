import React from "react";
import { Composition, continueRender, delayRender } from "remotion";
import { BlackBerryDemo } from "./BlackBerryDemo";
import { ClubPenguinDemo, CP_TOTAL_FRAMES } from "./videos/club-penguin/ClubPenguinDemo";
import { CUES } from "./cues";
import { fontsReady } from "./theme";

const handle = delayRender("Loading fonts");
fontsReady.then(() => continueRender(handle));

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="BlackBerryDemo"
        component={BlackBerryDemo}
        durationInFrames={Math.round(CUES.total * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ voiceover: "vo/blackberry-60.mp3", photo: "", photoCredit: "" }}
      />
      <Composition
        id="ClubPenguinDemo"
        component={ClubPenguinDemo}
        durationInFrames={CP_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
