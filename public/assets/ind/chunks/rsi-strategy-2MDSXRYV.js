import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-strategy.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 12,
  oversold: 30,
  overbought: 70
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 12, min: 1 },
  { id: "oversold", type: "int", title: "Oversold", defval: 30, min: 1 },
  { id: "overbought", type: "int", title: "Overbought", defval: 70, min: 1 }
];
var plotConfig = [];
var metadata = {
  title: "Strategy RSI",
  shortTitle: "Strategy RSI",
  overlay: true
};
var EPS = 1e-10;
function study(inputs) {
  const { length, oversold, overbought } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const rsi = taStep.rsi(length);
      const s = { rsi, barColors: [], steps: [rsi], vars: { pos: 0 }, lists: [], series: [] };
      s.lists = [s.barColors];
      return s;
    },
    bar(s, i, bars) {
      const r = s.rsi.step(bars[i].close);
      const v = r == null || Number.isNaN(r) ? NaN : r;
      const vars = s.vars;
      if (v - overbought > EPS)
        vars.pos = 1;
      else if (oversold - v > EPS)
        vars.pos = -1;
      const pos = vars.pos;
      s.barColors.push({ time: bars[i].time, color: pos === -1 ? "#FF0000" : pos === 1 ? "#008000" : "#0000FF" });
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
var RsiStrategy = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  RsiStrategy,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
