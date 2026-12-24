import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/chop-zone.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [
  { id: "plot0", title: "Chop Zone", color: "#26C6DA", lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "Chop Zone",
  shortTitle: "Chop Zone",
  overlay: false
};
var COLOR_TURQUOISE = "#26C6DA";
var COLOR_DARK_GREEN = "#43A047";
var COLOR_PALE_GREEN = "#A5D6A7";
var COLOR_LIME = "#009688";
var COLOR_DARK_RED = "#D50000";
var COLOR_RED = "#E91E63";
var COLOR_ORANGE = "#FF6D00";
var COLOR_LIGHT_ORANGE = "#FFB74D";
var COLOR_YELLOW = "#FDD835";
function getChopZoneColor(emaAngle) {
  if (emaAngle >= 5)
    return COLOR_TURQUOISE;
  if (emaAngle >= 3.57)
    return COLOR_DARK_GREEN;
  if (emaAngle >= 2.14)
    return COLOR_PALE_GREEN;
  if (emaAngle >= 0.71)
    return COLOR_LIME;
  if (emaAngle <= -5)
    return COLOR_DARK_RED;
  if (emaAngle <= -3.57)
    return COLOR_RED;
  if (emaAngle <= -2.14)
    return COLOR_ORANGE;
  if (emaAngle <= -0.71)
    return COLOR_LIGHT_ORANGE;
  return COLOR_YELLOW;
}
function study(_inputs) {
  const periods = 30;
  const pi = Math.PI;
  return {
    init() {
      const ema = taStep.ema(34);
      const hi = new WindowExtreme(false, periods);
      const lo = new WindowExtreme(true, periods);
      const s = { ema, hi, lo, plotData: [], steps: [ema, hi, lo], vars: { prevEma34: NaN }, lists: [], series: [] };
      s.series = [s.plotData];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const avg = (bar.high + bar.low + bar.close) / 3;
      const ema34 = s.ema.step(bar.close);
      const prevEma34 = i > 0 ? s.vars.prevEma34 : null;
      s.vars.prevEma34 = ema34;
      const hh = s.hi.step(bar.high);
      const ll = s.lo.step(bar.low);
      if (ema34 == null || prevEma34 == null || hh == null || ll == null || hh === ll) {
        s.plotData[i] = { time: bar.time, value: 1, color: COLOR_YELLOW };
        return;
      }
      const span = 25 / (hh - ll) * ll;
      const y2 = (prevEma34 - ema34) / avg * span;
      const c = Math.sqrt(1 + y2 * y2);
      let emaAngle = Math.round(180 * Math.acos(1 / c) / pi);
      if (y2 > 0)
        emaAngle = -emaAngle;
      s.plotData[i] = { time: bar.time, value: 1, color: getChopZoneColor(emaAngle) };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plotData.slice() }
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var ChopZone = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  ChopZone,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
