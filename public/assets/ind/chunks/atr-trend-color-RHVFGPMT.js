import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/atr-trend-color.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  nATRPeriod1: 7,
  nATRMultip1: 3.1
};
var inputConfig = [
  { id: "nATRPeriod1", type: "int", title: "ATR Period", defval: 7 },
  { id: "nATRMultip1", type: "float", title: "ATR Multiplier", defval: 3.1 }
];
var plotConfig = [
  { id: "plot0", title: "ATR Trail Stop", color: color.lime, lineWidth: 2 }
];
var metadata = {
  title: "ATR Trend Color",
  shortTitle: "ATR Trend Color",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nz = (v) => Number.isFinite(v) ? v : 0;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const atr = taStep.atr(cfg.nATRPeriod1);
      const s = { atr, plot0: [], steps: [atr], vars: { prevTrail: NaN }, lists: [], series: [] };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const close = b.close;
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const nLoss = s.atr.step(b.high, b.low, close) * cfg.nATRMultip1;
      const p = nz(s.vars.prevTrail);
      let t;
      if (gt(close, p) && gt(prevClose, p))
        t = Math.max(p, close - nLoss);
      else if (lt(close, p) && lt(prevClose, p))
        t = Math.min(p, close + nLoss);
      else if (gt(close, p))
        t = close - nLoss;
      else
        t = close + nLoss;
      s.vars.prevTrail = t;
      const bullish = gt(close, t);
      const bearish = lt(close, t);
      const c = bullish ? color.lime : bearish ? color.red : color.gray;
      s.plot0[i] = { time: b.time, value: t, color: c };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() }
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
var AtrTrendColor = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AtrTrendColor,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
