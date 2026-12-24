import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/gwap.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 14,
  gammaFactor: 0.92
};
var inputConfig = [
  { id: "length", type: "int", title: "Length for GWAP Calculation", defval: 14 },
  { id: "gammaFactor", type: "float", title: "Gamma Weight Factor", defval: 0.92, min: 0.5, max: 1.5, step: 0.01 }
];
var plotConfig = [
  { id: "plot0", title: "Gamma Weighted Average Price", color: color.red, lineWidth: 1 }
];
var metadata = {
  title: "GWAP (Gamma Weighted Average Price)",
  shortTitle: "GWAP",
  overlay: true
};
var ne = (a, b) => Math.abs(a - b) > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length, gammaFactor } = cfg;
  const powers = [];
  return {
    init() {
      if (length < 0)
        throw new Error("Cannot create an array with a negative size.");
      if (length === 0)
        throw new Error("In 'array.set()' function. Index 0 is out of bounds, array size is 0.");
      if (powers.length === 0)
        for (let i = 0; i < length; i++)
          powers.push(Math.pow(gammaFactor, i));
      const s = { plot0: [], steps: [], vars: {}, lists: [], series: [] };
      s.series = [s.plot0];
      return s;
    },
    bar(s, bi, bars) {
      const b = bars[bi];
      let gwap = NaN;
      if (bi >= length) {
        let weightedSum = 0;
        let weightTotal = 0;
        for (let i = 0; i < length; i++) {
          weightedSum = weightedSum + bars[bi - i].close * powers[i];
          weightTotal = weightTotal + powers[i];
        }
        gwap = ne(weightTotal, 0) ? weightedSum / weightTotal : NaN;
      }
      s.plot0[bi] = { time: b.time, value: Number.isFinite(gwap) ? gwap : NaN, color: color.red };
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
var Gwap = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  Gwap,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
