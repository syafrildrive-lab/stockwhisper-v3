import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/inside-bar-coloring-w-alerts.ts
import { str } from "oakscriptjs";
var defaultInputs = {
  bullishInsideColor: "#FCE601",
  bearishInsideColor: "#FC9D0F",
  bullishHistoricalColor: "#FCE60180",
  bearishHistoricalColor: "#FC9D0F80",
  showHistorical: true,
  showCurrentOnly: false,
  alertOnInsideBar: false,
  showMarkers: false,
  markerPosition: "Above"
};
var inputConfig = [
  { id: "bullishInsideColor", type: "color", title: "Bullish Inside Bar (Close \u2265 Open)", defval: "#FCE601", group: "Color Settings" },
  { id: "bearishInsideColor", type: "color", title: "Bearish Inside Bar (Close < Open)", defval: "#FC9D0F", group: "Color Settings" },
  { id: "bullishHistoricalColor", type: "color", title: "Historical Bullish Inside Bar", defval: "#FCE60180", group: "Color Settings" },
  { id: "bearishHistoricalColor", type: "color", title: "Historical Bearish Inside Bar", defval: "#FC9D0F80", group: "Color Settings" },
  { id: "showHistorical", type: "bool", title: "Show Historical Inside Bars", defval: true, group: "Display Settings" },
  { id: "showCurrentOnly", type: "bool", title: "Highlight Current Bar Only", defval: false, group: "Display Settings" },
  { id: "alertOnInsideBar", type: "bool", title: "Enable Inside Bar Alerts", defval: false, group: "Display Settings" },
  { id: "showMarkers", type: "bool", title: "Show Markers Above/Below Inside Bars", defval: false, group: "Display Settings" },
  { id: "markerPosition", type: "string", title: "Marker Position", defval: "Above", options: ["Above", "Below"], group: "Display Settings" }
];
var plotConfig = [];
var metadata = {
  title: "Inside Bar Coloring",
  shortTitle: "Inside Bar Coloring",
  overlay: true
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const { bullishInsideColor, bearishInsideColor, bullishHistoricalColor, bearishHistoricalColor } = cfg;
  const { showHistorical, showCurrentOnly, showMarkers, markerPosition } = cfg;
  const n = bars.length;
  const markerLocation = markerPosition === "Above" ? "aboveBar" : "belowBar";
  const markerStyle = markerPosition === "Above" ? "triangleDown" : "triangleUp";
  const markers = [];
  const barColors = [];
  const alertCalls = [];
  for (let i = 0; i < n; i++) {
    const { time, open, high, low, close } = bars[i];
    const high1 = i > 0 ? bars[i - 1].high : NaN;
    const low1 = i > 0 ? bars[i - 1].low : NaN;
    const isInsideBar = le(high, high1) && ge(low, low1);
    const isBullish = ge(close, open);
    const isRealtime = !barIsConfirmed(i);
    const isCurrentBar = isRealtime && i === n - 1;
    let barColor;
    if (!isInsideBar)
      barColor = null;
    else if (showCurrentOnly && !isCurrentBar)
      barColor = null;
    else if (isCurrentBar)
      barColor = isBullish ? bullishInsideColor : bearishInsideColor;
    else if (showHistorical)
      barColor = isBullish ? bullishHistoricalColor : bearishHistoricalColor;
    else
      barColor = null;
    if (barColor !== null)
      barColors.push({ time, color: barColor });
    if (showMarkers && isInsideBar) {
      const markerColor = isBullish ? bullishInsideColor : bearishInsideColor;
      markers.push({ time, position: markerLocation, shape: markerStyle, color: markerColor, size: "tiny" });
    }
    if (cfg.alertOnInsideBar && isInsideBar && barIsConfirmed(i)) {
      const message = "Inside Bar Detected: " + (isBullish ? "Bullish" : "Bearish") + " | High: " + str.tostring(high) + " | Low: " + str.tostring(low);
      alertCalls.push({ time, message, freq: "once_per_bar" });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    barColors,
    alertCalls
  };
}
var hasAlertFunction = true;
var InsideBarColoringWAlerts = { calculate, metadata, defaultInputs, inputConfig, plotConfig, hasAlertFunction };
export {
  InsideBarColoringWAlerts,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
