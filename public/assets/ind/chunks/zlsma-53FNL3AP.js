import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/zlsma.ts
import { taCore } from "oakscriptjs";
var defaultInputs = {
  length: 32,
  offset: 0,
  src: "close"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 32, min: 1 },
  { id: "offset", type: "int", title: "Offset", defval: 0, min: -500, max: 500 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "ZLSMA", color: "#FFEB3B", lineWidth: 3 }
];
var metadata = {
  title: "Zero Lag LSMA",
  shortTitle: "ZLSMA",
  overlay: true
};
var LinregRing = class {
  constructor(length, offset) {
    this.offset = offset;
    taCore.linreg([], length, offset);
    this.len = Math.floor(length);
  }
  len;
  /** The committed values (grown by doubling) */
  hist = new Float64Array(64);
  count = 0;
  pending = NaN;
  stepped = false;
  step(value) {
    this.stepped = true;
    this.pending = value;
    const len = this.len;
    if (this.count < len - 1)
      return NaN;
    const h = this.hist;
    const first = this.count - (len - 1);
    const last = this.count;
    for (let k = first; k < last; k++)
      if (isNaN(h[k]))
        return NaN;
    if (isNaN(value))
      return NaN;
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;
    for (let j = 0; j < len - 1; j++) {
      const x = j + 1;
      const y = h[first + j];
      sumX += x;
      sumY += y;
      sumXY += x * y;
      sumX2 += x * x;
    }
    sumX += len;
    sumY += value;
    sumXY += len * value;
    sumX2 += len * len;
    const slope = (len * sumXY - sumX * sumY) / (len * sumX2 - sumX * sumX);
    const intercept = sumY / len - slope * sumX / len + slope;
    return intercept + slope * (len - 1 - this.offset);
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    if (this.count === this.hist.length) {
      const grown = new Float64Array(this.count * 2);
      grown.set(this.hist);
      this.hist = grown;
    }
    this.hist[this.count++] = this.pending;
  }
};
function study(inputs) {
  const { length, offset, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const lsma = new LinregRing(length, offset);
      const lsma2 = new LinregRing(length, offset);
      const s = { lsma, lsma2, data: [], steps: [lsma, lsma2], vars: {}, lists: [], series: [] };
      s.series = [s.data];
      return s;
    },
    bar(s, i, bars) {
      const lsma = s.lsma.step(value(bars[i]));
      const lsma2 = s.lsma2.step(lsma);
      const eq = lsma - lsma2;
      s.data[i] = { time: bars[i].time, value: lsma + eq };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.data.slice() }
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
var ZLSMA = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  ZLSMA,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
