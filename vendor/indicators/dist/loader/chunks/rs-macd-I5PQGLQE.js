import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rs-macd.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  source: "ohlc4",
  fastLength: 12,
  slowLength: 24,
  signalLength: 6
};
var inputConfig = [
  { id: "source", type: "source", title: "Source:", defval: "ohlc4" },
  { id: "fastLength", type: "int", title: "Fast Length:", defval: 12, min: 1 },
  { id: "slowLength", type: "int", title: "Slow Length:", defval: 24, min: 1 },
  { id: "signalLength", type: "int", title: "Signal Length:", defval: 6, min: 1 }
];
var HIST_AREA = String(color.rgb(99, 124, 150, 80));
var HIST_DOWN = "#455669";
var HIST_UP = "#91a3b5";
var MACD_LIGHT = "#fda8a8";
var SIGNAL_LIGHT = "#a8fdab";
var plotConfig = [
  { id: "plot0", title: "Histogram", color: HIST_AREA, lineWidth: 2, style: "area" },
  { id: "plot1", title: "Histogram Line", color: HIST_UP, lineWidth: 2, style: "circles" },
  { id: "plot2", title: "MACD", color: color.green, lineWidth: 2, style: "circles" },
  { id: "plot3", title: "Signal", color: color.red, lineWidth: 2, style: "circles" }
];
var metadata = {
  title: "Moving Average Convergence and Divergence",
  shortTitle: "MACD",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => ge(b, a);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.source);
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const s = {
        fast: taStep.ema(cfg.fastLength),
        slow: taStep.ema(cfg.slowLength),
        sig: new WindowSma(cfg.signalLength),
        macd: [],
        signal: [],
        hist: [],
        plots: [[], [], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.fast, s.slow, s.sig];
      s.series = [s.macd, s.signal, s.hist, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = value(b);
      const macd = s.fast.step(v) - s.slow.step(v);
      const signal = s.sig.step(macd);
      const hist = macd - signal;
      s.macd[i] = macd;
      s.signal[i] = signal;
      s.hist[i] = hist;
      const prev = (a) => i > 0 ? a[i - 1] : NaN;
      const c1 = gt(macd, signal) && ge(macd, prev(s.macd)) ? color.green : MACD_LIGHT;
      const c2 = gt(signal, macd) && le(signal, prev(s.signal)) ? color.red : SIGNAL_LIGHT;
      const c3 = le(hist, prev(s.hist)) ? HIST_DOWN : HIST_UP;
      s.plots[0][i] = { time: t, value: hist, color: HIST_AREA };
      s.plots[1][i] = { time: t, value: hist, color: c3 };
      s.plots[2][i] = { time: t, value: macd, color: c1 };
      s.plots[3][i] = { time: t, value: signal, color: c2 };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice(), plot3: s.plots[3].slice() },
        // hline(0): Pine defaults (colour #787B86, dashed, width 1)
        hlines: [{ value: 0, options: { title: "Level", color: "#787B86", linestyle: "dashed", linewidth: 1 } }]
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
var RsMacd = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RsMacd,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
