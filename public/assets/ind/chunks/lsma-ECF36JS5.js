import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/lsma.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 25,
  offset: 0,
  src: "close"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 25 },
  { id: "offset", type: "int", title: "Offset", defval: 0 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "LSMA", color: "#FF6D00", lineWidth: 1 }
];
var metadata = {
  title: "Least Squares Moving Average",
  shortTitle: "LSMA",
  overlay: true
};
var LinregWindow = class {
  constructor(length, offset) {
    this.offset = offset;
    taStep.linreg(length, offset);
    this.len = Math.floor(length);
  }
  values = [];
  pending = NaN;
  stepped = false;
  len;
  step(value) {
    this.stepped = true;
    this.pending = value;
    const len = this.len;
    const vals = this.values;
    const n = vals.length;
    if (n < len - 1)
      return NaN;
    const first = n - len + 1;
    if (isNaN(value))
      return NaN;
    for (let j = 0; j < len - 1; j++)
      if (isNaN(vals[first + j]))
        return NaN;
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;
    for (let j = 0; j < len; j++) {
      const x = j + 1;
      const y = j === len - 1 ? value : vals[first + j];
      sumX += x;
      sumY += y;
      sumXY += x * y;
      sumX2 += x * x;
    }
    const slope = (len * sumXY - sumX * sumY) / (len * sumX2 - sumX * sumX);
    const intercept = sumY / len - slope * sumX / len + slope;
    return intercept + slope * (len - 1 - this.offset);
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.values.push(this.pending);
    if (this.values.length > this.len * 2 + 1024)
      this.values = this.values.slice(-this.len);
  }
};
function study(inputs) {
  const { length, src, offset } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const lsma = new LinregWindow(length, offset);
      const s = { lsma, plotData: [], steps: [lsma], vars: {}, lists: [], series: [] };
      s.series = [s.plotData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      s.plotData[i] = { time: b.time, value: s.lsma.step(value(b)) };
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
var LSMA = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  LSMA,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
