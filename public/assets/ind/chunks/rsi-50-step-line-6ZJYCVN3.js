import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-50-step-line.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  rsiLength: 9,
  rsiSource: "close",
  lineWidth: 2,
  colorAboveRising: "#00FF00",
  colorAboveFalling: "#006400",
  colorBelowFalling: "#FF0000",
  colorBelowRising: "#8B0000"
};
var inputConfig = [
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 9, min: 1 },
  { id: "rsiSource", type: "source", title: "RSI Source", defval: "close" },
  { id: "lineWidth", type: "int", title: "Line Width", defval: 2, min: 1, max: 5 },
  { id: "colorAboveRising", type: "color", title: "Above + Rising (Bullish, Strengthening)", defval: "#00FF00" },
  { id: "colorAboveFalling", type: "color", title: "Above + Falling (Bullish, Fading)", defval: "#006400" },
  { id: "colorBelowFalling", type: "color", title: "Below + Falling (Bearish, Strengthening)", defval: "#FF0000" },
  { id: "colorBelowRising", type: "color", title: "Below + Rising (Bearish, Recovering)", defval: "#8B0000" }
];
var plotConfig = [
  { id: "plot0", title: "RSI-50 Level", color: "#00FF00", lineWidth: 2, style: "stepline" }
];
var metadata = {
  title: "RSI-50 Step Line",
  shortTitle: "RSI-50 Step Line",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.rsiSource);
  return {
    fullRunReason: () => isBarSource(cfg.rsiSource) ? null : "source of another study",
    init() {
      const rsi = taStep.rsi(cfg.rsiLength);
      const s = { rsi, plot0: [], markers: [], steps: [rsi], vars: { level: NaN, prev: NaN }, lists: [], series: [] };
      s.lists = [s.markers];
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const close = bars[i].close;
      const r = s.rsi.step(value(bars[i])) ?? NaN;
      const prev = i > 0 ? v.prev : NaN;
      const crossed = prev <= 50 && r > 50 || prev >= 50 && r < 50;
      if (crossed)
        v.level = close;
      const level = v.level;
      const above = gt(close, level);
      const rising = gt(r, prev);
      const stateColor = above && rising ? cfg.colorAboveRising : above && !rising ? cfg.colorAboveFalling : !above && !rising ? cfg.colorBelowFalling : cfg.colorBelowRising;
      s.plot0[i] = { time: bars[i].time, value: level, color: stateColor };
      if (crossed) {
        s.markers.push({ time: bars[i].time, position: "atPriceMiddle", price: close, shape: "circle", color: stateColor, size: "tiny" });
      }
      v.prev = r;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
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
var Rsi50StepLine = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  Rsi50StepLine,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
