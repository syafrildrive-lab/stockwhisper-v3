import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/h-infinity-volatility-filter.ts
var defaultInputs = {
  inputSource: "close",
  inputNoise: 0.02,
  inputDisturbance: 3,
  inputOrder: 5,
  upColor: "#00ffaa",
  downColor: "#ff0000",
  colorCandlesByTrend: true
};
var inputConfig = [
  { id: "inputSource", type: "source", title: "Source", defval: "close" },
  { id: "inputNoise", type: "float", title: "Worst-Case Noise", defval: 0.02, step: 0.01 },
  { id: "inputDisturbance", type: "float", title: "Disturbance", defval: 3 },
  { id: "inputOrder", type: "int", title: "Order", defval: 5, min: 1 },
  { id: "upColor", type: "color", title: "Bullish Color", defval: "#00ffaa" },
  { id: "downColor", type: "color", title: "Bearish Color", defval: "#ff0000" },
  { id: "colorCandlesByTrend", type: "bool", title: "Color Candles by Trend?", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "H\u221E Filter", color: "#00ffaa", lineWidth: 3 }
];
var metadata = {
  title: "H-Infinity Volatility Filter [QuantAlgo]",
  shortTitle: "H\u221E Volatility Filter [QuantAlgo]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const order = cfg.inputOrder;
  const value = barSource(cfg.inputSource);
  return {
    fullRunReason: () => isBarSource(cfg.inputSource) ? null : "source of another study",
    init() {
      const s = {
        filtered: [],
        trend: [],
        plot0: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { state: new Array(order).fill(NaN), error: new Array(order).fill(100), trendVar: NaN, barColor: null },
        lists: [],
        series: []
      };
      s.lists = [s.barColors, ...s.times];
      s.series = [s.filtered, s.trend, s.plot0, ...s.flags];
      return s;
    },
    copyVars: (v) => ({ ...v, state: v.state.slice(), error: v.error.slice() }),
    bar(s, i, bars) {
      const v = s.vars;
      const state = v.state;
      const error = v.error;
      const price = value(bars[i]);
      if (isNaN(state[0])) {
        for (let k = 0; k < order; k++) {
          state[k] = price;
          error[k] = 1;
        }
      }
      for (let k = 0; k < order; k++) {
        const newState = state[k];
        const newError = error[k] + cfg.inputNoise;
        const gain = newError / (newError + cfg.inputDisturbance);
        state[k] = newState + gain * (price - newState);
        error[k] = (1 - gain) * newError;
      }
      const filtered = state[0];
      s.filtered[i] = filtered;
      const prev = i > 0 ? s.filtered[i - 1] : NaN;
      if (gt(filtered, prev))
        v.trendVar = 1;
      else if (lt(filtered, prev))
        v.trendVar = -1;
      const trend = v.trendVar;
      s.trend[i] = trend;
      if (trend === 1)
        v.barColor = cfg.upColor;
      else if (trend === -1)
        v.barColor = cfg.downColor;
      s.plot0[i] = { time: bars[i].time, value: filtered, color: trend === 1 ? cfg.upColor : cfg.downColor };
      if (cfg.colorCandlesByTrend && v.barColor !== null)
        s.barColors.push({ time: bars[i].time, color: v.barColor });
      const pt = i > 0 ? s.trend[i - 1] : NaN;
      const up = trend > 0 && pt <= 0;
      const down = trend < 0 && pt >= 0;
      s.flags[0][i] = up;
      s.flags[1][i] = down;
      if (up)
        s.times[0].push(bars[i].time);
      if (down)
        s.times[1].push(bars[i].time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        barColors: s.barColors.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "Bullish Trend", message: "H\u221E Filter: Bullish Trend Detected" },
  { id: "alert1", title: "Bearish Trend", message: "H\u221E Filter: Bearish Trend Detected" }
];
var HInfinityVolatilityFilter = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  HInfinityVolatilityFilter,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
