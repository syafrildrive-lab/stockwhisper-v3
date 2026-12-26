import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/dual-bayesian-for-loop.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  source: "hlc3",
  length: 14,
  loopstart: 1,
  lookback: 70,
  bullCol: "#00ffaa",
  bearCol: "#ff0000",
  showBars: true
};
var CORE = "\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 Core Settings \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550";
var VISUAL = "\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 Visualization Settings \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550";
var inputConfig = [
  { id: "source", type: "source", title: "Source", defval: "hlc3", group: CORE },
  { id: "length", type: "int", title: "Length", defval: 14, min: 1, group: CORE },
  { id: "loopstart", type: "int", title: "Loop Start", defval: 1, min: 1, group: CORE },
  { id: "lookback", type: "int", title: "Loop Lookback", defval: 70, min: 1, group: CORE },
  { id: "bullCol", type: "color", title: "Bullish Color", defval: "#00ffaa", group: VISUAL },
  { id: "bearCol", type: "color", title: "Bearish Color", defval: "#ff0000", group: VISUAL },
  { id: "showBars", type: "bool", title: "Color Bars", defval: true, group: VISUAL }
];
var MID_COL = String(color.new(color.white, 50));
var plotConfig = [
  { id: "plot0", title: "Bullish Level", color: "#00ffaa", lineWidth: 1, display: "none" },
  { id: "plot1", title: "Bearish Level", color: "#ff0000", lineWidth: 1, display: "none" },
  { id: "plot2", title: "Signal", color: "#00ffaa", lineWidth: 5, style: "circles" },
  { id: "plot3", title: "Zero Line for Fill", color: MID_COL, lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Dual Bayesian For Loop [QuantAlgo]",
  shortTitle: "Dual Bayesian For Loop [QuantAlgo]",
  overlay: false
};
var gt = (a, b) => a - b > 1e-10;
function bayesian(v) {
  const evidence = gt(v, 0) ? 0.7 : 0.3;
  const prior = 0.5;
  return prior * evidence / (prior * evidence + (1 - prior) * (1 - evidence));
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.source);
  const step = cfg.lookback >= cfg.loopstart ? 1 : -1;
  const count = cfg.lookback - cfg.loopstart + 1;
  const bullFill = String(color.new(cfg.bullCol, 10));
  const bearFill = String(color.new(cfg.bearCol, 10));
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      taStep.sma().step(0, cfg.length);
      const s = {
        sma: new WindowSma(cfg.length),
        ema: taStep.ema(2),
        src: [],
        binary: [],
        plots: [[], [], [], []],
        topValue: [],
        bottomValue: [],
        topColor: [],
        bottomColor: [],
        markers: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.sma, s.ema];
      s.lists = [s.markers, s.barColors, ...s.times];
      s.series = [s.src, s.binary, ...s.plots, s.topValue, s.bottomValue, s.topColor, s.bottomColor, ...s.flags];
      return s;
    },
    bar(s, t, bars) {
      const b = bars[t];
      const time = b.time;
      const src = s.src;
      const v = value(b);
      src[t] = v;
      let sum = 0;
      for (let i = cfg.loopstart; step > 0 ? i <= cfg.lookback : i >= cfg.lookback; i += step) {
        sum += t - i >= 0 && gt(v, src[t - i]) ? 1 : -1;
      }
      const loopScore = sum / count;
      const loopSma = s.sma.step(Number.isFinite(loopScore) ? loopScore : NaN);
      const final = (bayesian(loopScore) * 100 + bayesian(loopSma) * 100) / 2;
      const signal = s.ema.step(final);
      const binary = gt(signal, 50) ? 1 : -1;
      s.binary[t] = binary;
      const sigColor = binary > 0 ? cfg.bullCol : cfg.bearCol;
      const prev = t > 0 ? s.binary[t - 1] : NaN;
      const bull = t > 0 && binary > 0 && prev <= 0;
      const bear = t > 0 && binary < 0 && prev >= 0;
      s.flags[0][t] = bull;
      s.flags[1][t] = bear;
      if (bull)
        s.times[0].push(time);
      if (bear)
        s.times[1].push(time);
      if (bull) {
        s.markers.push({
          time,
          position: "belowBar",
          shape: "circle",
          color: cfg.bullCol,
          text: "\u{1D473}",
          textColor: cfg.bullCol,
          size: "tiny",
          forceOverlay: true
        });
      }
      if (bear) {
        s.markers.push({
          time,
          position: "aboveBar",
          shape: "circle",
          color: cfg.bearCol,
          text: "\u{1D47A}",
          textColor: cfg.bearCol,
          size: "tiny",
          forceOverlay: true
        });
      }
      if (cfg.showBars)
        s.barColors.push({ time, color: sigColor });
      s.plots[0][t] = { time, value: 1, color: cfg.bullCol };
      s.plots[1][t] = { time, value: -1, color: cfg.bearCol };
      s.plots[2][t] = { time, value: binary, color: sigColor };
      s.plots[3][t] = { time, value: 0, color: MID_COL };
      s.topValue[t] = binary > 0 ? binary : 0;
      s.bottomValue[t] = binary > 0 ? 0 : binary;
      s.topColor[t] = binary > 0 ? bullFill : null;
      s.bottomColor[t] = binary > 0 ? null : bearFill;
    },
    result(s, bars) {
      const n = bars.length;
      const [plot0, plot1, plot2, plot3] = s.plots.map((p) => p.slice());
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0, plot1, plot2, plot3 },
        hlines: [{ value: 0, options: { title: "Zero Line", color: MID_COL, linestyle: "dashed", linewidth: 1 } }],
        fills: [{
          plot1: "plot2",
          plot2: "plot3",
          options: { title: "Plots Background" },
          gradient: {
            topValue: s.topValue.slice(),
            bottomValue: s.bottomValue.slice(),
            topColor: s.topColor.slice(),
            bottomColor: s.bottomColor.slice()
          }
        }],
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        // alertcondition(ta.crossover(binary_signal, 0)) / alertcondition(ta.crossunder(binary_signal, 0))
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
  { id: "alert0", title: "Dual Bayesian Bullish Cross", message: "Dual Bayesian Bullish Cross {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "Dual Bayesian Bearish Cross", message: "Dual Bayesian Bearish Cross {{exchange}}:{{ticker}}" }
];
var DualBayesianForLoop = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  DualBayesianForLoop,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
