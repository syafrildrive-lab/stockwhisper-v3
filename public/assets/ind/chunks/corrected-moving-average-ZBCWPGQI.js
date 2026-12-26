import {
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/corrected-moving-average.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 35,
  src: "close",
  highlightDirection: false,
  applyRibbonFilling: true
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 35, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "highlightDirection", type: "bool", title: "Highlight CMA", defval: false },
  { id: "applyRibbonFilling", type: "bool", title: "Apply Ribbon Filling", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "CMA", color: "#FF9800", lineWidth: 2 },
  { id: "plot1", title: "SMA", color: "#2962FF", lineWidth: 2 }
];
var metadata = {
  title: "Corrected Moving Average",
  shortTitle: "CMA",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const bullishFillColor = String(color.new("#0ebb23", 75));
  const bearishFillColor = String(color.new("#cc0000", 75));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const sma = new WindowSma(cfg.length);
      const variance = new WindowStdev(cfg.length);
      const s = {
        sma,
        variance,
        smaArr: [],
        cma: [],
        cmaPlot: [],
        smaPlot: [],
        fillColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [sma, variance],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.smaArr, s.cma, s.cmaPlot, s.smaPlot, s.fillColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const src = value(b);
      const sma = s.sma.step(src);
      const v1 = s.variance.variance(src);
      const prev = i > 0 ? s.cma[i - 1] : NaN;
      const cmaPrev = isNaN(prev) ? sma : prev;
      const dev = cmaPrev - sma;
      const v2 = dev * dev;
      const v3 = v1 === 0 || v2 === 0 ? 1 : v2 / (v1 + v2);
      const k = isNaN(v3) ? NaN : Math.max(0, 2 - 1 / v3);
      const cma = cmaPrev + k * (sma - cmaPrev);
      s.smaArr[i] = sma;
      s.cma[i] = cma;
      const time = b.time;
      const cmaColor = cfg.highlightDirection ? gt(cma, prev) ? color.green : color.red : color.orange;
      s.cmaPlot[i] = { time, value: cma, color: cmaColor };
      s.smaPlot[i] = { time, value: sma, color: color.blue };
      s.fillColors[i] = cfg.applyRibbonFilling ? gt(sma, cma) ? bullishFillColor : bearishFillColor : "#ffffff00";
      const pSma = i > 0 ? s.smaArr[i - 1] : NaN;
      const flags = [sma > cma && pSma <= prev, sma < cma && pSma >= prev];
      flags.forEach((f, j) => {
        s.flags[j][i] = f;
        if (f)
          s.times[j].push(time);
      });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          // plot(cma, 'CMA', linewidth = 2, color = cmaColor); plot(sma, 'SMA', linewidth = 2, color = color.blue)
          plot0: s.cmaPlot.slice(),
          plot1: s.smaPlot.slice()
        },
        // fill(smaPlot, cmaPlot, color = fillColor)
        fills: [{ plot1: "plot1", plot2: "plot0", colors: s.fillColors.slice() }],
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
  { id: "alert0", title: "Long Signal", message: "Enter Long\nSymbol: {{exchange}}:{{ticker}}\nPrice: {{close}}" },
  { id: "alert1", title: "Short Signal", message: "Enter Short\nSymbol: {{exchange}}:{{ticker}}\nPrice: {{close}}" }
];
var CorrectedMovingAverage = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  CorrectedMovingAverage,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
