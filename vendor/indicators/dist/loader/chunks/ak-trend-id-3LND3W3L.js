import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ak-trend-id.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  input1: 3,
  input2: 8,
  src: "close"
};
var inputConfig = [
  { id: "input1", type: "int", title: "Fast EMA", defval: 3, min: 1 },
  { id: "input2", type: "int", title: "Slow EMA", defval: 8, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "Zero Line", color: "#FFFFFF", lineWidth: 1 },
  { id: "plot1", title: "Spread", color: "#26A69A", lineWidth: 2 }
];
var metadata = {
  title: "AK TREND ID",
  shortTitle: "AKTID",
  overlay: false
};
function study(inputs) {
  const { input1, input2, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const warmup = Math.max(input1, input2);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const fast = taStep.ema(input1);
      const slow = taStep.ema(input2);
      const s = { fast, slow, plot0: [], plot1: [], barColors: [], steps: [fast, slow], vars: {}, lists: [], series: [] };
      s.lists = [s.barColors];
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = value(b);
      const f = s.fast.step(v);
      const sl = s.slow.step(v);
      s.plot0[i] = { time: b.time, value: i < warmup ? NaN : 0 };
      if (i < warmup || f == null || sl == null || isNaN(f) || isNaN(sl)) {
        s.plot1[i] = { time: b.time, value: NaN };
      } else {
        const bspread = (f - sl) * 1.001;
        s.plot1[i] = { time: b.time, value: bspread, color: bspread > 0 ? "#00FF00" : "#FF0000" };
      }
      if (i >= warmup && f != null && sl != null) {
        const bspread = (f - sl) * 1.001;
        s.barColors.push({ time: b.time, color: bspread > 0 ? "#008000" : "#FF0000" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice() },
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
var AKTrendID = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  AKTrendID,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
