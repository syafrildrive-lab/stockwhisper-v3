import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/macd-irtov.ts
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
  { id: "signalLength", type: "int", title: "Signal Smoothing", defval: 9, min: 1, max: 50 },
  { id: "smaSource", type: "string", title: "Oscillator MA Type", defval: "EMA", options: ["SMA", "EMA"] },
  { id: "smaSignal", type: "string", title: "Signal Line MA Type", defval: "EMA", options: ["SMA", "EMA"] }
];
var plotConfig = [
  { id: "plot0", title: "Histogram", color: "#26A69A", style: "columns" },
  { id: "plot1", title: "MACD", color: "#2962FF" },
  { id: "plot2", title: "Signal", color: "#FF6D00" }
];
var metadata = {
  title: "Moving Average Convergence Divergence",
  shortTitle: "MACD",
  overlay: false
};
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var SHOW_LAST = 200;
function maStep(length, type) {
  return type === "SMA" ? new WindowSma(length) : taStep.ema(length);
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const le0 = (v) => !isNaN(v) && !(v > EPS);
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const fast = maStep(cfg.fastLength, cfg.smaSource);
      const slow = maStep(cfg.slowLength, cfg.smaSource);
      const sig = maStep(cfg.signalLength, cfg.smaSignal);
      const over = taStep.crossover();
      const under = taStep.crossunder();
      const s = {
        fast,
        slow,
        sig,
        over,
        under,
        hist: [],
        buy: [],
        sell: [],
        plot0: [],
        plot1: [],
        plot2: [],
        flags: [[], []],
        times: [[], []],
        steps: [fast, slow, sig, over, under],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.hist, s.buy, s.sell, s.plot0, s.plot1, s.plot2, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = value(b);
      const macd = (s.fast.step(v) ?? NaN) - (s.slow.step(v) ?? NaN);
      const signal = s.sig.step(macd) ?? NaN;
      const h = macd - signal;
      s.hist[i] = h;
      s.buy[i] = s.over.step(macd, signal);
      s.sell[i] = s.under.step(macd, signal);
      const prev = i > 0 ? s.hist[i - 1] : NaN;
      const rising = lt(prev, h);
      const c = ge(h, 0) ? rising ? "#26A69A" : "#B2DFDB" : rising ? "#FFCDD2" : "#FF5252";
      s.plot0[i] = { time: b.time, value: fin(h), color: c };
      s.plot1[i] = { time: b.time, value: fin(macd) };
      s.plot2[i] = { time: b.time, value: fin(signal) };
      const flags = [i > 0 && ge(prev, 0) && lt(h, 0), i > 0 && le0(prev) && h > EPS];
      for (let k = 0; k < 2; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(b.time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      const markers = [];
      for (let i = Math.max(0, n - SHOW_LAST); i < n; i++) {
        const time = bars[i].time;
        if (s.buy[i]) {
          markers.push({
            time,
            position: "belowBar",
            shape: "labelUp",
            color: String(color.new("#069981", 0)),
            size: "tiny",
            text: "B",
            textColor: color.white,
            forceOverlay: true
          });
        }
        if (s.sell[i]) {
          markers.push({
            time,
            position: "aboveBar",
            shape: "labelDown",
            color: String(color.new(color.red, 0)),
            size: "tiny",
            text: "S",
            textColor: color.white,
            forceOverlay: true
          });
        }
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines: [
          { value: 0, options: { title: "Zero Line", color: String(color.new("#787B86", 50)), linestyle: "dashed" } }
        ],
        markers,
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
var MacdIrtov = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  MacdIrtov,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
