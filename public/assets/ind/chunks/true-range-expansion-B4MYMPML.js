import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/true-range-expansion.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  upColor: color.green,
  downColor: color.red,
  transp: 20,
  showMA: true,
  maLen: 100,
  maType: "WMA",
  atrLen: 3,
  atrSmoothing: 15,
  atrGlobalMult: 10,
  showBasis: true,
  basisColor: color.silver,
  basisWidth: 2,
  basisTransp: 50,
  maHighColor: color.orange,
  maHighWidth: 2,
  maHighTransp: 50,
  maHighATRMult: 0.5,
  maLowColor: color.blue,
  maLowWidth: 2,
  maLowTransp: 50,
  maLowATRMult: -0.5
};
var inputConfig = [
  { id: "upColor", type: "color", title: "Up", defval: color.green },
  { id: "downColor", type: "color", title: "Down", defval: color.red },
  { id: "transp", type: "int", title: "Transparency", defval: 20, min: 0, max: 100, step: 10 },
  { id: "showMA", type: "bool", title: "Show High/Low Moving Averages", defval: true },
  { id: "maLen", type: "int", title: "MA Length", defval: 100, min: 1 },
  { id: "maType", type: "string", title: "MA Type", defval: "WMA", options: ["SMA", "EMA", "WMA", "RMA", "HMA"] },
  { id: "atrLen", type: "int", title: "ATR Length", defval: 3, min: 1 },
  { id: "atrSmoothing", type: "int", title: "ATR Smoothing", defval: 15, min: 1 },
  { id: "atrGlobalMult", type: "float", title: "ATR Multiplier", defval: 10, min: 0, step: 1 },
  { id: "showBasis", type: "bool", title: "Show Basis", defval: true },
  { id: "basisColor", type: "color", title: "Color", defval: color.silver },
  { id: "basisWidth", type: "int", title: "Width", defval: 2, min: 1, max: 5 },
  { id: "basisTransp", type: "int", title: "Transparency", defval: 50, min: 0, max: 100 },
  { id: "maHighColor", type: "color", title: "Color", defval: color.orange },
  { id: "maHighWidth", type: "int", title: "Width", defval: 2 },
  { id: "maHighTransp", type: "int", title: "Transp", defval: 50 },
  { id: "maHighATRMult", type: "float", title: "ATR Adj \u2191", defval: 0.5, step: 0.1 },
  { id: "maLowColor", type: "color", title: "Color", defval: color.blue },
  { id: "maLowWidth", type: "int", title: "Width", defval: 2 },
  { id: "maLowTransp", type: "int", title: "Transp", defval: 50 },
  { id: "maLowATRMult", type: "float", title: "ATR Adj \u2193", defval: -0.5, step: 0.1 }
];
var plotConfig = [
  { id: "plot0", title: "MA of High", color: String(color.new(color.orange, 50)), lineWidth: 2 },
  { id: "plot1", title: "MA of Low", color: String(color.new(color.blue, 50)), lineWidth: 2 },
  { id: "plot2", title: "Basis", color: String(color.new(color.silver, 50)), lineWidth: 2 }
];
var metadata = {
  title: "True Range eXpansion",
  shortTitle: "TRX",
  overlay: true
};
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > 1e-10);
function maStep(type, len) {
  switch (type) {
    case "EMA":
      return taStep.ema(len);
    case "WMA": {
      const m = taStep.wma();
      return { step: (v) => m.step(v, len), commit: () => m.commit() };
    }
    case "RMA":
      return taStep.rma(len);
    case "HMA": {
      const half = taStep.wma();
      const full = taStep.wma();
      const out = taStep.wma();
      const outLen = Math.round(Math.sqrt(len));
      return {
        step: (v) => out.step(2 * half.step(v, len / 2) - full.step(v, len), outLen),
        commit: () => {
          half.commit();
          full.commit();
          out.commit();
        }
      };
    }
    default: {
      const m = taStep.sma();
      return { step: (v) => m.step(v, len), commit: () => m.commit() };
    }
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const highCol = String(color.new(cfg.maHighColor, cfg.maHighTransp));
  const lowCol = String(color.new(cfg.maLowColor, cfg.maLowTransp));
  const basisCol = String(color.new(cfg.basisColor, cfg.basisTransp));
  const upCol = String(color.new(cfg.upColor, cfg.transp));
  const downCol = String(color.new(cfg.downColor, cfg.transp));
  return {
    init() {
      const s = {
        hiMa: maStep(cfg.maType, cfg.maLen),
        loMa: maStep(cfg.maType, cfg.maLen),
        atr: taStep.atr(cfg.atrLen),
        smooth: taStep.rma(cfg.atrSmoothing),
        plots: [[], [], []],
        candles: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.hiMa, s.loMa, s.atr, s.smooth];
      s.series = [...s.plots, s.candles];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const baseHighMA = s.hiMa.step(b.high);
      const baseLowMA = s.loMa.step(b.low);
      const smoothATR = s.smooth.step(s.atr.step(b.high, b.low, b.close));
      const adjATR = smoothATR * cfg.atrGlobalMult;
      const maHighAdj = baseHighMA + adjATR * Math.abs(cfg.maHighATRMult);
      const maLowAdj = baseLowMA - adjATR * Math.abs(cfg.maLowATRMult);
      const basis = (maHighAdj + maLowAdj) / 2;
      s.plots[0][i] = { time: b.time, value: cfg.showMA ? maHighAdj : NaN, color: highCol };
      s.plots[1][i] = { time: b.time, value: cfg.showMA ? maLowAdj : NaN, color: lowCol };
      s.plots[2][i] = { time: b.time, value: cfg.showMA && cfg.showBasis ? basis : NaN, color: basisCol };
      const col = ge(b.close, b.open) ? upCol : downCol;
      s.candles[i] = { time: b.time, open: b.low, high: b.high, low: b.low, close: b.high, color: col, borderColor: col, wickColor: col };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice() },
        markers: [],
        plotCandles: { trueRangeCandles: s.candles.slice() }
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
var TrueRangeExpansion = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TrueRangeExpansion,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
