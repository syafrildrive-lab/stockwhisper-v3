import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/dynamic-stop-loss-take-profit.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  atrLength: 14,
  slMultiplier: 1.5,
  tpMultiplier: 3,
  tradeType: "Long"
};
var inputConfig = [
  { id: "atrLength", type: "int", title: "ATR Length", defval: 14 },
  { id: "slMultiplier", type: "float", title: "Stop Loss Multiplier", defval: 1.5, min: 1.5, max: 4, step: 0.5 },
  { id: "tpMultiplier", type: "float", title: "Take Profit Multiplier", defval: 3, min: 2, max: 5, step: 0.5 },
  { id: "tradeType", type: "string", title: "Trade Type", defval: "Long", options: ["Long", "Short"] }
];
var plotConfig = [
  { id: "plot0", title: "Stop Loss", color: color.red, lineWidth: 1 },
  { id: "plot1", title: "Take Profit", color: color.lime, lineWidth: 1 }
];
var metadata = {
  title: "Dynamic Stop Loss & Take Profit",
  shortTitle: "Dynamic Stop Loss & Take Profit",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const isLong = cfg.tradeType === "Long";
  return {
    init() {
      const atr = taStep.atr(cfg.atrLength);
      const s = { atr, plot0: [], plot1: [], steps: [atr], vars: {}, lists: [], series: [] };
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const atr = s.atr.step(b.high, b.low, b.close);
      const sl = atr * cfg.slMultiplier;
      s.plot0[i] = { time: b.time, value: isLong ? b.close - sl : b.close + sl, color: color.red };
      const tp = atr * cfg.tpMultiplier;
      s.plot1[i] = { time: b.time, value: isLong ? b.close + tp : b.close - tp, color: color.lime };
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
var DynamicStopLossTakeProfit = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  DynamicStopLossTakeProfit,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
