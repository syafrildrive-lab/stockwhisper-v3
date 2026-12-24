import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/adaptive-heikin-ashi.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  atrLength: 14,
  oscillationRange: 0.2,
  adaptSensitivity: 6,
  showBorders: true,
  showWicks: true,
  colBullBody: "#089981",
  colBearBody: "#f23645",
  colBullWick: "#089981",
  colBearWick: "#f23645",
  colBullBorder: "#089981",
  colBearBorder: "#f23645",
  transpBody: 0,
  transpWick: 0,
  transpBorder: 0,
  showWeight: false,
  weightColor: color.gray
};
var inputConfig = [
  { id: "atrLength", type: "int", title: "ATR Length", defval: 14, min: 1 },
  { id: "oscillationRange", type: "float", title: "Oscillation Range", defval: 0.2, min: 0, max: 0.5, step: 0.01 },
  { id: "adaptSensitivity", type: "float", title: "Adapt Sensitivity", defval: 6, min: -3, step: 0.1 },
  { id: "showBorders", type: "bool", title: "Show Borders", defval: true },
  { id: "showWicks", type: "bool", title: "Show Wicks", defval: true },
  { id: "colBullBody", type: "color", title: "Bull Body", defval: "#089981" },
  { id: "colBearBody", type: "color", title: "Bear Body", defval: "#f23645" },
  { id: "colBullWick", type: "color", title: "Bull Wick", defval: "#089981" },
  { id: "colBearWick", type: "color", title: "Bear Wick", defval: "#f23645" },
  { id: "colBullBorder", type: "color", title: "Bull Border", defval: "#089981" },
  { id: "colBearBorder", type: "color", title: "Bear Border", defval: "#f23645" },
  { id: "transpBody", type: "int", title: "Body Transparency (0..100)", defval: 0, min: 0, max: 100 },
  { id: "transpWick", type: "int", title: "Wick Transparency (0..100)", defval: 0, min: 0, max: 100 },
  { id: "transpBorder", type: "int", title: "Border Transparency (0..100)", defval: 0, min: 0, max: 100 },
  { id: "showWeight", type: "bool", title: "Show Adaptive Weight", defval: false },
  { id: "weightColor", type: "color", title: "Weight Plot Color", defval: color.gray }
];
var plotConfig = [
  { id: "plot0", title: "Adaptive Weight", color: color.gray, lineWidth: 2 }
];
var metadata = {
  title: "Adaptive Heikin Ashi [CHE]",
  shortTitle: "Adaptive Heikin Ashi [CHE]",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var fin = (v) => Number.isFinite(v) ? v : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const bullBody = String(color.new(cfg.colBullBody, cfg.transpBody));
  const bearBody = String(color.new(cfg.colBearBody, cfg.transpBody));
  const bullWick = String(color.new(cfg.colBullWick, cfg.transpWick));
  const bearWick = String(color.new(cfg.colBearWick, cfg.transpWick));
  const bullBorder = String(color.new(cfg.colBullBorder, cfg.transpBorder));
  const bearBorder = String(color.new(cfg.colBearBorder, cfg.transpBorder));
  return {
    init() {
      const atr = taStep.atr(cfg.atrLength);
      const atrSma = new WindowSma(cfg.atrLength);
      const s = {
        atr,
        atrSma,
        candles: [],
        plot0: [],
        steps: [atr, atrSma],
        vars: { haOpen: NaN, prevHaClose: NaN },
        lists: [],
        series: []
      };
      s.series = [s.candles, s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const atr = s.atr.step(b.high, b.low, b.close);
      const atrSmaRaw = s.atrSma.step(atr);
      const haClose = (b.open + b.high + b.low + b.close) / 4;
      const atrSma = isNaN(atrSmaRaw) ? atr : atrSmaRaw;
      const atrNorm = Math.min(Math.max((atr / atrSma - 1) * cfg.adaptSensitivity, -1), 1);
      const w = 0.5 + cfg.oscillationRange * atrNorm;
      const initialOpen = (1 - w) * b.open + w * b.close;
      const haOpen = !Number.isFinite(v.haOpen) ? initialOpen : v.haOpen * w + v.prevHaClose * (1 - w);
      v.haOpen = haOpen;
      const haHigh = Math.max(b.high, Math.max(haOpen, haClose));
      const haLow = Math.min(b.low, Math.min(haOpen, haClose));
      v.prevHaClose = haClose;
      const bull = gt(haClose, haOpen);
      s.candles[i] = {
        time: b.time,
        open: fin(haOpen),
        high: fin(haHigh),
        low: fin(haLow),
        close: fin(haClose),
        color: bull ? bullBody : bearBody,
        wickColor: cfg.showWicks ? bull ? bullWick : bearWick : "transparent",
        borderColor: cfg.showBorders ? bull ? bullBorder : bearBorder : "transparent"
      };
      s.plot0[i] = { time: b.time, value: cfg.showWeight && Number.isFinite(w) ? w : NaN, color: cfg.weightColor };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        plotCandles: { adaptiveHeikinAshi: s.candles.slice() }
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
var AdaptiveHeikinAshi = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AdaptiveHeikinAshi,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
