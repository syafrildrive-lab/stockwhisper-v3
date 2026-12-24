import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/consecutive-higher-lower-closings.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  consecutiveHigherValues: 3,
  consecutiveLowerValues: 3,
  useOpen: false,
  useHigh: false,
  useLow: false,
  useClose: true
};
var inputConfig = [
  { id: "consecutiveHigherValues", type: "int", title: "Consecutive Higher Values for Buy", defval: 3, min: 1 },
  { id: "consecutiveLowerValues", type: "int", title: "Consecutive Lower Values for Sell", defval: 3, min: 1 },
  { id: "useOpen", type: "bool", title: "Use Open", defval: false },
  { id: "useHigh", type: "bool", title: "Use High", defval: false },
  { id: "useLow", type: "bool", title: "Use Low", defval: false },
  { id: "useClose", type: "bool", title: "Use Close", defval: true }
];
var plotConfig = [];
var metadata = {
  title: "Custom Buy/Sell Signal (Alternating Signals)",
  shortTitle: "Custom Buy/Sell Signal (Alternating Signals)",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const pick = (b) => {
    if (cfg.useOpen)
      return b.open;
    if (cfg.useHigh)
      return b.high;
    if (cfg.useLow)
      return b.low;
    return b.close;
  };
  const textColor = color.blue;
  return {
    init() {
      const s = {
        markers: [],
        times: [[], []],
        steps: [],
        vars: { upCount: 0, downCount: 0, lastSignal: 0, prev: NaN, buy: false, sell: false },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const value = pick(bars[i]);
      const valueDiff = value - v.prev;
      v.prev = value;
      if (gt(valueDiff, 0)) {
        v.upCount += 1;
        v.downCount = 0;
      } else if (lt(valueDiff, 0)) {
        v.downCount += 1;
        v.upCount = 0;
      } else {
        v.upCount = 0;
        v.downCount = 0;
      }
      const rawBuy = v.upCount === cfg.consecutiveHigherValues;
      const rawSell = v.downCount === cfg.consecutiveLowerValues;
      let buySignal = false;
      let sellSignal = false;
      if (rawBuy && v.lastSignal !== 1) {
        buySignal = true;
        v.lastSignal = 1;
      }
      if (rawSell && v.lastSignal !== -1) {
        sellSignal = true;
        v.lastSignal = -1;
      }
      const t = bars[i].time;
      if (buySignal) {
        s.markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: color.lime, text: "BUY", textColor, size: "small" });
      }
      if (sellSignal) {
        s.markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: color.red, text: "SELL", textColor, size: "small" });
      }
      v.buy = buySignal;
      v.sell = sellSignal;
      if (buySignal)
        s.times[0].push(t);
      if (sellSignal)
        s.times[1].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      const v = s.vars;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, s.times, [n > 0 && v.buy, n > 0 && v.sell])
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
var alertConditions = [
  { id: "alert0", title: "Buy Alert", message: "BUY Signal" },
  { id: "alert1", title: "Sell Alert", message: "SELL Signal" }
];
var ConsecutiveHigherLowerClosings = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  ConsecutiveHigherLowerClosings,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
