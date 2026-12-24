import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/beep-boop.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  fastLength: 12,
  slowLength: 26,
  emaTrend: 50,
  src: "close",
  signalLength: 9,
  smaSource: false,
  smaSignal: false
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "Fast Length", defval: 12 },
  { id: "slowLength", type: "int", title: "Slow Length", defval: 26 },
  { id: "emaTrend", type: "int", title: "EMA Trend", defval: 50 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "signalLength", type: "int", title: "Signal Smoothing", defval: 9, min: 1, max: 50 },
  { id: "smaSource", type: "bool", title: "Simple MA (Oscillator)", defval: false },
  { id: "smaSignal", type: "bool", title: "Simple MA (Signal Line)", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "Histogram", color: "#26A69A", lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "Beep Boop (Original)",
  shortTitle: "Beep Boop (Original)",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const colGrowAbove = String(color.new("#26A69A", 0));
  const colGrowBelow = String(color.new("#FF0000", 0));
  const colFallAbove = String(color.new("#FFFFFF", 0));
  const colFallBelow = String(color.new("#FFFFFF", 0));
  const ma = (sma, length) => sma ? new WindowSma(length) : taStep.ema(length);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const fast = ma(cfg.smaSource, cfg.fastLength);
      const slow = ma(cfg.smaSource, cfg.slowLength);
      const sig = ma(cfg.smaSignal, cfg.signalLength);
      const trend = taStep.ema(cfg.emaTrend);
      const s = { fast, slow, sig, trend, plot0: [], steps: [fast, slow, sig, trend], vars: {}, lists: [], series: [] };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = value(b);
      const macd = (s.fast.step(v) ?? NaN) - (s.slow.step(v) ?? NaN);
      const signal = s.sig.step(macd) ?? NaN;
      const t = s.trend.step(b.close) ?? NaN;
      const raw = macd - signal;
      const hist = gt(raw, 0) ? 0.1 : lt(raw, 0) ? 0.09 : 0;
      const c = eq(hist, 0.1) ? gt(b.close, t) && gt(b.open, t) && gt(b.low, t) ? colGrowAbove : colFallAbove : eq(hist, 0.09) ? lt(b.close, t) && lt(b.open, t) && lt(b.high, t) ? colGrowBelow : colFallBelow : void 0;
      s.plot0[i] = c !== void 0 ? { time: b.time, value: hist, color: c } : { time: b.time, value: hist };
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
var BeepBoop = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  BeepBoop,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
