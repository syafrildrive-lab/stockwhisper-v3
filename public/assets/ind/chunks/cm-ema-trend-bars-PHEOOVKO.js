import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cm-ema-trend-bars.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  emaLength: 34,
  showEma: true
};
var inputConfig = [
  { id: "emaLength", type: "int", title: "EMA Length", defval: 34, min: 1 },
  { id: "showEma", type: "bool", title: "Show EMA", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "EMA", color: "#2962FF", lineWidth: 2 }
];
var metadata = {
  title: "CM EMA Trend Bars",
  shortTitle: "CM EMA",
  overlay: true
};
function study(inputs) {
  const { emaLength, showEma } = { ...defaultInputs, ...inputs };
  const warmup = emaLength;
  return {
    init() {
      const ema = taStep.ema(emaLength);
      const s = { ema, emaPlot: [], barColors: [], steps: [ema], vars: {}, lists: [], series: [] };
      s.lists = [s.barColors];
      s.series = [s.emaPlot];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.ema.step(b.close);
      if (i < warmup || v == null) {
        s.emaPlot[i] = { time: b.time, value: NaN };
        return;
      }
      const hlc3 = (b.high + b.low + b.close) / 3;
      const bullish = hlc3 >= v;
      const color = bullish ? "#00E676" : "#FF5252";
      s.barColors.push({ time: b.time, color });
      s.emaPlot[i] = { time: b.time, value: showEma ? v : NaN, color };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.emaPlot.slice() },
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
var CMEMATrendBars = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CMEMATrendBars,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
