import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// "Ledger" house style tokens
export const C = {
  ink: "#12161C",
  slate: "#2A313B",
  paper: "#E9E4DA",
  amber: "#E8A33D", // subject / rise
  verdigris: "#3C9A8F", // money / positive
  brick: "#C2523C", // danger / fall
  fog: "#7C8590",
};

export const F = {
  head: "Archivo, sans-serif",
  body: "Inter, sans-serif",
  mono: "'IBM Plex Mono', monospace",
};

export const FPS = 30;

export const fontsReady = Promise.all([
  loadFont({ family: "Archivo", url: staticFile("fonts/Archivo-VF.ttf"), weight: "100 900" }),
  loadFont({ family: "Inter", url: staticFile("fonts/Inter-VF.ttf"), weight: "100 900" }),
  loadFont({ family: "IBM Plex Mono", url: staticFile("fonts/IBMPlexMono-Regular.ttf"), weight: "400" }),
  loadFont({ family: "IBM Plex Mono", url: staticFile("fonts/IBMPlexMono-Medium.ttf"), weight: "500" }),
]);
