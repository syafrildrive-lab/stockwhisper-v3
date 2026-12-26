import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/macd-xd.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastLength: 12,
  slowLength: 26,
  src: "close",
  signalLength: 9,
  smaSource: "EMA",
  smaSignal: "EMA"
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "Fast Length", defval: 12 },
  { id: "slowLength", type: "int", title: "Slow Length", defval: 26 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "signalLength", type: "int", title: "Signal Smoothing", defval: 9, min: 1, max: 50, display: "data_window" },
  { id: "smaSource", type: "string", title: "Oscillator MA Type", defval: "EMA", options: ["SMA", "EMA"], display: "data_window" },
  { id: "smaSignal", type: "string", title: "Signal Line MA Type", defval: "EMA", options: ["SMA", "EMA"], display: "data_window" }
];
var plotConfig = [
  { id: "plot0", title: "Histogram", color: "#26A69A", lineWidth: 1, style: "columns" },
  { id: "plot1", title: "MACD", color: "#2962FF", lineWidth: 1 },
  { id: "plot2", title: "Signal", color: "#FF6D00", lineWidth: 1 }
];
var metadata = {
  title: "MACD XD",
  shortTitle: "MACD XD",
  overlay: false
};
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var gt = (a, b) => a - b > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function maStep(len, type) {
  return type === "SMA" ? new WindowSma(len) : taStep.ema(len);
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const zeroColor = String(color.new("#787B86", 50));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const fast = maStep(cfg.fastLength, cfg.smaSource);
      const slow = maStep(cfg.slowLength, cfg.smaSource);
      const sig = maStep(cfg.signalLength, cfg.smaSignal);
      const s = {
        fast,
        slow,
        sig,
        hist: [],
        histData: [],
        macdData: [],
        signalData: [],
        flags: [[], []],
        times: [[], []],
        steps: [fast, slow, sig],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.hist, s.histData, s.macdData, s.signalData, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = value(b);
      const macd = s.fast.step(v) - s.slow.step(v);
      const signal = s.sig.step(macd);
      const h = macd - signal;
      s.hist[i] = h;
      const prev = i > 0 ? s.hist[i - 1] : NaN;
      const c = ge(h, 0) ? lt(prev, h) ? "#26A69A" : "#B2DFDB" : lt(prev, h) ? "#FFCDD2" : "#FF5252";
      s.histData[i] = { time: b.time, value: h, color: c };
      s.macdData[i] = { time: b.time, value: macd, color: "#2962FF" };
      s.signalData[i] = { time: b.time, value: signal, color: "#FF6D00" };
      const flags = [i > 0 && ge(prev, 0) && lt(h, 0), i > 0 && le(prev, 0) && gt(h, 0)];
      flags.forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(b.time);
      });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.histData.slice(), plot1: s.macdData.slice(), plot2: s.signalData.slice() },
        hlines: [
          { value: 0, options: { title: "Zero Line", color: zeroColor, linestyle: "dashed" } }
        ],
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
  { id: "alert0", title: "Rising to falling", message: "The MACD histogram switched from a rising to falling state" },
  { id: "alert1", title: "Falling to rising", message: "The MACD histogram switched from a falling to rising state" }
];
var MacdXd = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  MacdXd,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
