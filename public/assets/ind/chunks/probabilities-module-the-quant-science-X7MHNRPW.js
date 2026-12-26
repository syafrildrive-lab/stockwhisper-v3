import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/probabilities-module-the-quant-science.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  look: 30
};
var inputConfig = [
  { id: "look", type: "int", title: "Lookback period (Trades)", defval: 30, min: 1, max: 500 }
];
var plotConfig = [
  { id: "plot0", title: "Win Rate %", color: color.aqua, lineWidth: 1 }
];
var metadata = {
  title: "Win Rate % [The Quant Science]",
  shortTitle: "Win Rate % [The Quant Science]",
  overlay: false
};
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = {
        plot0: [],
        steps: [],
        vars: { inTrade: false, tradeOutcome: NaN, size: 0, ones: 0 },
        lists: [],
        series: []
      };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const entryCondition = lt(b.close, b.open);
      const takeProfitCondExit = gt(b.close, b.open);
      const stopLossCondExit = i > 0 && lt(b.close, bars[i - 1].close);
      const isEntry = !v.inTrade && entryCondition;
      const isTp = v.inTrade && takeProfitCondExit;
      const isSl = v.inTrade && stopLossCondExit;
      if (isEntry) {
        v.inTrade = true;
        v.tradeOutcome = NaN;
      }
      if (isTp) {
        v.inTrade = false;
        v.tradeOutcome = 1;
      } else if (isSl) {
        v.inTrade = false;
        v.tradeOutcome = 0;
      }
      if (!isNaN(v.tradeOutcome) && (isTp || isSl)) {
        v.size++;
        v.ones += v.tradeOutcome;
        if (v.size > cfg.look) {
          v.size = 0;
          v.ones = 0;
        }
        v.tradeOutcome = NaN;
      }
      const value = v.size > 0 ? v.ones / v.size * 100 : NaN;
      s.plot0[i] = { time: b.time, value };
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
var ProbabilitiesModuleTheQuantScience = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ProbabilitiesModuleTheQuantScience,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
