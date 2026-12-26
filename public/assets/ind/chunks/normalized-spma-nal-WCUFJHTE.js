import {
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/normalized-spma-nal.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  colMode: "Standard",
  lookback: 50,
  gate: 50,
  normLength: 20,
  normSDLen: 30
};
var inputConfig = [
  { id: "colMode", type: "string", title: "Color Mode", defval: "Standard", options: ["Standard", "Nordic", "Simple"], group: "Visuals" },
  {
    id: "lookback",
    type: "int",
    title: "Percentrank Lookback",
    defval: 50,
    min: 2,
    group: "Normalized SPMA",
    tooltip: "Number of historical bars used to rank the current returns."
  },
  {
    id: "gate",
    type: "int",
    title: "% Gate",
    defval: 50,
    min: 0,
    max: 99,
    group: "Normalized SPMA",
    tooltip: "Minimum percentile rank required for the SPMA to update."
  },
  { id: "normLength", type: "int", title: "Normalized SPMA Length", defval: 20, min: 1, group: "Normalized SPMA" },
  { id: "normSDLen", type: "int", title: "Normalized SD Length", defval: 30, min: 2, group: "Normalized SPMA" }
];
var STANDARD_UP = String(color.rgb(0, 255, 200));
var MIDLINE_COL = String(color.new(color.white, 50));
var plotConfig = [
  { id: "plot0", title: "Normalized SPMA", color: color.gray, lineWidth: 1 },
  { id: "plot1", title: "Normalized SPMA Lower SD", color: color.gray, lineWidth: 1 }
];
var metadata = {
  title: "Normalized SPMA | NAL",
  shortTitle: "Normalized SPMA",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const [colUp, colDn, colNu] = cfg.colMode === "Nordic" ? [String(color.rgb(0, 96, 175)), String(color.rgb(150, 154, 169)), color.gray] : cfg.colMode === "Simple" ? [color.lime, color.red, color.gray] : [STANDARD_UP, String(color.rgb(32, 94, 144)), color.gray];
  return {
    init() {
      const s = {
        per: taStep.percentrank(cfg.lookback),
        ema: taStep.ema(cfg.normLength),
        sd: new WindowStdev(cfg.normSDLen),
        spma: [],
        plot0: [],
        plot1: [],
        candles: [],
        barColors: [],
        steps: [],
        vars: { nal: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.per, s.ema, s.sd];
      s.series = [s.spma, s.plot0, s.plot1, s.candles, s.barColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const ret = i > 0 ? b.close - bars[i - 1].close : NaN;
      const per = s.per.step(ret);
      const ema = s.ema.step(b.close);
      const prev = i > 0 ? s.spma[i - 1] : NaN;
      const spma = isNaN(prev) ? ema : gt(per, cfg.gate) ? ema : prev;
      s.spma[i] = spma;
      const norm = ne(b.close, 0) ? -spma / b.close : NaN;
      const lower = norm - s.sd.step(norm);
      const long = gt(lower, -1);
      const short = lt(norm, -1);
      const nal = long ? 1 : short ? -1 : s.vars.nal;
      s.vars.nal = nal;
      const col = nal === 1 ? colUp : nal === -1 ? colDn : colNu;
      s.plot0[i] = { time: b.time, value: Number.isFinite(norm) ? norm : NaN, color: short ? colDn : colNu };
      s.plot1[i] = { time: b.time, value: Number.isFinite(lower) ? lower : NaN, color: long ? colUp : colNu };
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
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: [{ value: -1, options: { title: "Normalized Midline", color: MIDLINE_COL, linestyle: "dashed" } }],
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
var NormalizedSpmaNal = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  NormalizedSpmaNal,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
