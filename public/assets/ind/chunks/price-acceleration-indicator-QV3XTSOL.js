import {
  WindowExtreme,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/price-acceleration-indicator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  smoothLen: 10,
  lookback: 100
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "smoothLen", type: "int", title: "Smoothing Length", defval: 10 },
  { id: "lookback", type: "int", title: "Lookback for Peaks", defval: 100 }
];
var UPPER_COLOR = String(color.new(color.green, 60));
var LOWER_COLOR = String(color.new(color.red, 60));
var plotConfig = [
  { id: "plot0", title: "Acceleration Bars", color: "#00ff00", lineWidth: 2, style: "columns" },
  { id: "plot1", title: "Upper Trigger", color: UPPER_COLOR, lineWidth: 1 },
  { id: "plot2", title: "Lower Trigger", color: LOWER_COLOR, lineWidth: 1 }
];
var metadata = {
  title: "Price Acceleration Indicator",
  shortTitle: "PAI",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var fin = (v) => Number.isFinite(v) ? v : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const velocity = taStep.change();
      const acceleration = taStep.change();
      const ema = taStep.ema(cfg.smoothLen);
      const highest = new WindowExtreme(false, cfg.lookback);
      const lowest = new WindowExtreme(true, cfg.lookback);
      const s = {
        velocity,
        acceleration,
        ema,
        highest,
        lowest,
        smoothed: [],
        plot0: [],
        plot1: [],
        plot2: [],
        steps: [velocity, acceleration, ema, highest, lowest],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.smoothed, s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(st, i, bars) {
      const t = bars[i].time;
      const velocity = st.velocity.step(value(bars[i]));
      const acceleration = st.acceleration.step(velocity);
      const s = st.ema.step(acceleration) ?? NaN;
      st.smoothed[i] = s;
      const highest = st.highest.step(s) ?? NaN;
      const lowest = st.lowest.step(s) ?? NaN;
      const prev = i > 0 ? st.smoothed[i - 1] : NaN;
      const c = gt(s, 0) ? gt(s, prev) ? "#00ff00" : "#006400" : lt(s, prev) ? "#ff0000" : "#8b0000";
      st.plot0[i] = { time: t, value: fin(s), color: c };
      st.plot1[i] = { time: t, value: fin(highest * 0.3), color: UPPER_COLOR };
      st.plot2[i] = { time: t, value: fin(lowest * 0.3), color: LOWER_COLOR };
    },
    result(st) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: st.plot0.slice(), plot1: st.plot1.slice(), plot2: st.plot2.slice() },
        hlines: [{ value: 0, options: { title: "Zero Median", color: color.gray, linestyle: "solid", linewidth: 1 } }]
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
var PriceAccelerationIndicator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PriceAccelerationIndicator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
