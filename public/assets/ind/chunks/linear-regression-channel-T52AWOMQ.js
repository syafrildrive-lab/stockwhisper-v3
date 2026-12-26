import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/linear-regression-channel.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 300
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 300, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "LinReg High", color: "#2962FF", lineWidth: 1 },
  { id: "plot1", title: "LinReg Low", color: "#2962FF", lineWidth: 1 },
  { id: "plot2", title: "Lower Band", color: "#26A69A", lineWidth: 1 },
  { id: "plot3", title: "Upper Band", color: "#26A69A", lineWidth: 1 }
];
var metadata = {
  title: "Linear Regression Channel",
  shortTitle: "LRC",
  overlay: true
};
function linregAt(src, i, len) {
  if (i < len - 1)
    return NaN;
  for (let j = 0; j < len; j++)
    if (isNaN(src[i - j]))
      return NaN;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumX2 = 0;
  for (let j = 0; j < len; j++) {
    const x = j + 1;
    const y = src[i - (len - 1 - j)];
    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumX2 += x * x;
  }
  const slope = (len * sumXY - sumX * sumY) / (len * sumX2 - sumX * sumX);
  const intercept = sumY / len - slope * sumX / len + slope;
  return intercept + slope * (len - 1);
}
function study(inputs) {
  const { length } = { ...defaultInputs, ...inputs };
  const len = Math.floor(length);
  const warmup = length;
  return {
    init() {
      const s = {
        high: [],
        low: [],
        devHigh: taStep.stdev(),
        devLow: taStep.stdev(),
        aArr: [],
        bArr: [],
        devHighArr: [],
        devLowArr: [],
        plots: [[], [], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.devHigh, s.devLow];
      s.series = [s.high, s.low, s.aArr, s.bArr, s.devHighArr, s.devLowArr, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const time = bar.time;
      s.high[i] = bar.high;
      s.low[i] = bar.low;
      const av = linregAt(s.high, i, len);
      const bv = linregAt(s.low, i, len);
      const dh = s.devHigh.step(bar.high, length);
      const dl = s.devLow.step(bar.low, length);
      s.aArr[i] = av;
      s.bArr[i] = bv;
      s.devHighArr[i] = dh;
      s.devLowArr[i] = dl;
      const p = s.plots;
      p[0][i] = i < warmup || isNaN(av) ? { time, value: NaN } : { time, value: av };
      p[1][i] = i < warmup || isNaN(bv) ? { time, value: NaN } : { time, value: bv };
      if (i < warmup || isNaN(bv) || isNaN(dl))
        p[2][i] = { time, value: NaN };
      else {
        const val = bv - dl;
        let color = "#26A69A";
        if (i > warmup)
          color = val > s.bArr[i - 1] - s.devLowArr[i - 1] ? "#26A69A" : "#EF5350";
        p[2][i] = { time, value: val, color };
      }
      if (i < warmup || isNaN(av) || isNaN(dh))
        p[3][i] = { time, value: NaN };
      else {
        const val = av + dh;
        let color = "#26A69A";
        if (i > warmup)
          color = val > s.aArr[i - 1] + s.devHighArr[i - 1] ? "#26A69A" : "#EF5350";
        p[3][i] = { time, value: val, color };
      }
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": p[0].slice(), "plot1": p[1].slice(), "plot2": p[2].slice(), "plot3": p[3].slice() }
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
var LinearRegressionChannel = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  LinearRegressionChannel,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
