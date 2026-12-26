import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/vacuum-candles.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  len: 15,
  mult: 1
};
var inputConfig = [
  { id: "len", type: "int", title: "Length", defval: 15, min: 1, max: 100 },
  { id: "mult", type: "float", title: "Multiplier", defval: 1, min: 0.1, max: 3, step: 0.1 }
];
var plotConfig = [];
var plotCandleConfig = [
  { id: "vacuum", title: "PlotCandle" }
];
var metadata = {
  title: "Vacuum Candles [XrayAlgo]",
  shortTitle: "Vacuum Candles [XrayAlgo]",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const transparentCol = color.rgb(0, 0, 0, 100);
  return {
    init() {
      const avgVolume = new WindowSma(cfg.len);
      const avgMove = new WindowSma(cfg.len);
      const s = { avgVolume, avgMove, candles: [], steps: [avgVolume, avgMove], vars: {}, lists: [], series: [] };
      s.series = [s.candles];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const volume = b.volume ?? NaN;
      const currMove = b.high - b.low;
      const avgVolume = s.avgVolume.step(volume) ?? NaN;
      const avgMove = s.avgMove.step(currMove) ?? NaN;
      const eff = volume / currMove * cfg.mult;
      const avgEff = avgVolume / avgMove;
      const relEff = eff / avgEff;
      const clampedEff = Math.max(0, Math.min(relEff, 1));
      const inefficientAlpha = Math.trunc(100 * clampedEff);
      s.candles[i] = {
        time: b.time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: color.rgb(0, 0, 0, inefficientAlpha),
        wickColor: transparentCol,
        borderColor: transparentCol,
        forceOverlay: true
      };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        plotCandles: { vacuum: s.candles.slice() }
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
var VacuumCandles = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, plotCandleConfig };
export {
  VacuumCandles,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
