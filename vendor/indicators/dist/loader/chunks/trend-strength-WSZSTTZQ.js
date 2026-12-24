import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/trend-strength.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 14,
  bullishColor: "#0899811A",
  bearishColor: "#F236451A"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 14, min: 2 },
  { id: "bullishColor", type: "color", title: "Bullish Color", defval: "#0899811A" },
  { id: "bearishColor", type: "color", title: "Bearish Color", defval: "#F236451A" }
];
var plotConfig = [
  { id: "plot0", title: "Trend Strength Index", color: "#7E57C2", lineWidth: 1 },
  { id: "plot3", title: "Plot", color: "transparent", lineWidth: 1, display: "none" }
];
var hlineConfig = [
  { id: "hline_mid", price: 0, color: "#787B8680", linestyle: "dashed", title: "TSI Middle Band" },
  { id: "hline_bull", price: 1, color: "#089981", linestyle: "dashed", title: "TSI Bullish Band" },
  { id: "hline_bear", price: -1, color: "#F23645", linestyle: "dashed", title: "TSI Bearish Band" }
];
var metadata = {
  title: "Trend Strength Index",
  shortTitle: "TSI",
  overlay: false
};
var Correlation = class {
  meanXY;
  meanX;
  meanY;
  varX;
  varY;
  constructor(length) {
    this.meanXY = new WindowSma(length);
    this.meanX = new WindowSma(length);
    this.meanY = new WindowSma(length);
    this.varX = new WindowStdev(length);
    this.varY = new WindowStdev(length);
  }
  step(a, b) {
    const product = a === null || a === void 0 || b === null || b === void 0 ? NaN : a * b;
    const mxy = this.meanXY.step(product);
    const cov = mxy - this.meanX.step(a) * this.meanY.step(b);
    const vx = this.varX.variance(a);
    const vy = this.varY.variance(b);
    if (Number.isNaN(cov))
      return NaN;
    if (Math.abs(cov) <= 1e-10)
      return 0;
    const denominator = Math.sqrt(vx * vy);
    return denominator === 0 ? NaN : cov / denominator;
  }
  commit() {
    this.meanXY.commit();
    this.meanX.commit();
    this.meanY.commit();
    this.varX.commit();
    this.varY.commit();
  }
};
function study(inputs) {
  const { length, bullishColor, bearishColor } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const corr = new Correlation(length);
      const s = { corr, tsData: [], midlineData: [], steps: [corr], vars: {}, lists: [], series: [] };
      s.series = [s.tsData, s.midlineData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.corr.step(b.close, i);
      s.tsData[i] = { time: b.time, value: v ?? NaN };
      s.midlineData[i] = { time: b.time, value: 0 };
    },
    result(s, bars) {
      const n = bars.length;
      const constant = (v) => new Array(n).fill(v);
      const fills = [
        {
          plot1: "plot0",
          plot2: "plot3",
          options: { title: "Bullish Gradient Fill" },
          gradient: { topValue: constant(1), bottomValue: constant(0), topColor: constant(bullishColor), bottomColor: constant(color.new_color(bullishColor, 100)) }
        },
        {
          plot1: "plot0",
          plot2: "plot3",
          options: { title: "Bearish Gradient Fill" },
          gradient: { topValue: constant(0), bottomValue: constant(-1), topColor: constant(color.new_color(bearishColor, 100)), bottomColor: constant(bearishColor) }
        }
      ];
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.tsData.slice(),
          "plot3": s.midlineData.slice()
        },
        // hline(1, color = color.new(bullishColorInput, 0)); hline(-1, color = color.new(bearishColorInput, 0))
        hlines: [
          { value: 0, options: { title: "TSI Middle Band", color: "#787B8680", linestyle: "dashed" } },
          { value: 1, options: { title: "TSI Bullish Band", color: color.new_color(bullishColor, 0), linestyle: "dashed" } },
          { value: -1, options: { title: "TSI Bearish Band", color: color.new_color(bearishColor, 0), linestyle: "dashed" } }
        ],
        fills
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
var TrendStrengthIndex = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig
};
export {
  TrendStrengthIndex,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
