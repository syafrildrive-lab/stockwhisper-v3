import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cm-enhanced-ichimoku.ts
var defaultInputs = {
  conversionLen: 9,
  baseLen: 26,
  spanBLen: 52,
  displacement: 26,
  showCrosses: false
};
var inputConfig = [
  { id: "conversionLen", type: "int", title: "Tenkan-Sen", defval: 9, min: 1 },
  { id: "baseLen", type: "int", title: "Kijun-Sen", defval: 26, min: 1 },
  { id: "spanBLen", type: "int", title: "Senkou Span B", defval: 52, min: 1 },
  { id: "displacement", type: "int", title: "Displacement", defval: 26, min: 1 },
  { id: "showCrosses", type: "bool", title: "Show Tenkan/Kijun Crosses", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "Tenkan-Sen", color: "#00FF00", lineWidth: 4 },
  { id: "plot1", title: "Kijun-Sen", color: "#FF00FF", lineWidth: 4 },
  { id: "plot2", title: "Senkou Span A", color: "#26A69A", lineWidth: 5 },
  { id: "plot3", title: "Senkou Span B", color: "#FF6D00", lineWidth: 5 },
  { id: "plot4", title: "Chikou Span", color: "#00FFFF", lineWidth: 4 }
];
var metadata = {
  title: "CM Enhanced Ichimoku Cloud V5",
  shortTitle: "CM Ichimoku",
  overlay: true
};
var LIME_FILL = "rgba(0, 255, 0, 0.30)";
var RED_FILL = "rgba(255, 0, 0, 0.30)";
function study(inputs) {
  const { conversionLen, baseLen, spanBLen, displacement, showCrosses } = { ...defaultInputs, ...inputs };
  const warmup = Math.max(conversionLen, baseLen, spanBLen);
  return {
    init() {
      const s = {
        extremes: [
          new WindowExtreme(false, conversionLen),
          new WindowExtreme(true, conversionLen),
          new WindowExtreme(false, baseLen),
          new WindowExtreme(true, baseLen),
          new WindowExtreme(false, spanBLen),
          new WindowExtreme(true, spanBLen)
        ],
        tenkanArr: [],
        kijunArr: [],
        spanAValues: [],
        spanBValues: [],
        tenkanPlot: [],
        kijunPlot: [],
        spanAPlot: [],
        spanBPlot: [],
        chikouPlot: [],
        upColors: [],
        downColors: [],
        arrows: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = s.extremes;
      s.lists = [s.arrows];
      s.series = [
        s.tenkanArr,
        s.kijunArr,
        s.spanAValues,
        s.spanBValues,
        s.tenkanPlot,
        s.kijunPlot,
        s.spanAPlot,
        s.spanBPlot,
        s.chikouPlot,
        s.upColors,
        s.downColors
      ];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const x = s.extremes;
      const tenkan = (x[0].step(b.high) + x[1].step(b.low)) / 2;
      const kijun = (x[2].step(b.high) + x[3].step(b.low)) / 2;
      s.tenkanArr[i] = tenkan;
      s.kijunArr[i] = kijun;
      s.spanAValues[i] = (tenkan + kijun) / 2;
      s.spanBValues[i] = (x[4].step(b.high) + x[5].step(b.low)) / 2;
      s.tenkanPlot[i] = { time, value: i < warmup ? NaN : tenkan, color: "#00FF00" };
      s.kijunPlot[i] = { time, value: i < warmup ? NaN : kijun, color: "#FF00FF" };
      s.chikouPlot[i] = { time, value: NaN };
      if (i - displacement >= 0)
        s.chikouPlot[i - displacement] = { time: bars[i - displacement].time, value: b.close };
      const srcIdx = i - displacement;
      const shown = !(srcIdx < 0 || srcIdx < warmup);
      if (!shown) {
        s.spanAPlot[i] = { time, value: NaN };
        s.spanBPlot[i] = { time, value: NaN };
      } else {
        const sA = s.spanAValues[srcIdx];
        const sB = s.spanBValues[srcIdx];
        const col = sA >= sB ? "#00FF00" : "#FF0000";
        s.spanAPlot[i] = { time, value: sA, color: col };
        s.spanBPlot[i] = { time, value: sB, color: col };
      }
      s.upColors[i] = shown && s.spanAValues[srcIdx] >= s.spanBValues[srcIdx] ? LIME_FILL : "transparent";
      s.downColors[i] = shown && s.spanAValues[srcIdx] <= s.spanBValues[srcIdx] ? RED_FILL : "transparent";
      if (showCrosses && i >= warmup + 1) {
        const tenkan1 = s.tenkanArr[i - 1];
        const kijun1 = s.kijunArr[i - 1];
        if (tenkan1 < kijun1 && tenkan > kijun) {
          s.arrows.push({ time, id: "arrow0", value: 1, color: "#FFFF00" });
        }
        if (tenkan1 > kijun1 && tenkan < kijun) {
          s.arrows.push({ time, id: "arrow1", value: -1, color: "#FFFF00" });
        }
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          "plot0": s.tenkanPlot.slice(),
          "plot1": s.kijunPlot.slice(),
          "plot2": s.spanAPlot.slice(),
          "plot3": s.spanBPlot.slice(),
          "plot4": s.chikouPlot.slice()
        },
        fills: [
          { plot1: "plot2", plot2: "plot3", options: { title: "Kumo (Cloud)", color: LIME_FILL }, colors: s.upColors.slice() },
          { plot1: "plot2", plot2: "plot3", options: { title: "Kumo (Cloud)", color: RED_FILL }, colors: s.downColors.slice() }
        ],
        arrows: s.arrows.slice()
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
var CMEnhancedIchimoku = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CMEnhancedIchimoku,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
