import {
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/gaussian-channel.ts
import { taCore } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  mult: 2,
  src: "close"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 20, min: 1 },
  { id: "mult", type: "float", title: "Multiplier", defval: 2, min: 0.1, step: 0.1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "Center", color: "#FF6D00", lineWidth: 2 },
  { id: "plot1", title: "Upper", color: "#2962FF", lineWidth: 1 },
  { id: "plot2", title: "Lower", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "Gaussian Channel",
  shortTitle: "GC",
  overlay: true
};
function linregAt(source, i, length, offset) {
  const len = Math.floor(length);
  if (i < len - 1)
    return NaN;
  for (let j = 0; j < len; j++)
    if (isNaN(source[i - j]))
      return NaN;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumX2 = 0;
  for (let j = 0; j < len; j++) {
    const x = j + 1;
    const y = source[i - (len - 1 - j)];
    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumX2 += x * x;
  }
  const slope = (len * sumXY - sumX * sumY) / (len * sumX2 - sumX * sumX);
  const intercept = sumY / len - slope * sumX / len + slope;
  return intercept + slope * (len - 1 - offset);
}
function study(inputs) {
  const { length, mult, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const warmup = length;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      taCore.linreg([], length, 0);
      const dev = new WindowStdev(length);
      const s = {
        dev,
        centerArr: [],
        sourceArr: [],
        plot0: [],
        plot1: [],
        plot2: [],
        fillColors: [],
        barColors: [],
        steps: [dev],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = [s.centerArr, s.sourceArr, s.plot0, s.plot1, s.plot2, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const sv = value(b);
      s.sourceArr[i] = sv;
      const v = linregAt(s.sourceArr, i, length, 0);
      const d0 = s.dev.step(sv);
      s.centerArr[i] = v;
      const centerArr = s.centerArr;
      let fc;
      if (i < warmup)
        fc = "#cccccc";
      else {
        const curr = centerArr[i] ?? 0;
        const prev = i > 0 ? centerArr[i - 1] ?? 0 : 0;
        fc = curr > prev ? "#0aff68" : curr < prev ? "#ff0a5a" : "#cccccc";
      }
      const c = v ?? NaN;
      const d = d0 ?? NaN;
      s.plot0[i] = { time: b.time, value: i < warmup ? NaN : v ?? NaN, color: fc };
      s.plot1[i] = { time: b.time, value: i < warmup ? NaN : c + mult * d, color: fc };
      s.plot2[i] = { time: b.time, value: i < warmup ? NaN : c - mult * d, color: fc };
      if (i >= warmup) {
        const sc = s.sourceArr[i] ?? 0;
        const sPrev = s.sourceArr[i - 1] ?? 0;
        const f = centerArr[i] ?? 0;
        const dd = d0 ?? 0;
        const hb = f + mult * dd;
        const lb = f - mult * dd;
        let color;
        if (sc > sPrev && sc > f && sc < hb)
          color = "#0aff68";
        else if (sc > sPrev && sc >= hb)
          color = "#0aff1b";
        else if (sc <= sPrev && sc > f)
          color = "#00752d";
        else if (sc < sPrev && sc < f && sc > lb)
          color = "#ff0a5a";
        else if (sc < sPrev && sc <= lb)
          color = "#ff0a11";
        else if (sc >= sPrev && sc < f)
          color = "#990032";
        else
          color = "#cccccc";
        s.barColors.push({ time: b.time, color });
      }
      s.fillColors[i] = fc === "#0aff68" ? "rgba(10, 255, 104, 0.2)" : fc === "#ff0a5a" ? "rgba(255, 10, 90, 0.2)" : "rgba(204, 204, 204, 0.2)";
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plot2": s.plot2.slice() },
        fills: [{ plot1: "plot1", plot2: "plot2", options: { color: "#cccccc33" }, colors: s.fillColors.slice() }],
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
var GaussianChannel = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  GaussianChannel,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
