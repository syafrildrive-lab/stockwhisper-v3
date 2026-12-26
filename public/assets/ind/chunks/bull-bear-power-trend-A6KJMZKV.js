import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/bull-bear-power-trend.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  showRegTrend: false,
  regLength: 8
};
var inputConfig = [
  { id: "showRegTrend", type: "bool", title: "Show Regression Trend", defval: false },
  { id: "regLength", type: "int", title: "Regression Length", defval: 8, min: 2 }
];
var plotConfig = [
  { id: "plot0", title: "Bull Trend", color: "#26A69A", lineWidth: 2 },
  { id: "plot1", title: "Bear Trend", color: "#EF5350", lineWidth: 2 },
  { id: "plot2", title: "Trend", color: "#FF6D00", lineWidth: 1 },
  { id: "plot3", title: "Bull Power", color: "#26A69A", lineWidth: 4, style: "histogram" },
  { id: "plot4", title: "Bear Power", color: "#EF5350", lineWidth: 4, style: "histogram" },
  { id: "plot5", title: "Level 2", color: "transparent", lineWidth: 0 },
  { id: "plot6", title: "Level -2", color: "transparent", lineWidth: 0 }
];
var hlineConfig = [
  { value: 0, options: { color: "#787B86", linestyle: "solid", title: "Zero" } },
  { value: 2, options: { color: "#26A69A", linestyle: "dashed", title: "Bull Zone" } },
  { value: -2, options: { color: "#EF5350", linestyle: "dashed", title: "Bear Zone" } }
];
var metadata = {
  title: "Bull Bear Power Trend",
  shortTitle: "BBPT",
  overlay: false
};
function study(inputs) {
  const { showRegTrend, regLength } = { ...defaultInputs, ...inputs };
  const warmup = 50;
  return {
    init() {
      const highest50 = new WindowExtreme(false, 50);
      const lowest50 = new WindowExtreme(true, 50);
      const atr5 = taStep.atr(5);
      const reg = showRegTrend ? taStep.linreg(regLength, 0) : null;
      const s = {
        highest50,
        lowest50,
        atr5,
        reg,
        plots: Array.from({ length: 7 }, () => []),
        steps: [highest50, lowest50, atr5, ...reg ? [reg] : []],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const highest50 = s.highest50.step(b.high);
      const lowest50 = s.lowest50.step(b.low);
      const atr = s.atr5.step(b.high, b.low, b.close) ?? 1;
      const safeAtr = atr === 0 ? 1 : atr;
      const bull = (b.close - (lowest50 ?? b.low)) / safeAtr;
      const bear = -(((highest50 ?? b.high) - b.close) / safeAtr);
      const trend = bull + bear;
      const reg = s.reg ? s.reg.step(trend) : NaN;
      const p = s.plots;
      p[0][i] = { time, value: i < warmup ? NaN : bull };
      p[1][i] = { time, value: i < warmup ? NaN : bear };
      p[2][i] = i < warmup ? { time, value: NaN } : showRegTrend ? { time, value: reg ?? NaN } : { time, value: trend };
      p[3][i] = { time, value: i < warmup ? NaN : bull < 2 ? bull - 2 : NaN };
      p[4][i] = { time, value: i < warmup ? NaN : bear > -2 ? bear + 2 : NaN };
      p[5][i] = { time, value: 2 };
      p[6][i] = { time, value: -2 };
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          "plot0": p[0].slice(),
          "plot1": p[1].slice(),
          "plot2": p[2].slice(),
          "plot3": p[3].slice(),
          "plot4": p[4].slice(),
          "plot5": p[5].slice(),
          "plot6": p[6].slice()
        },
        hlines: hlineConfig.map((h) => ({ value: h.value, options: h.options })),
        fills: [
          { plot1: "plot0", plot2: "plot5", options: { color: "rgba(0,128,0,0.15)" } },
          { plot1: "plot1", plot2: "plot6", options: { color: "rgba(255,0,0,0.15)" } },
          { plot1: "plot6", plot2: "plot5", options: { color: "rgba(255,255,255,0.12)" } }
        ]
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
var BullBearPowerTrend = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  BullBearPowerTrend,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
