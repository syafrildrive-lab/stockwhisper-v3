import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ehlers-instantaneous-trend.ts
var defaultInputs = {
  alpha: 0.07,
  colorBars: false
};
var inputConfig = [
  { id: "alpha", type: "float", title: "Alpha", defval: 0.07, min: 0.01, max: 1, step: 0.01 },
  { id: "colorBars", type: "bool", title: "Color Bars", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "Trigger", color: "#26A69A", lineWidth: 2 },
  { id: "plot1", title: "ITrend", color: "#EF5350", lineWidth: 1 }
];
var metadata = {
  title: "Ehlers Instantaneous Trend",
  shortTitle: "EIT",
  overlay: true
};
function study(inputs) {
  const { alpha, colorBars } = { ...defaultInputs, ...inputs };
  const a = alpha;
  const warmup = 7;
  return {
    init() {
      const s = {
        src: [],
        it: [],
        lagPlot: [],
        itPlot: [],
        upFill: [],
        downFill: [],
        barColors: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = [s.src, s.it, s.lagPlot, s.itPlot, s.upFill, s.downFill];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const srcArr = s.src;
      const it = s.it;
      srcArr[i] = (b.high + b.low) / 2;
      const s0 = srcArr[i] ?? 0;
      const s1 = i > 0 ? srcArr[i - 1] ?? 0 : s0;
      const s2 = i > 1 ? srcArr[i - 2] ?? 0 : s0;
      if (i < 7) {
        it[i] = (s0 + 2 * s1 + s2) / 4;
      } else {
        it[i] = (a - a * a / 4) * s0 + 0.5 * a * a * s1 - (a - 0.75 * a * a) * s2 + 2 * (1 - a) * it[i - 1] - (1 - a) * (1 - a) * it[i - 2];
      }
      const v = it[i];
      if (i < warmup) {
        s.lagPlot[i] = { time: b.time, value: NaN };
        s.itPlot[i] = { time: b.time, value: NaN };
        s.upFill[i] = "transparent";
        s.downFill[i] = "transparent";
        return;
      }
      const lag = 2 * v - (i >= 2 ? it[i - 2] : v);
      const bullish = lag > v;
      const color = bullish ? "#26A69A" : "#EF5350";
      if (colorBars)
        s.barColors.push({ time: b.time, color });
      s.lagPlot[i] = { time: b.time, value: lag, color };
      s.itPlot[i] = { time: b.time, value: v, color };
      s.upFill[i] = bullish ? "rgba(0,128,0,0.15)" : "transparent";
      s.downFill[i] = !bullish ? "rgba(255,0,0,0.15)" : "transparent";
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.lagPlot.slice(), "plot1": s.itPlot.slice() },
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { title: "UpTrend", color: "rgba(0,128,0,0.15)" }, colors: s.upFill.slice() },
          { plot1: "plot0", plot2: "plot1", options: { title: "DownTrend", color: "rgba(255,0,0,0.15)" }, colors: s.downFill.slice() }
        ],
        barColors: s.barColors.slice()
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
var EhlersInstantaneousTrend = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  EhlersInstantaneousTrend,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
