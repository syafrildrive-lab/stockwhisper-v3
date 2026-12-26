import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/atr20-sma-x3-5-trailing-line.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  atrLen: 20,
  atrMult: 3.5,
  lookbackHighLen: 20
};
var inputConfig = [
  { id: "atrLen", type: "int", title: "ATR Length", defval: 20, min: 1 },
  { id: "atrMult", type: "float", title: "ATR Multiplier", defval: 3.5, min: 0.1, step: 0.1 },
  { id: "lookbackHighLen", type: "int", title: "High Lookback", defval: 20, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "ATR20 SMA x3.5 Line", color: color.red, lineWidth: 2 }
];
var metadata = {
  title: "ATR20 SMA x3.5 Trailing Line",
  shortTitle: "ATR20 SMA x3.5 Trailing Line",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const sma = new WindowSma(cfg.atrLen);
      const hh = new WindowExtreme(false, cfg.lookbackHighLen);
      const s = { sma, hh, plot0: [], steps: [sma, hh], vars: {}, lists: [], series: [] };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const tr = Math.max(b.high - b.low, Math.max(Math.abs(b.high - prevClose), Math.abs(b.low - prevClose)));
      const atrSma = s.sma.step(tr) ?? NaN;
      const hh = s.hh.step(b.high) ?? NaN;
      const v = hh - cfg.atrMult * atrSma;
      s.plot0[i] = { time: b.time, value: Number.isFinite(v) ? v : NaN };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() }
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
var Atr20SmaX35TrailingLine = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  Atr20SmaX35TrailingLine,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
