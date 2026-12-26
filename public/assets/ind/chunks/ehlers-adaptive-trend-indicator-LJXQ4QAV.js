import {
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ehlers-adaptive-trend-indicator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "hlc3",
  p1: 30,
  p2: 25,
  smoothingLen: 10,
  sensitivity: 1,
  colorBull: color.green,
  colorBear: color.red,
  colorBasis: color.yellow,
  colorBarTrend: true
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "hlc3" },
  { id: "p1", type: "int", title: "Ehlers Length (p1)", defval: 30 },
  { id: "p2", type: "int", title: "Momentum Length (p2)", defval: 25 },
  { id: "smoothingLen", type: "int", title: "Smoothing Length", defval: 10 },
  { id: "sensitivity", type: "float", title: "Sensitivity", defval: 1, step: 0.1 },
  { id: "colorBull", type: "color", title: "Bullish Color", defval: color.green },
  { id: "colorBear", type: "color", title: "Bearish Color", defval: color.red },
  { id: "colorBasis", type: "color", title: "Basis Line Color", defval: color.yellow },
  { id: "colorBarTrend", type: "bool", title: "Color Bars by Trend", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Ehlers Basis", color: color.yellow, lineWidth: 2 },
  { id: "plot1", title: "Trend Level", color: color.green, lineWidth: 2 }
];
var metadata = {
  title: "Ehlers Adaptive Trend Indicator [Alpha Extract]",
  shortTitle: "Ehlers Adaptive Trend Indicator [Alpha Extract]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { p1, p2 } = cfg;
  const value = barSource(cfg.src);
  const coef = new Array(p1).fill(0);
  const bullFill = String(color.new(cfg.colorBull, 80));
  const bearFill = String(color.new(cfg.colorBear, 80));
  const bullBar = String(color.new(cfg.colorBull, 50));
  const bearBar = String(color.new(cfg.colorBear, 50));
  const fin = (x) => Number.isFinite(x) ? x : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        vol: new WindowStdev(p1),
        smooth: taStep.ema(cfg.smoothingLen),
        src: [],
        plot0: [],
        plot1: [],
        fill: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { trend: 0, prevLevel: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.vol, s.smooth];
      s.lists = [...s.times];
      s.series = [s.src, s.plot0, s.plot1, s.fill, s.barColors, ...s.flags];
      return s;
    },
    bar(s, b, bars) {
      const time = bars[b].time;
      const src = s.src;
      src[b] = value(bars[b]);
      let basis = NaN;
      if (b >= p1 - 1 + p2) {
        let num = 0;
        let sumCoef = 0;
        for (let i = 0; i <= p1 - 1; i++)
          coef[i] = Math.abs(src[b - i] - src[b - i - p2]);
        for (let i = 0; i <= p1 - 1; i++) {
          num += coef[i] * src[b - i];
          sumCoef += coef[i];
        }
        basis = ne(sumCoef, 0) ? num / sumCoef : src[b];
      }
      const smoothedVol = s.smooth.step(s.vol.step(src[b]));
      const upperBand = basis + smoothedVol * cfg.sensitivity;
      const lowerBand = basis - smoothedVol * cfg.sensitivity;
      const v = s.vars;
      const close = bars[b].close;
      if (isNaN(v.prevLevel)) {
        v.trend = ge(close, basis) ? 1 : -1;
        v.prevLevel = basis;
      } else if (v.trend === 1 && lt(close, lowerBand)) {
        v.trend = -1;
        v.prevLevel = lowerBand;
      } else if (v.trend === -1 && gt(close, upperBand)) {
        v.trend = 1;
        v.prevLevel = upperBand;
      } else {
        v.prevLevel = v.trend === 1 ? Math.max(v.prevLevel, lowerBand) : Math.min(v.prevLevel, upperBand);
      }
      const trend = v.trend;
      s.plot0[b] = { time, value: fin(basis), color: cfg.colorBasis };
      s.plot1[b] = { time, value: fin(v.prevLevel), color: trend === 1 ? cfg.colorBull : cfg.colorBear };
      s.fill[b] = trend === 1 ? bullFill : bearFill;
      if (cfg.colorBarTrend)
        s.barColors[b] = { time, color: trend === 1 ? bullBar : bearBar };
      s.flags[0][b] = trend === 1;
      s.flags[1][b] = trend === -1;
      if (trend === 1)
        s.times[0].push(time);
      if (trend === -1)
        s.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "Plots Background" }, colors: s.fill.slice() }],
        barColors: cfg.colorBarTrend ? s.barColors.slice() : [],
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
  { id: "alert0", title: "Buy Signal", message: "Buy Signal triggered" },
  { id: "alert1", title: "Sell Signal", message: "Sell Signal triggered" }
];
var EhlersAdaptiveTrendIndicator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  EhlersAdaptiveTrendIndicator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
