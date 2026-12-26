import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ichimoku-ema-bands.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  convLen: 5,
  baseLen: 26,
  emaLen: 26,
  atrLength: 200,
  atrMult: 2.272,
  laggingSpan2Periods: 52,
  displacement: 26
};
var inputConfig = [
  { id: "convLen", type: "int", title: "Conversion Length", defval: 5, min: 1 },
  { id: "baseLen", type: "int", title: "Base Length", defval: 26, min: 1 },
  { id: "emaLen", type: "int", title: "EMA Length", defval: 26, min: 1 },
  { id: "atrLength", type: "int", title: "ATR Length", defval: 200, min: 1 },
  { id: "atrMult", type: "float", title: "ATR Multiplier", defval: 2.272, min: 0.1, step: 1e-3 },
  { id: "laggingSpan2Periods", type: "int", title: "Lagging Span 2 Periods", defval: 52, min: 1 },
  { id: "displacement", type: "int", title: "Displacement", defval: 26, min: 1 }
];
var plotConfig = [
  // Pine: plot(out, title="EMA", color=orange, transp=85)
  { id: "ema", title: "EMA", color: "rgba(255,165,0,0.15)", lineWidth: 1 },
  // Pine: plot(emaup, title="EMAUP", color=red)
  { id: "emaUp", title: "EMA Upper Band", color: "#EF5350", lineWidth: 1 },
  // Pine: plot(emadw, title="EMADW", color=green)
  { id: "emaDw", title: "EMA Lower Band", color: "#26A69A", lineWidth: 1 },
  // Pine: plot(conversionLine, color=red)
  { id: "conversion", title: "Conversion Line", color: "#EF5350", lineWidth: 1 },
  // Pine: plot(baseLine, color=kjuncol, linewidth=2, transp=5) — conditional color per bar
  { id: "base", title: "Base Line", color: "#2962FF", lineWidth: 2 },
  // Pine: plot(leadLine1, offset=displacement, color=green, transp=85)
  { id: "lead1", title: "Senkou Span A", color: "rgba(38,166,154,0.15)", lineWidth: 1 },
  // Pine: plot(leadLine2, offset=displacement, color=red, transp=85)
  { id: "lead2", title: "Senkou Span B", color: "rgba(239,83,80,0.15)", lineWidth: 1 }
];
var metadata = {
  title: "Ichimoku EMA Bands",
  shortTitle: "Ichi EMA",
  overlay: true
};
function study(inputs) {
  const { convLen, baseLen, emaLen, atrLength, atrMult, laggingSpan2Periods, displacement } = { ...defaultInputs, ...inputs };
  const warmup = Math.max(convLen, baseLen, emaLen, atrLength);
  return {
    init() {
      const ema = taStep.ema(emaLen);
      const atr = taStep.atr(atrLength);
      const convHigh = new WindowExtreme(false, convLen);
      const convLow = new WindowExtreme(true, convLen);
      const baseHigh = new WindowExtreme(false, baseLen);
      const baseLow = new WindowExtreme(true, baseLen);
      const span2High = new WindowExtreme(false, laggingSpan2Periods);
      const span2Low = new WindowExtreme(true, laggingSpan2Periods);
      const s = {
        ema,
        atr,
        convHigh,
        convLow,
        baseHigh,
        baseLow,
        span2High,
        span2Low,
        tenkanVals: [],
        kijunVals: [],
        span2HighArr: [],
        span2LowArr: [],
        emaPlot: [],
        emaUpPlot: [],
        emaDwPlot: [],
        convPlot: [],
        basePlot: [],
        lead1Plot: [],
        lead2Plot: [],
        steps: [ema, atr, convHigh, convLow, baseHigh, baseLow, span2High, span2Low],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [
        s.tenkanVals,
        s.kijunVals,
        s.span2HighArr,
        s.span2LowArr,
        s.emaPlot,
        s.emaUpPlot,
        s.emaDwPlot,
        s.convPlot,
        s.basePlot,
        s.lead1Plot,
        s.lead2Plot
      ];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const e = s.ema.step(b.close);
      const a = s.atr.step(b.high, b.low, b.close);
      const convH = s.convHigh.step(b.high);
      const convL = s.convLow.step(b.low);
      const baseH = s.baseHigh.step(b.high);
      const baseL = s.baseLow.step(b.low);
      s.span2HighArr[i] = s.span2High.step(b.high);
      s.span2LowArr[i] = s.span2Low.step(b.low);
      const conv = i < convLen ? NaN : (convH + convL) / 2;
      const base = i < baseLen ? NaN : (baseH + baseL) / 2;
      s.tenkanVals[i] = conv;
      s.kijunVals[i] = base;
      s.emaPlot[i] = { time, value: e == null || i < emaLen ? NaN : e };
      if (e == null || a == null || i < warmup) {
        s.emaUpPlot[i] = { time, value: NaN };
        s.emaDwPlot[i] = { time, value: NaN };
      } else {
        s.emaUpPlot[i] = { time, value: e + a * atrMult };
        s.emaDwPlot[i] = { time, value: e - a * atrMult };
      }
      s.convPlot[i] = { time, value: conv };
      let color;
      if (isNaN(conv) || isNaN(base)) {
        color = "#FFA500";
      } else if (conv > base) {
        color = "#2962FF";
      } else if (conv < base) {
        color = "#EF5350";
      } else {
        color = "#FFA500";
      }
      s.basePlot[i] = { time, value: base, color };
      const srcIdx = i - displacement;
      if (srcIdx < 0 || isNaN(s.tenkanVals[srcIdx]) || isNaN(s.kijunVals[srcIdx])) {
        s.lead1Plot[i] = { time, value: NaN };
      } else {
        s.lead1Plot[i] = { time, value: (s.tenkanVals[srcIdx] + s.kijunVals[srcIdx]) / 2 };
      }
      if (srcIdx < 0 || srcIdx < laggingSpan2Periods) {
        s.lead2Plot[i] = { time, value: NaN };
      } else {
        s.lead2Plot[i] = { time, value: (s.span2HighArr[srcIdx] + s.span2LowArr[srcIdx]) / 2 };
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          "ema": s.emaPlot.slice(),
          "emaUp": s.emaUpPlot.slice(),
          "emaDw": s.emaDwPlot.slice(),
          "conversion": s.convPlot.slice(),
          "base": s.basePlot.slice(),
          "lead1": s.lead1Plot.slice(),
          "lead2": s.lead2Plot.slice()
        },
        fills: [
          // Pine: fill(p1, p2, silver) — default transp=90 → 10% opacity
          { plot1: "lead1", plot2: "lead2", options: { color: "rgba(192,192,192,0.10)" } }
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
var IchimokuEMABands = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  IchimokuEMABands,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
