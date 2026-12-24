import {
  WindowStdev,
  WindowSum,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/efficiency-ratio-trend.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  markrtStairsSen: 2,
  length: 200,
  fastLen: 100,
  slowLen: 400,
  src: "close"
};
var inputConfig = [
  { id: "markrtStairsSen", type: "float", title: "", defval: 2, min: 0.01 },
  { id: "length", type: "int", title: "Length", defval: 200 },
  { id: "fastLen", type: "int", title: "Fast Length", defval: 100 },
  { id: "slowLen", type: "int", title: "Slow Length", defval: 400 },
  { id: "src", type: "source", title: "Src", defval: "close" }
];
var BULL_COL = String(color.new("#0df1c6", 20));
var BEAR_COL = "#871ee9";
var plotConfig = [
  { id: "plot0", title: "Plot", color: BULL_COL, lineWidth: 3, style: "stepline_diamond" }
];
var metadata = {
  title: "Efficiency Ratio Trend",
  shortTitle: "Efficiency Ratio Trend",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const chgLen = taStep.change(cfg.length);
      const chg = taStep.change();
      const sumAbs = new WindowSum(cfg.length);
      const sdFast = new WindowStdev(cfg.fastLen);
      const sdSlow = new WindowStdev(cfg.slowLen);
      const atr = taStep.atr(14);
      const s = {
        chgLen,
        chg,
        sumAbs,
        sdFast,
        sdSlow,
        atr,
        aArr: [],
        plot: [],
        steps: [chgLen, chg, sumAbs, sdFast, sdSlow, atr],
        vars: { trend: 0 },
        // var int trend = 0
        lists: [],
        series: []
      };
      s.series = [s.aArr, s.plot];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const src = value(b);
      const chgLen = s.chgLen.step(src);
      const sumAbs = s.sumAbs.step(Math.abs(s.chg.step(src)));
      const sdFast = s.sdFast.step(src * 2);
      const sdSlow = s.sdSlow.step(src * 2);
      const atr = s.atr.step(b.high, b.low, b.close);
      const er = Math.abs(chgLen) / sumAbs;
      const dev = er * sdFast + (1 - er) * sdSlow;
      const prevA = i > 0 && !isNaN(s.aArr[i - 1]) ? s.aArr[i - 1] : src;
      const a = gt(src, prevA + dev) ? src : lt(src, prevA - dev) ? src : prevA;
      s.aArr[i] = a;
      const a1 = i > 0 ? s.aArr[i - 1] : NaN;
      const delta = (a - a1) / a1;
      const priceScale = ne(a, 0) ? a : b.close;
      const threshold = atr / priceScale * 0.01;
      if (ge(Math.abs(delta), threshold))
        s.vars.trend = gt(delta, 0) ? 1 : 0;
      s.plot[i] = { time: b.time, value: Number.isFinite(a) ? a : NaN, color: s.vars.trend === 1 ? BULL_COL : BEAR_COL };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot.slice() }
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
var EfficiencyRatioTrend = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  EfficiencyRatioTrend,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
