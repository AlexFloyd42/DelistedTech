import { C } from "../../theme";
import type { Row, SeriesDef } from "../../templates/BarLineChart";

// Gartner, worldwide smartphone sales to end users, share by OS (%). 2011: Canalys full-year shipments
// (no confirmed Gartner full-year figure). 2015-16: Q4 values. Source: videos/blackberry/facts.json chart_os_share.
export const OS_ROWS: Row[] = [
  { x: 2007, android: 0.0, ios: 2.7, blackberry: 9.6 },
  { x: 2008, android: 0.5, ios: 8.2, blackberry: 16.6 },
  { x: 2009, android: 3.9, ios: 14.4, blackberry: 19.9 },
  { x: 2010, android: 22.7, ios: 15.7, blackberry: 16.0 },
  { x: 2011, android: 48.8, ios: 19.1, blackberry: 10.5 },
  { x: 2012, android: 66.4, ios: 19.1, blackberry: 5.0 },
  { x: 2013, android: 78.4, ios: 15.6, blackberry: 1.9 },
  { x: 2014, android: 80.7, ios: 15.4, blackberry: 0.6 },
  { x: 2015, label: "Q4 '15", android: 80.7, ios: 17.7, blackberry: 0.2 },
  { x: 2016, label: "Q4 '16", android: 81.7, ios: 17.9, blackberry: 0.0 },
];

export const OS_SERIES: SeriesDef[] = [
  { key: "blackberry", label: "BlackBerry", color: C.amber },
  { key: "ios", label: "iOS", color: C.paper },
  { key: "android", label: "Android", color: C.verdigris },
];

export const OS_SOURCE = "Source: Gartner, smartphone sales to end users by OS. † 2011: Canalys shipments; 2015-16: Q4.";
