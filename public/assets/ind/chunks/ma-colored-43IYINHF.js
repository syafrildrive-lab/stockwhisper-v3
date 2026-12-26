import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ma-colored.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  emaLength: 8,
  smaLength: 8,
  src: "close"
};
var inputConfig = [
  { id: "emaLength", type: "int", title: "EMA Length", defval: 8, min: 1 },
  { id: "smaLength", type: "int", title: "SMA Length", defval: 8, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "EMA", color: "#26A69A", lineWidth: 3 },
  { id: "plot1", title: "SMA", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "Moving Average Colored",
  shortTitle: "MAC",
  overlay: true
};
function study(inputs) {
  const { emaLength, smaLength, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const point = (arr, i, length, time) => {
    if (i < length)
      return { time, value: NaN };
    const val = arr[i] ?? NaN;
    const prev = i > 0 ? arr[i - 1] ?? val : val;
    const color = val > prev ? "#26A69A" : val < prev ? "#EF5350" : "#2962FF";
    return { time, value: val, color };
  };
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const ema = taStep.ema(emaLength);
      const sma = new WindowSma(smaLength);
      const s = {
        ema,
        sma,
        emaArr: [],
        smaArr: [],
        emaPlot: [],
        smaPlot: [],
        steps: [ema, sma],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.emaArr, s.smaArr, s.emaPlot, s.smaPlot];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = value(b);
      s.emaArr[i] = s.ema.step(v);
      s.smaArr[i] = s.sma.step(v);
      s.emaPlot[i] = point(s.emaArr, i, emaLength, b.time);
      s.smaPlot[i] = point(s.smaArr, i, smaLength, b.time);
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.emaPlot.slice(), "plot1": s.smaPlot.slice() }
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
var MAColored = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MAColored,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
