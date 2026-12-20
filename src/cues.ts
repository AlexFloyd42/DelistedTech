// Absolute cue times in seconds, matched to the voiceover (public/vo/blackberry-60.mp3, 62.56 s).
// Derived from pauses found with: ffmpeg -i public/vo/blackberry-60.mp3 -af silencedetect=noise=-35dB:d=0.18 -f null -
export const CUES = {
  total: 65.5,
  // scene boundaries
  s1: 0, // cold open
  s2: 9.9, // origin timeline
  s3: 20.8, // market value
  s4: 25.9, // line-up
  s5: 45.2, // share chart
  s6: 50.7, // shutdown
  s7: 58.6, // end card
  // beats
  presidents: 4.07,
  wallStreet: 5.55,
  crackberry: 8.75,
  y1984: 10.6,
  y1999: 16.54,
  value: 21.2,
  iphone: 27.8,
  noKeyboard: 29.8,
  browser: 30.9,
  toy: 33.9,
  wrong: 37.33,
  apps: 39.0,
  android: 41.5,
  officeToo: 43.9,
  shareFall: 47.0,
  nothing: 49.4,
  y2016: 51.0,
  y2022: 54.4,
  switchedOff: 56.8,
  drawer: 61.2,
  delisted: 62.6,
};
export type Cues = typeof CUES;
