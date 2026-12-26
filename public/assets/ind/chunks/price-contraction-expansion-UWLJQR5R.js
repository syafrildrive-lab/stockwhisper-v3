import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/price-contraction-expansion.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  lenRange: 20,
  multThresh: 0.8,
  volPeriod: 20,
  volThresh: 1.5,
  lowVolThresh: 0.7
};
var inputConfig = [
  { id: "lenRange", type: "int", title: "Body average period", defval: 20 },
  { id: "multThresh", type: "float", title: "Threshold multiplier", defval: 0.8, step: 0.1 },
  { id: "volPeriod", type: "int", title: "Volume average period", defval: 20 },
  { id: "volThresh", type: "float", title: "High volume multiplier", defval: 1.5, step: 0.1 },
  { id: "lowVolThresh", type: "float", title: "Low volume multiplier", defval: 0.7, step: 0.1 }
];
var plotConfig = [];
var metadata = {
  title: "Price Contraction / Expansion",
  shortTitle: "Price Contraction / Expansion",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const { lenRange, multThresh, volPeriod, volThresh, lowVolThresh } = { ...defaultInputs, ...inputs };
  const yellow = String(color.new(color.yellow, 0));
  const blue = String(color.new(color.blue, 0));
  const green = String(color.new(color.green, 0));
  const red = String(color.new(color.red, 0));
  return {
    init() {
      const avgBody = new WindowSma(lenRange);
      const avgVol = new WindowSma(volPeriod);
      const s = { avgBody, avgVol, barColors: [], steps: [avgBody, avgVol], vars: { barColor: null }, lists: [], series: [] };
      s.lists = [s.barColors];
      return s;
    },
    bar(s, i, bars) {
      const { open, close, time } = bars[i];
      const bodySize = Math.abs(close - open);
      const volume = bars[i].volume ?? NaN;
      const avgBody = s.avgBody.step(bodySize);
      const avgVol = s.avgVol.step(volume);
      const thresh = avgBody * multThresh;
      const isHighVol = ge(volume, avgVol * volThresh);
      const isLowVol = le(volume, avgVol * lowVolThresh);
      const isContraction = lt(bodySize, thresh);
      const isExpansion = ge(bodySize, thresh);
      const isBull = gt(close, open);
      const isBear = lt(close, open);
      const v = s.vars;
      if (isContraction && isHighVol)
        v.barColor = yellow;
      else if (isContraction)
        v.barColor = blue;
      else if (isExpansion && isLowVol)
        v.barColor = blue;
      else if (isExpansion && isBull)
        v.barColor = green;
      else if (isExpansion && isBear)
        v.barColor = red;
      if (v.barColor !== null)
        s.barColors.push({ time, color: v.barColor });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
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
var PriceContractionExpansion = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  PriceContractionExpansion,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
