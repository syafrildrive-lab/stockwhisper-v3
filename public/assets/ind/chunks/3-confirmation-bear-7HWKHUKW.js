import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/3-confirmation-bear.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  emaLength: 15,
  rsiLength: 14,
  rsiThreshold: 50,
  lookback: 5
};
var inputConfig = [
  { id: "emaLength", type: "int", title: "EMA Length", defval: 15, min: 1 },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "rsiThreshold", type: "int", title: "RSI Threshold", defval: 50, min: 1 },
  { id: "lookback", type: "int", title: "Downtrend Lookback Period", defval: 5, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "EMA 15", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "RSI Value", color: color.purple, lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Price Below EMA15 with RSI & Downtrend",
  shortTitle: "Price Below EMA15 with RSI & Downtrend",
  overlay: true
};
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ema = taStep.ema(cfg.emaLength);
      const rsi = taStep.rsi(cfg.rsiLength);
      const hh = new WindowExtreme(false, cfg.lookback);
      const ll = new WindowExtreme(true, cfg.lookback);
      const s = {
        ema,
        rsi,
        hh,
        ll,
        hhArr: [],
        llArr: [],
        plot0: [],
        plot1: [],
        markers: [],
        steps: [ema, rsi, hh, ll],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.hhArr, s.llArr, s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const ema = s.ema.step(b.close);
      const rsi = s.rsi.step(b.close);
      s.hhArr[i] = s.hh.step(b.high);
      s.llArr[i] = s.ll.step(b.low);
      const prevHh = i > 0 ? s.hhArr[i - 1] : NaN;
      const prevLl = i > 0 ? s.llArr[i - 1] : NaN;
      const isDowntrend = lt(b.high, prevHh) && lt(b.low, prevLl);
      const signal = lt(b.close, ema) && lt(rsi, cfg.rsiThreshold) && isDowntrend;
      if (signal) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "labelDown", color: color.red, size: "small" });
      }
      s.plot0[i] = { time: b.time, value: ema };
      s.plot1[i] = { time: b.time, value: rsi };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: [{ value: cfg.rsiThreshold, options: { title: "RSI Threshold", color: color.gray, linestyle: "dotted" } }],
        markers: s.markers.slice()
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
var ThreeConfirmationBear = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ThreeConfirmationBear,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
