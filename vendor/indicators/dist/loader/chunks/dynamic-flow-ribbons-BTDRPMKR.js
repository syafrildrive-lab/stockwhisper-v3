import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/dynamic-flow-ribbons.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  factor: 3,
  colUp: "#1ADD7F",
  colDn: "#E79314"
};
var inputConfig = [
  { id: "factor", type: "float", title: "Length", defval: 3, step: 0.01 },
  { id: "colUp", type: "color", title: "Up Color", defval: "#1ADD7F" },
  { id: "colDn", type: "color", title: "Down Color", defval: "#E79314" }
];
var plotConfig = [
  { id: "plot0", title: "TrendLine", color: "#1add7f", lineWidth: 4 },
  { id: "plot1", title: "TrendLine Glow", color: "#1add7f", lineWidth: 10 },
  { id: "plot2", title: "LowerBand1", color: "#1add7f", lineWidth: 1 },
  { id: "plot3", title: "LowerBand2", color: "#1add7f", lineWidth: 1 },
  { id: "plot4", title: "LowerBand3", color: "#1add7f", lineWidth: 1 },
  { id: "plot5", title: "LowerBand4", color: "#1add7f", lineWidth: 1 },
  { id: "plot6", title: "LowerBand5", color: "#1add7f", lineWidth: 1 },
  { id: "plot7", title: "UpperBand5", color: "#e79314", lineWidth: 1 },
  { id: "plot8", title: "UpperBand4", color: "#e79314", lineWidth: 1 },
  { id: "plot9", title: "UpperBand3", color: "#e79314", lineWidth: 1 },
  { id: "plot10", title: "UpperBand2", color: "#e79314", lineWidth: 1 },
  { id: "plot11", title: "UpperBand1", color: "#e79314", lineWidth: 1 }
];
var metadata = {
  title: "Dynamic Flow Ribbons",
  shortTitle: "Dynamic Flow Ribbons",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var eq = (a, b) => Math.abs(a - b) <= 1e-10;
var nz = (v) => isNaN(v) ? 0 : v;
var RIBBONS = [
  [2, "lower", 1, 80],
  [3, "lower", 0.5, 60],
  [4, "lower", 0, 40],
  [5, "lower", -0.5, 20],
  [6, "lower", -1, 0],
  [7, "upper", 1, 0],
  [8, "upper", 0.5, 20],
  [9, "upper", 0, 40],
  [10, "upper", -0.5, 60],
  [11, "upper", -1, 80]
];
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { factor, colUp, colDn } = cfg;
  const c = (col, transp) => String(color.new(col, transp));
  return {
    init() {
      const s = {
        dist: new WindowSma(200),
        basis: taStep.ema(15),
        plots: Array.from({ length: 12 }, () => []),
        candles: [],
        steps: [],
        vars: { prevLower: NaN, prevUpper: NaN, prevSrc: NaN, prevDist: NaN, prevTrendLine: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.dist, s.basis];
      s.series = [...s.plots, s.candles];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const dist = s.dist.step(b.high - b.low);
      const src = (b.high + b.low + b.close) / 3;
      const basis = s.basis.step(src);
      let lowerBand = basis - factor * dist;
      let upperBand = basis + factor * dist;
      const prevLowerBand = nz(v.prevLower);
      const prevUpperBand = nz(v.prevUpper);
      const prevSrc = v.prevSrc;
      lowerBand = gt(lowerBand, prevLowerBand) || gt(prevLowerBand, prevSrc) ? lowerBand : prevLowerBand;
      upperBand = gt(prevUpperBand, upperBand) || gt(prevSrc, prevUpperBand) ? upperBand : prevUpperBand;
      let dir;
      if (i === 0 || isNaN(v.prevDist))
        dir = 1;
      else if (eq(v.prevTrendLine, prevUpperBand))
        dir = gt(src, upperBand) ? -1 : 1;
      else
        dir = gt(lowerBand, src) ? 1 : -1;
      v.prevTrendLine = dir === -1 ? lowerBand : upperBand;
      v.prevLower = lowerBand;
      v.prevUpper = upperBand;
      v.prevSrc = src;
      v.prevDist = dist;
      const t = b.time;
      const tCol = dir === 1 ? colDn : colUp;
      const line = (lowerBand + upperBand) / 2;
      s.plots[0][i] = { time: t, value: line, color: c(tCol, 0) };
      s.plots[1][i] = { time: t, value: line, color: c(tCol, 80) };
      for (const [k, band, mult, transp] of RIBBONS) {
        const active = band === "lower" ? dir === -1 : dir === 1;
        const base = band === "lower" ? lowerBand : upperBand;
        s.plots[k][i] = { time: t, value: mult === 0 ? base : base + dist * mult, color: c(tCol, active ? transp : 100) };
      }
      const candleCol = c(tCol, 50);
      s.candles[i] = { time: t, open: b.open, high: b.high, low: b.low, close: b.close, color: candleCol, wickColor: candleCol, borderColor: candleCol };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: Object.fromEntries(s.plots.map((p, k) => [`plot${k}`, p.slice()])),
        plotCandles: { candleStickColoring: s.candles.slice() }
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
var DynamicFlowRibbons = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  DynamicFlowRibbons,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
