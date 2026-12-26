import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/true-high-low-rsi-for-divergence.ts
import { taStep, getSourceSeries, color } from "oakscriptjs";
var defaultInputs = {
  highRsiColor: color.blue,
  lowRsiColor: color.red,
  rsiLength: 14,
  rsiSourceHigh: "high",
  rsiSourceLow: "low"
};
var inputConfig = [
  { id: "highRsiColor", type: "color", title: "High RSI Color", defval: color.blue },
  { id: "lowRsiColor", type: "color", title: "Low RSI Color", defval: color.red },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "rsiSourceHigh", type: "source", title: "High RSI Source", defval: "high" },
  { id: "rsiSourceLow", type: "source", title: "Low RSI Source", defval: "low" }
];
var plotConfig = [
  { id: "plot0", title: "High RSI", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "Low RSI", color: color.red, lineWidth: 1 }
];
var metadata = {
  title: "True High/Low RSI for Divergence",
  shortTitle: "RSI",
  overlay: false,
  precision: 2,
  format: "price"
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const highValue = barSource(cfg.rsiSourceHigh);
  const lowValue = barSource(cfg.rsiSourceLow);
  const steps = () => ({ change: taStep.change(), up: taStep.rma(cfg.rsiLength), down: taStep.rma(cfg.rsiLength) });
  const rsiOf = (m, src) => {
    const c = m.change.step(src);
    const u = m.up.step(Math.max(c, 0));
    const d = m.down.step(-Math.min(c, 0));
    return eq(d, 0) ? 100 : eq(u, 0) ? 0 : 100 - 100 / (1 + u / d);
  };
  const ext = (bars, src) => isBarSource(src) ? null : getSourceSeries(bars, src).toArray();
  return {
    fullRunReason: () => isBarSource(cfg.rsiSourceHigh) && isBarSource(cfg.rsiSourceLow) ? null : "source of another study",
    init(bars) {
      const high = steps();
      const low = steps();
      const s = {
        high,
        low,
        extHigh: ext(bars, cfg.rsiSourceHigh),
        extLow: ext(bars, cfg.rsiSourceLow),
        plot0: [],
        plot1: [],
        steps: [high.change, high.up, high.down, low.change, low.up, low.down],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const rsiHigh = rsiOf(s.high, s.extHigh ? s.extHigh[i] : highValue(b));
      const rsiLow = rsiOf(s.low, s.extLow ? s.extLow[i] : lowValue(b));
      const tHigh = gt(rsiHigh, 50) ? Math.max(0, (70 - rsiHigh) * 2) : 100;
      s.plot0[i] = { time: b.time, value: rsiHigh, color: String(color.new(cfg.highRsiColor, tHigh)) };
      const tLow = lt(rsiLow, 50) ? Math.max(0, (rsiLow - 30) * 2) : 100;
      s.plot1[i] = { time: b.time, value: rsiLow, color: String(color.new(cfg.lowRsiColor, tLow)) };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay,
          precision: metadata.precision,
          format: metadata.format
        },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() }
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
var TrueHighLowRsiForDivergence = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TrueHighLowRsiForDivergence,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
