import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ma-cross-with-displacement.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  maPeriod1: 9,
  maPeriod2: 21,
  threshold: 1.1,
  bullishColor: color.green,
  bearishColor: color.red
};
var inputConfig = [
  { id: "maPeriod1", type: "int", title: "MA 1 Period", defval: 9, min: 1 },
  { id: "maPeriod2", type: "int", title: "MA 2 Period", defval: 21, min: 1 },
  {
    id: "threshold",
    type: "float",
    title: "Displacement Threshold (%)",
    defval: 1.1,
    min: 0.1,
    step: 0.1,
    tooltip: "Percentage of the candle size",
    group: "Candlesticks"
  },
  { id: "bullishColor", type: "color", title: "Bullish Displacement Color", defval: color.green, group: "Styles" },
  { id: "bearishColor", type: "color", title: "Bearish Displacement Color", defval: color.red }
];
var plotConfig = [
  { id: "plot0", title: "MA 1", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "MA 2", color: color.red, lineWidth: 1 }
];
var metadata = {
  title: "[TehThomas] - MA Cross with Displacement",
  shortTitle: "[TehThomas] - MA Cross with Displacement",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ma1 = new WindowSma(cfg.maPeriod1);
      const ma2 = new WindowSma(cfg.maPeriod2);
      const s = { ma1, ma2, ma1Data: [], ma2Data: [], barColors: [], steps: [ma1, ma2], vars: {}, lists: [], series: [] };
      s.lists = [s.barColors];
      s.series = [s.ma1Data, s.ma2Data];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const c = b.close;
      const c1 = i > 0 ? bars[i - 1].close : NaN;
      s.ma1Data[i] = { time: b.time, value: s.ma1.step(c), color: color.blue };
      s.ma2Data[i] = { time: b.time, value: s.ma2.step(c), color: color.red };
      const disp = gt(Math.abs(c - c1) / c1 * 100, cfg.threshold);
      const bullish = disp && gt(c, c1);
      const bearish = disp && gt(c1, c);
      if (bullish)
        s.barColors.push({ time: b.time, color: cfg.bullishColor });
      else if (bearish)
        s.barColors.push({ time: b.time, color: cfg.bearishColor });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.ma1Data.slice(), plot1: s.ma2Data.slice() },
        barColors: s.barColors.slice()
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
var MaCrossWithDisplacement = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MaCrossWithDisplacement,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
