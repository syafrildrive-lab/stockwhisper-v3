import {
  WindowSum,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/bbtrend.ts
import { taCore } from "oakscriptjs";
var defaultInputs = {
  shortLength: 20,
  longLength: 50,
  stdDev: 2
};
var inputConfig = [
  { id: "shortLength", type: "int", title: "Short BB Length", defval: 20, min: 1 },
  { id: "longLength", type: "int", title: "Long BB Length", defval: 50, min: 1 },
  { id: "stdDev", type: "float", title: "StdDev", defval: 2, min: 1e-3 }
];
var plotConfig = [
  { id: "plot0", title: "BBTrend", color: "#089981", lineWidth: 1, style: "columns" }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, color: "#787B86", linestyle: "solid", title: "Zero Line" }
];
var metadata = {
  title: "BBTrend",
  shortTitle: "BBTrend",
  overlay: false
};
var POS_STRONG = "#089981BF";
var POS_WEAK = "#08998180";
var NEG_WEAK = "#F2364580";
var NEG_STRONG = "#F23645BF";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a - b) && !lt(a, b);
var le = (a, b) => !Number.isNaN(a - b) && !gt(a, b);
var SmaStdevStep = class {
  sums;
  squares;
  len;
  /** ta.sma of the last step */
  mean = NaN;
  constructor(length) {
    taCore.sma([], length);
    taCore.stdev([], length);
    this.len = Math.floor(length);
    this.sums = new WindowSum(length);
    this.squares = new WindowSum(length);
  }
  /** Steps the bar's value: the stdev (the sma in `mean`) */
  step(value) {
    const sum = this.sums.step(value);
    const sq = this.squares.step(value === void 0 || value === null || !Number.isFinite(value) ? NaN : value * value);
    const mean = sum / this.len;
    this.mean = mean;
    const v = sq / this.len - mean * mean;
    return Number.isNaN(v) ? NaN : v > 0 ? Math.sqrt(v) : 0;
  }
  commit() {
    this.sums.commit();
    this.squares.commit();
  }
};
function study(inputs) {
  const { shortLength, longLength, stdDev } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const short = new SmaStdevStep(shortLength);
      const long = new SmaStdevStep(longLength);
      const s = {
        short,
        long,
        data: [],
        steps: [short, long],
        vars: { prevBBTrend: NaN },
        lists: [],
        series: []
      };
      s.series = [s.data];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const close = bar.close;
      const shortStdev = s.short.step(close);
      const sM = s.short.mean;
      const sU = sM + shortStdev * stdDev;
      const sL = sM - shortStdev * stdDev;
      const longStdev = s.long.step(close);
      const longMiddle = s.long.mean;
      const lU = longMiddle + longStdev * stdDev;
      const lL = longMiddle - longStdev * stdDev;
      if (sM === 0) {
        s.data[i] = { time: bar.time, value: NaN };
        return;
      }
      const bbTrend = (Math.abs(sL - lL) - Math.abs(sU - lU)) / sM * 100;
      const prevBBTrend = s.vars.prevBBTrend;
      let color;
      if (gt(bbTrend, 0) && ge(bbTrend, prevBBTrend))
        color = POS_STRONG;
      else if (gt(bbTrend, 0) && lt(bbTrend, prevBBTrend))
        color = POS_WEAK;
      else if (lt(bbTrend, 0) && gt(bbTrend, prevBBTrend))
        color = NEG_WEAK;
      else if (lt(bbTrend, 0) && le(bbTrend, prevBBTrend))
        color = NEG_STRONG;
      else
        color = POS_WEAK;
      s.vars.prevBBTrend = bbTrend;
      s.data[i] = { time: bar.time, value: bbTrend, color };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.data.slice()
        }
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
var BBTrend = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig
};
export {
  BBTrend,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
