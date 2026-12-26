import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-alternative-derivation.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 14,
  step: "RSI",
  rsiComparison: false
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 14, min: 2 },
  {
    id: "step",
    type: "string",
    title: "Show Steps:",
    defval: "RSI",
    options: ["change", "distance", "standardized distance", "normalized distance", "RSI"]
  },
  { id: "rsiComparison", type: "bool", title: "Plot Regular RSI for Comparison", defval: false }
];
var ALT_COL = String(color.new(color.gray, 50));
var RSI_COL = String(color.new(color.red, 25));
var plotConfig = [
  { id: "plot0", title: "alternative RSI", color: ALT_COL, lineWidth: 3 },
  { id: "plot1", title: "regular RSI", color: RSI_COL, lineWidth: 1 }
];
var metadata = {
  title: "RSI: Alternative Derivation",
  shortTitle: "AdaptiveRSI \xB7 RSI alternative derivation",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length } = cfg;
  const normalizationFactor = length - 1;
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const myEma = taStep.rma(length);
      const ccVol = taStep.rma(length);
      const rsi = cfg.rsiComparison ? taStep.rsi(length) : null;
      const s = {
        myEma,
        ccVol,
        rsi,
        plot0: [],
        plot1: [],
        steps: [myEma, ccVol, ...rsi ? [rsi] : []],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const myEma = s.myEma.step(b.close);
      const ccVol = s.ccVol.step(i > 0 ? Math.abs(b.close - bars[i - 1].close) : NaN);
      const rsi = s.rsi ? s.rsi.step(b.close) : NaN;
      const distance = b.close - myEma;
      const standardized = distance / ccVol;
      const normalized = standardized / normalizationFactor;
      const myRsi = 50 * (1 + normalized);
      let v;
      switch (cfg.step) {
        case "change":
          v = ccVol;
          break;
        case "distance":
          v = distance;
          break;
        case "standardized distance":
          v = standardized;
          break;
        case "normalized distance":
          v = normalized;
          break;
        case "RSI":
          v = myRsi;
          break;
        default:
          v = NaN;
      }
      s.plot0[i] = { time: b.time, value: fin(v), color: ALT_COL };
      s.plot1[i] = { time: b.time, value: s.rsi ? fin(rsi) : NaN, color: RSI_COL };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() }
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
var RsiAlternativeDerivation = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RsiAlternativeDerivation,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
