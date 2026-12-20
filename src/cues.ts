// Absolute cue times in seconds, matched to the voiceover (public/vo/blackberry-60.mp3).
// Regenerate with scripts/cues-from-alignment.mjs after re-recording.
export const CUES = {
  total: 63,
  // scene boundaries
  s1: 0, // cold open
  s2: 9.6, // origin timeline
  s3: 19.2, // market value
  s4: 24.6, // line-up
  s5: 40.4, // share chart
  s6: 51.6, // shutdown
  s7: 58.6, // end card
  // beats
  presidents: 3.4,
  wallStreet: 4.8,
  crackberry: 7.4,
  y1984: 10.2,
  y1999: 14.0,
  pocket: 16.2,
  value: 20.2,
  iphone: 25.6,
  noKeyboard: 27.4,
  browser: 28.6,
  toy: 30.2,
  wrong: 34.0,
  apps: 35.0,
  android: 37.0,
  officeToo: 38.6,
  shareFall: 43.4,
  nothing: 47.6,
  y2016: 52.0,
  y2022: 55.2,
  delisted: 60.6,
};
export type Cues = typeof CUES;
