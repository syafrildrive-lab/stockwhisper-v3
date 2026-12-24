import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/shock-percentile-moving-average-nal.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  colMode: "Standard",
  length: 30,
  lookback: 30,
  gate: 50,
  useSlope: true,
  slopeLen: 9,
  slopeGate: 0.75
};
var inputConfig = [
  { id: "colMode", type: "string", title: "Color Mode", defval: "Standard", options: ["Standard", "Nordic", "Simple"] },
  { id: "length", type: "int", title: "Baseline Length", defval: 30 },
  { id: "lookback", type: "int", title: "Percentrank Lookback", defval: 30, min: 2 },
  { id: "gate", type: "int", title: "% Gate", defval: 50, min: 0, max: 99 },
  { id: "useSlope", type: "bool", title: "Use Slope Gate?", defval: true },
  { id: "slopeLen", type: "int", title: "Slope Lookback (bars)", defval: 9 },
  { id: "slopeGate", type: "float", title: "% Slope Gate", defval: 0.75, step: 0.1 }
];
var STANDARD_UP = String(color.rgb(0, 255, 200));
var plotConfig = [
  { id: "plot0", title: "Shock Percentile Moving Average", color: STANDARD_UP, lineWidth: 2 }
];
var metadata = {
  title: "Shock Percentile Moving Average | NAL",
  shortTitle: "Shock Percentile MA",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const [colUp, colDn, colNu] = cfg.colMode === "Nordic" ? [String(color.rgb(0, 96, 175)), String(color.rgb(150, 154, 169)), color.gray] : cfg.colMode === "Simple" ? [color.lime, color.red, color.gray] : [STANDARD_UP, String(color.rgb(32, 94, 144)), color.gray];
  return {
    init() {
      const s = {
        per: taStep.percentrank(cfg.lookback),
        ema: taStep.ema(cfg.length),
        spma: [],
        plot0: [],
        candles: [],
        barColors: [],
        vars: { nal: 0 },
        steps: [],
        lists: [],
        series: []
      };
      s.steps = [s.per, s.ema];
      s.series = [s.spma, s.plot0, s.candles, s.barColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const spma = s.spma;
      const ret = i > 0 ? b.close - bars[i - 1].close : NaN;
      const per = s.per.step(ret) ?? NaN;
      const ema = s.ema.step(b.close) ?? NaN;
      const prev = i > 0 ? spma[i - 1] : NaN;
      spma[i] = isNaN(prev) ? ema : gt(per, cfg.gate) ? ema : prev;
      const back = i >= cfg.slopeLen ? spma[i - cfg.slopeLen] : NaN;
      const slopePer = (spma[i] - back) / back * 100;
      const slopeOk = cfg.useSlope ? gt(slopePer, cfg.slopeGate) : true;
      const nal = gt(spma[i], prev) && slopeOk ? 1 : lt(spma[i], prev) ? -1 : s.vars.nal;
      s.vars.nal = nal;
      const col = nal === 1 ? colUp : nal === -1 ? colDn : colNu;
      s.candles[i] = {
        time: b.time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: col,
        wickColor: col,
        borderColor: col,
        forceOverlay: true
      };
      s.barColors[i] = { time: b.time, color: col };
      s.plot0[i] = { time: b.time, value: Number.isFinite(spma[i]) ? spma[i] : NaN, color: col };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        plotCandles: { candles: s.candles.slice() },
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
var ShockPercentileMovingAverageNal = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ShockPercentileMovingAverageNal,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
