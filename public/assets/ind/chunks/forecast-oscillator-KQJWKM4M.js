import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/forecast-oscillator.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 14,
  src: "close"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 14, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "FOSC", color: "#2962FF", lineWidth: 2 }
];
var metadata = {
  title: "Forecast Oscillator",
  shortTitle: "FOSC",
  overlay: false
};
function study(inputs) {
  const { length, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const len = Math.floor(length);
  const linreg = (srcArr, i) => {
    if (i < len - 1)
      return NaN;
    const first = i - len + 1;
    for (let j = 0; j < len; j++)
      if (isNaN(srcArr[first + j]))
        return NaN;
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;
    for (let j = 0; j < len; j++) {
      const x = j + 1;
      const y = srcArr[first + j];
      sumX += x;
      sumY += y;
      sumXY += x * y;
      sumX2 += x * x;
    }
    const slope = (len * sumXY - sumX * sumY) / (len * sumX2 - sumX * sumX);
    const intercept = sumY / len - slope * sumX / len + slope;
    return intercept + slope * (len - 1);
  };
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      taStep.linreg(length, 0);
      const s = { srcArr: [], fosc: [], plot0: [], steps: [], vars: {}, lists: [], series: [] };
      s.series = [s.srcArr, s.fosc, s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const source = value(bars[i]);
      s.srcArr[i] = source;
      const tsf = linreg(s.srcArr, i);
      const v = (source - tsf) / source * 100;
      s.fosc[i] = v;
      const prev = i > 0 ? s.fosc[i - 1] : NaN;
      let color;
      if (v > prev)
        color = "#26A69A";
      else if (v < prev)
        color = "#EF5350";
      else
        color = "#2962FF";
      s.plot0[i] = { time: bars[i].time, value: v, color };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice() },
        hlines: [{ value: 0, options: { color: "#2962FF", linestyle: "dashed", title: "Zero" } }]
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
var ForecastOscillator = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  ForecastOscillator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
