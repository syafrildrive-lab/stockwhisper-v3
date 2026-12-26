import {
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/dual-ma-sd-oscillator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  maFast: 1,
  maSlow: 30,
  maSmooth: 1,
  upperSDLen: 25,
  lowerSDLen: 25,
  showSignals: true,
  colorBars: true,
  longColor: "rgb(57, 255, 20)",
  shortColor: "rgb(138, 43, 226)"
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close", group: "MA Settings" },
  { id: "maFast", type: "int", title: "Fast Length", defval: 1, min: 1, group: "MA Settings" },
  { id: "maSlow", type: "int", title: "Slow Length", defval: 30, min: 1, group: "MA Settings" },
  { id: "maSmooth", type: "int", title: "Smooth Length", defval: 1, min: 1, group: "Smoothing" },
  { id: "upperSDLen", type: "int", title: "Upper SD Length", defval: 25, min: 1, group: "Standard Deviation" },
  { id: "lowerSDLen", type: "int", title: "Lower SD Length", defval: 25, min: 1, group: "Standard Deviation" },
  { id: "showSignals", type: "bool", title: "Show Signals", defval: true, group: "Visualization" },
  { id: "colorBars", type: "bool", title: "Color Bars", defval: true, group: "Visualization" },
  { id: "longColor", type: "color", title: "Bullish Color", defval: "rgb(57, 255, 20)", group: "Color Settings", inline: "1" },
  { id: "shortColor", type: "color", title: "Bearish Color", defval: "rgb(138, 43, 226)", group: "Color Settings", inline: "1" }
];
var plotConfig = [
  { id: "plot0", title: "Upper SD Band", color: String(color.new("rgb(57, 255, 20)", 45)), lineWidth: 1 },
  { id: "plot1", title: "Lower SD Band", color: String(color.new("rgb(138, 43, 226)", 45)), lineWidth: 1 },
  { id: "plot2", title: "Histogram", color: String(color.new("rgb(57, 255, 20)", 70)), lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "Dual MA SD Oscillator",
  shortTitle: "Dual MA SD Oscillator",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const longCol = cfg.longColor;
  const shortCol = cfg.shortColor;
  const upperCol = String(color.new(longCol, 45));
  const lowerCol = String(color.new(shortCol, 45));
  const histLong = String(color.new(longCol, 70));
  const histShort = String(color.new(shortCol, 70));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        fast: taStep.ema(cfg.maFast),
        slow: taStep.ema(cfg.maSlow),
        smooth: taStep.ema(cfg.maSmooth),
        upper: new WindowStdev(cfg.upperSDLen),
        lower: new WindowStdev(cfg.lowerSDLen),
        plots: [[], [], []],
        markers: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        vars: { sq: 0, prevSq: NaN },
        steps: [],
        lists: [],
        series: []
      };
      s.steps = [s.fast, s.slow, s.smooth, s.upper, s.lower];
      s.lists = [s.markers, s.barColors, ...s.times];
      s.series = [...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time;
      const x = value(b);
      const spread = (s.fast.step(x) ?? NaN) - (s.slow.step(x) ?? NaN);
      const smoothedMA = s.smooth.step(spread) ?? NaN;
      const upperBand = s.upper.step(smoothedMA);
      const lowerBand = -s.lower.step(smoothedMA);
      if (gt(smoothedMA, upperBand))
        v.sq = 1;
      if (lt(smoothedMA, lowerBand))
        v.sq = -1;
      const sq = v.sq;
      const prevSq = v.prevSq;
      const longSignal = sq === 1 && !isNaN(prevSq) && prevSq !== 1;
      const shortSignal = sq === -1 && !isNaN(prevSq) && prevSq !== -1;
      const col = sq === 1 ? longCol : shortCol;
      s.flags[0][i] = longSignal;
      s.flags[1][i] = shortSignal;
      if (longSignal)
        s.times[0].push(t);
      if (shortSignal)
        s.times[1].push(t);
      s.plots[0][i] = { time: t, value: upperBand, color: upperCol };
      s.plots[1][i] = { time: t, value: lowerBand, color: lowerCol };
      s.plots[2][i] = { time: t, value: smoothedMA, color: sq === 1 ? histLong : histShort };
      if (cfg.showSignals && longSignal) {
        s.markers.push({
          time: t,
          position: "belowBar",
          shape: "triangleUp",
          color: longCol,
          size: "small",
          text: "BULL",
          textColor: color.white,
          forceOverlay: true
        });
      }
      if (cfg.showSignals && shortSignal) {
        s.markers.push({
          time: t,
          position: "aboveBar",
          shape: "triangleDown",
          color: shortCol,
          size: "small",
          text: "BEAR",
          textColor: color.white,
          forceOverlay: true
        });
      }
      if (cfg.colorBars)
        s.barColors.push({ time: t, color: col });
      v.prevSq = sq;
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice() },
        hlines: [{ value: 0, options: { title: "Zero Line", color: color.gray, linestyle: "dashed" } }],
        // fill(upperPlot, lowerPlot, title = 'SD Band Fill', color = color.new(color.gray, 93))
        fills: [{
          plot1: "plot0",
          plot2: "plot1",
          options: { title: "SD Band Fill" },
          colors: new Array(n).fill(String(color.new(color.gray, 93)))
        }],
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        // alertcondition(longSignal, "Bull Signal") / alertcondition(shortSignal, "Bear Signal")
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
  { id: "alert0", title: "Bull Signal", message: "Dual MA SD Oscillator Bull Signal on {{ticker}}" },
  { id: "alert1", title: "Bear Signal", message: "Dual MA SD Oscillator Bear Signal on {{ticker}}" }
];
var DualMaSdOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  DualMaSdOscillator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
