import {
  alertStates
} from "./chunk-JJ5JHFUC.js";

// src/community/ict-implied-fair-value-gap.ts
import { taCore, compare, line, box, resetDrawings, setDrawingBar, drawingOutputs } from "oakscriptjs";
var defaultInputs = {
  thr: 30,
  ext: 8,
  extAvg: false,
  showBull: true,
  bullZone: "rgba(49, 121, 245, 0.5)",
  bullAvg: "#3179f5",
  showBear: true,
  bearZone: "rgba(255, 93, 0, 0.5)",
  bearAvg: "#ff5d00"
};
var inputConfig = [
  { id: "thr", type: "float", title: "Shadow Threshold %", defval: 30, min: 0, max: 100 },
  { id: "ext", type: "int", title: "IFVG Extension", defval: 8 },
  { id: "extAvg", type: "bool", title: "Extend Averages", defval: false },
  { id: "showBull", type: "bool", title: "Bullish IFVG", defval: true, group: "Style", inline: "bull" },
  { id: "bullZone", type: "color", title: "", defval: "rgba(49, 121, 245, 0.5)", group: "Style", inline: "bull" },
  { id: "bullAvg", type: "color", title: "", defval: "#3179f5", group: "Style", inline: "bull" },
  { id: "showBear", type: "bool", title: "Bearish IFVG", defval: true, group: "Style", inline: "bear" },
  { id: "bearZone", type: "color", title: "", defval: "rgba(255, 93, 0, 0.5)", group: "Style", inline: "bear" },
  { id: "bearAvg", type: "color", title: "", defval: "#ff5d00", group: "Style", inline: "bear" }
];
var plotConfig = [
  { id: "plot0", title: "Bullish IFVG Average", color: "#3179f5", lineWidth: 1 },
  { id: "plot1", title: "Bearish IFVG Average", color: "#ff5d00", lineWidth: 1 }
];
var metadata = {
  title: "ICT Implied Fair Value Gap (IFVG) [LuxAlgo]",
  shortTitle: "ICT Implied Fair Value Gap (IFVG) [LuxAlgo]",
  overlay: true
};
var MAX_OBJECTS = 500;
var alertConditions = [
  { id: "alert0", title: "Bullish IFVG", message: "Bullish IFVG detected" },
  { id: "alert1", title: "Bearish IFVG", message: "Bearish IFVG detected" }
];
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const thr = cfg.thr / 100;
  const ext = cfg.ext;
  const { gt } = compare;
  const o = (i) => i >= 0 ? bars[i].open : NaN;
  const h = (i) => i >= 0 ? bars[i].high : NaN;
  const l = (i) => i >= 0 ? bars[i].low : NaN;
  const c = (i) => i >= 0 ? bars[i].close : NaN;
  const body = (i) => Math.abs(c(i) - o(i));
  const bullIfvg = new Array(n).fill(false);
  const bearIfvg = new Array(n).fill(false);
  const bullAvgSeries = new Array(n);
  const bearAvgSeries = new Array(n);
  let bullIfvgAvg = NaN;
  let bearIfvgAvg = NaN;
  resetDrawings({ line: MAX_OBJECTS, box: MAX_OBJECTS });
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const r = h(i) - l(i);
    const b = body(i);
    const midBody = gt(body(i - 1), Math.max(b, body(i - 2)));
    const bullTop = (Math.min(c(i), o(i)) + l(i)) / 2;
    const bullBtm = (Math.max(c(i - 2), o(i - 2)) + h(i - 2)) / 2;
    const bull = midBody && compare.lt(l(i), h(i - 2)) && gt((Math.min(c(i), o(i)) - l(i)) / r, thr) && gt((h(i - 2) - Math.max(c(i - 2), o(i - 2))) / r, thr) && gt(bullTop, bullBtm);
    const bearTop = (Math.min(c(i - 2), o(i - 2)) + l(i - 2)) / 2;
    const bearBtm = (Math.max(c(i), o(i)) + h(i)) / 2;
    const bear = midBody && gt(h(i), l(i - 2)) && gt((h(i) - Math.max(c(i), o(i))) / r, thr) && gt((Math.min(c(i - 2), o(i - 2)) - l(i - 2)) / r, thr) && gt(bearTop, bearBtm);
    bullIfvg[i] = bull;
    bearIfvg[i] = bear;
    if (bull && cfg.showBull) {
      bullIfvgAvg = (bullTop + bullBtm) / 2;
      box.new(
        i - 2,
        bullTop,
        i + ext,
        bullBtm,
        cfg.bullAvg,
        void 0,
        void 0,
        void 0,
        void 0,
        cfg.bullZone,
        void 0,
        void 0,
        "#363A45"
      );
      line.new(i - 2, bullIfvgAvg, i + ext, bullIfvgAvg, "bar_index", void 0, cfg.bullAvg);
    }
    if (bear && cfg.showBear) {
      bearIfvgAvg = (bearTop + bearBtm) / 2;
      box.new(
        i - 2,
        bearTop,
        i + ext,
        bearBtm,
        cfg.bearAvg,
        void 0,
        void 0,
        void 0,
        void 0,
        cfg.bearZone,
        void 0,
        void 0,
        "#363A45"
      );
      line.new(i - 2, bearIfvgAvg, i + ext, bearIfvgAvg, "bar_index", void 0, cfg.bearAvg);
    }
    bullAvgSeries[i] = bullIfvgAvg;
    bearAvgSeries[i] = bearIfvgAvg;
  }
  setDrawingBar(null);
  const bullSince = taCore.barssince(bullIfvg);
  const bearSince = taCore.barssince(bearIfvg);
  const v = (x) => Number.isFinite(x) ? x : NaN;
  const plot0 = bars.map((bar, i) => ({
    time: bar.time,
    value: v(bullAvgSeries[i]),
    color: gt(bullSince[i], ext) && cfg.extAvg ? cfg.bullAvg : "transparent"
  }));
  const plot1 = bars.map((bar, i) => ({
    time: bar.time,
    value: v(bearAvgSeries[i]),
    color: gt(bearSince[i], ext) && cfg.extAvg ? cfg.bearAvg : "transparent"
  }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1 },
    ...drawingOutputs(bars),
    // alertcondition(bull_ifvg, 'Bullish IFVG') / alertcondition(bear_ifvg, 'Bearish IFVG')
    alerts: alertStates(alertConditions, bars, [bullIfvg, bearIfvg])
  };
}
var IctImpliedFairValueGap = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  IctImpliedFairValueGap,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
