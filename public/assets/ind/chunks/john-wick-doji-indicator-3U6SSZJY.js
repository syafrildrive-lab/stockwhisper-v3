import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/john-wick-doji-indicator.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  maxWick: 60,
  showJWic: true,
  showReverseJWic: false
};
var inputConfig = [
  { id: "maxWick", type: "float", title: "John Wick Max Upper Wick Size", defval: 60, min: 0.1, step: 1 },
  { id: "showJWic", type: "bool", title: "Show John Wick Candles?", defval: true },
  { id: "showReverseJWic", type: "bool", title: "Show Reverse John Wick Candles?", defval: false }
];
var plotConfig = [];
var metadata = {
  title: "John Wick",
  shortTitle: "John Wick",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
function study(inputs) {
  const { maxWick, showJWic, showReverseJWic } = { ...defaultInputs, ...inputs };
  const black = String(color.rgb(0, 0, 0));
  return {
    init() {
      const s = { barColors: [], flags: [], alertCalls: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.barColors, s.alertCalls];
      s.series = [s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      let bullishJC = false;
      let bearishJC = false;
      const body = Math.abs(b.close - b.open);
      const upperWick = b.high - Math.max(b.open, b.close);
      const lowerWick = Math.min(b.open, b.close) - b.low;
      const upperWickPct = ne(body, 0) ? upperWick / body * 100 : NaN;
      const lowerWickPct = ne(body, 0) ? lowerWick / body * 100 : NaN;
      if (lt(b.open, b.close)) {
        if (gt(lowerWick, upperWick))
          bullishJC = gt(lowerWickPct, maxWick);
      }
      if (gt(b.open, b.close)) {
        if (gt(upperWick, lowerWick))
          bearishJC = gt(upperWickPct, maxWick);
      }
      if (gt(b.open, b.close) && showReverseJWic) {
        if (gt(lowerWick, upperWick))
          bullishJC = gt(lowerWickPct, maxWick);
      }
      if (lt(b.open, b.close) && showReverseJWic) {
        if (gt(upperWick, lowerWick))
          bearishJC = gt(upperWickPct, maxWick);
      }
      if ((bullishJC || bearishJC) && (showJWic || showReverseJWic))
        s.barColors.push({ time: b.time, color: black });
      s.flags[i] = bullishJC || bearishJC;
      if ((bullishJC || bearishJC) && showJWic)
        s.alertCalls.push({ time: b.time, message: "John Wick Candle", freq: "once_per_bar_close" });
    },
    result(s, bars) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        barColors: s.barColors.slice(),
        alerts: alertStates(alertConditions, bars, [s.flags]),
        alertCalls: s.alertCalls.slice()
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
  { id: "alert0", title: "John Wick Candle", message: "[CurrencyPair] [TimeFrame], John Wick candle" }
];
var hasAlertFunction = true;
var JohnWickDoji = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions, hasAlertFunction };
export {
  JohnWickDoji,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
