import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/coral-trend.ts
var defaultInputs = {
  smoothingPeriod: 21,
  constantD: 0.4,
  src: "close",
  enableBarColor: false,
  ribbonMode: false
};
var inputConfig = [
  { id: "smoothingPeriod", type: "int", title: "Smoothing Period", defval: 21, min: 1 },
  { id: "constantD", type: "float", title: "Constant D", defval: 0.4, min: 0.01, max: 0.99, step: 0.01 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "enableBarColor", type: "bool", title: "Enable Bar Color", defval: false },
  { id: "ribbonMode", type: "bool", title: "Ribbon Mode", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "Coral Trend", color: "#2962FF", lineWidth: 3, style: "circles" }
];
var metadata = {
  title: "Coral Trend",
  shortTitle: "Coral",
  overlay: true
};
function study(inputs) {
  const { smoothingPeriod, constantD, src, enableBarColor, ribbonMode } = { ...defaultInputs, ...inputs };
  const source = barSource(src);
  const cd = constantD;
  const di = (smoothingPeriod - 1) / 2 + 1;
  const c1 = 2 / (di + 1);
  const c2 = 1 - c1;
  const c3 = 3 * (cd * cd + cd * cd * cd);
  const c4 = -3 * (2 * cd * cd + cd + cd * cd * cd);
  const c5 = 3 * cd + 1 + cd * cd * cd + 3 * cd * cd;
  const warmup = smoothingPeriod;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const s = {
        bfrArr: [],
        data: [],
        barColors: [],
        bgColors: [],
        steps: [],
        vars: { i1: 0, i2: 0, i3: 0, i4: 0, i5: 0, i6: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.barColors, s.bgColors];
      s.series = [s.bfrArr, s.data];
      return s;
    },
    bar(s, idx, bars) {
      const v = s.vars;
      const x = source(bars[idx]) ?? 0;
      v.i1 = c1 * x + c2 * v.i1;
      v.i2 = c1 * v.i1 + c2 * v.i2;
      v.i3 = c1 * v.i2 + c2 * v.i3;
      v.i4 = c1 * v.i3 + c2 * v.i4;
      v.i5 = c1 * v.i4 + c2 * v.i5;
      v.i6 = c1 * v.i5 + c2 * v.i6;
      const value = -cd * cd * cd * v.i6 + c3 * v.i5 + c4 * v.i4 + c5 * v.i3;
      s.bfrArr[idx] = value;
      const time = bars[idx].time;
      if (idx < warmup) {
        s.data[idx] = { time, value: NaN };
        return;
      }
      const prev = idx > 0 ? s.bfrArr[idx - 1] : value;
      const color = value > prev ? "#26A69A" : value < prev ? "#EF5350" : "#2962FF";
      if (enableBarColor)
        s.barColors.push({ time, color });
      if (ribbonMode)
        s.bgColors.push({ time, color: value > prev ? "rgba(38,166,154,0.15)" : value < prev ? "rgba(239,83,80,0.15)" : "rgba(41,98,255,0.15)" });
      s.data[idx] = { time, value, color };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.data.slice() },
        barColors: s.barColors.slice(),
        bgColors: s.bgColors.slice()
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
var CoralTrend = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CoralTrend,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
