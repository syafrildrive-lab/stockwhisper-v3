import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/qtechlabs-machine-learning-logistic-regression-indicator.ts
import { taStep, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Buy Signal", message: "Q# Lite Buy Signal" },
  { id: "alert1", title: "Sell Signal", message: "Q# Lite Sell Signal" }
];
var defaultInputs = {
  ptype: "Close",
  threshold: 0.6,
  retLookback: 3,
  smoothLen: 3
};
var inputConfig = [
  { id: "ptype", type: "string", title: "Price Source", defval: "Close", options: ["Open", "High", "Low", "Close", "HL2", "HLC3", "OHLC4"] },
  { id: "threshold", type: "float", title: "Signal Threshold", defval: 0.6, min: 0.5, max: 0.9 },
  { id: "retLookback", type: "int", title: "Log Return Lookback", defval: 3, min: 1 },
  { id: "smoothLen", type: "int", title: "Probability Smoothing", defval: 3 }
];
var plotConfig = [
  { id: "plot0", title: "Signal Confidence", color: color.blue, lineWidth: 1, display: "pane" }
];
var metadata = {
  title: "Q# ML Logistic Regression Indicator [Lite]",
  shortTitle: "Q# ML Logistic Regression Indicator [Lite]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const price = (b) => {
    switch (cfg.ptype) {
      case "Open":
        return b.open;
      case "High":
        return b.high;
      case "Low":
        return b.low;
      case "Close":
        return b.close;
      case "HL2":
        return (b.high + b.low) / 2;
      case "HLC3":
        return (b.high + b.low + b.close) / 3;
      default:
        return (b.open + b.high + b.low + b.close) / 4;
    }
  };
  const w0 = -2;
  const w1 = 2;
  const w2 = 1;
  const buyColor = color.green;
  const sellColor = color.red;
  return {
    init() {
      const retHi = new WindowExtreme(false, 20);
      const retLo = new WindowExtreme(true, 20);
      const synHi = new WindowExtreme(false, 20);
      const synLo = new WindowExtreme(true, 20);
      const ema = taStep.ema(cfg.smoothLen);
      const s = {
        retHi,
        retLo,
        synHi,
        synLo,
        ema,
        ds: [],
        plot0: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [retHi, retLo, synHi, synLo, ema],
        vars: { prevSignal: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.ds, s.plot0, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const ds = price(b);
      s.ds[i] = ds;
      const ret = i >= cfg.retLookback ? Math.log(ds / s.ds[i - cfg.retLookback]) : NaN;
      const synthetic = Math.log(Math.abs(Math.pow(ds, 2) - 1) + 0.5);
      const normalize = (x, hiStep, loStep) => {
        const hi = hiStep.step(x);
        const lo = loStep.step(x);
        return eq(hi, lo) ? 0.5 : (x - lo) / (hi - lo);
      };
      const normRet = normalize(ret, s.retHi, s.retLo);
      const normSynthetic = normalize(synthetic, s.synHi, s.synLo);
      const prob = 1 / (1 + Math.exp(-(w0 + w1 * normRet + w2 * normSynthetic)));
      const sprob = s.ema.step(prob);
      const signal = gt(sprob, cfg.threshold) ? 1 : lt(sprob, 1 - cfg.threshold) ? -1 : 0;
      const changed = !isNaN(v.prevSignal) && signal !== v.prevSignal;
      const buy = signal === 1 && changed;
      const sell = signal === -1 && changed;
      s.flags[0][i] = buy;
      s.flags[1][i] = sell;
      if (buy)
        s.times[0].push(b.time);
      if (sell)
        s.times[1].push(b.time);
      if (buy) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "labelUp",
          color: buyColor,
          text: "BUY",
          textColor: color.blue
        });
      }
      if (sell) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "labelDown",
          color: sellColor,
          text: "SELL",
          textColor: color.blue
        });
      }
      v.prevSignal = signal;
      s.plot0[i] = { time: b.time, value: Number.isFinite(sprob) ? sprob : NaN, color: color.blue };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines: [
          { value: 0.5, options: { title: "Neutral", color: color.gray, linestyle: "dashed" } },
          { value: cfg.threshold, options: { title: "Buy Threshold", color: color.green, linestyle: "dotted" } },
          { value: 1 - cfg.threshold, options: { title: "Sell Threshold", color: color.red, linestyle: "dotted" } }
        ],
        markers: s.markers.slice(),
        // alertcondition(buy, "Buy Signal") / alertcondition(sell, "Sell Signal")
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
var QtechlabsMachineLearningLogisticRegressionIndicator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  QtechlabsMachineLearningLogisticRegressionIndicator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
