import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/macd-v.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastLength: 12,
  slowLength: 26,
  signalLength: 9,
  atrLength: 26,
  src: "close"
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "Fast Length", defval: 12 },
  { id: "slowLength", type: "int", title: "Slow Length", defval: 26 },
  { id: "signalLength", type: "int", title: "Signal Length", defval: 9 },
  { id: "atrLength", type: "int", title: "ATR Length", defval: 26 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "MACD-V", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "Signal", color: "#FF299B", lineWidth: 2 },
  { id: "plot2", title: "Histogram", color: "#2962FF", lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "MACD-V (Volatility Normalized MACD)",
  shortTitle: "MACD-V",
  overlay: false
};
var gt = (a, b) => a - b > 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > 1e-10);
var finite = (v) => Number.isFinite(v) ? v : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const fast = taStep.ema(cfg.fastLength);
      const slow = taStep.ema(cfg.slowLength);
      const atr = taStep.atr(cfg.atrLength);
      const sig = taStep.ema(cfg.signalLength);
      const s = {
        fast,
        slow,
        atr,
        sig,
        hist: [],
        plot0: [],
        plot1: [],
        plot2: [],
        flags: [[], []],
        times: [[], []],
        steps: [fast, slow, atr, sig],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.hist, s.plot0, s.plot1, s.plot2, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = value(b);
      const f = s.fast.step(v);
      const sl = s.slow.step(v);
      const atrValue = s.atr.step(b.high, b.low, b.close);
      const macdV = (f - sl) / atrValue * 100;
      const signal = s.sig.step(finite(macdV));
      const h = macdV - signal;
      s.hist[i] = h;
      const prev = i > 0 ? s.hist[i - 1] : NaN;
      const flags = [i > 0 && ge(prev, 0) && gt(0, h), i > 0 && ge(0, prev) && gt(h, 0)];
      for (let k = 0; k < 2; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(t);
      }
      s.plot0[i] = { time: t, value: finite(macdV) };
      s.plot1[i] = { time: t, value: signal };
      const rising = gt(h, prev);
      const hColor = ge(h, 0) ? rising ? "#26A69A" : "#B2DFDB" : rising ? "#FFCDD2" : "#FF5252";
      s.plot2[i] = { time: t, value: finite(h), color: hColor };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines: [
          { value: 150, options: { title: "Extreme Overbought", color: color.red, linestyle: "dashed" } },
          { value: 50, options: { title: "Strong Momentum Up", color: color.green, linestyle: "dotted" } },
          { value: 0, options: { title: "Zero Line", color: color.gray, linestyle: "dashed" } },
          { value: -50, options: { title: "Strong Momentum Down", color: color.orange, linestyle: "dotted" } },
          { value: -150, options: { title: "Extreme Oversold", color: color.red, linestyle: "dashed" } },
          { value: 0, options: { title: "Zero", color: "#787B8680", linestyle: "dashed" } }
        ],
        markers: [],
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
  { id: "alert0", title: "Rising to falling", message: "MACD Volatility histogram switched from a rising to falling state" },
  { id: "alert1", title: "Falling to rising", message: "MACD Volatility histogram switched from a falling to rising state" }
];
var MACDV = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  MACDV,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
