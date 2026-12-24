import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/liquidity-indicator.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  lengthHigh: 10,
  lengthLow: 10
};
var inputConfig = [
  { id: "lengthHigh", type: "int", title: "Lookback Period for Local Highs", defval: 10 },
  { id: "lengthLow", type: "int", title: "Lookback Period for Local Lows", defval: 10 }
];
var plotConfig = [
  { id: "plot0", title: "Local High Line", color: color.red, lineWidth: 2, style: "stepline" },
  { id: "plot1", title: "Local Low Line", color: color.green, lineWidth: 2, style: "stepline" }
];
var metadata = {
  title: "Liquidity Indicator",
  shortTitle: "Liquidity Indicator",
  overlay: true
};
var EPS = 1e-10;
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const highest = new WindowExtreme(false, cfg.lengthHigh);
      const lowest = new WindowExtreme(true, cfg.lengthLow);
      const s = {
        highest,
        lowest,
        plot0: [],
        plot1: [],
        flags: [[], []],
        times: [[], []],
        steps: [highest, lowest],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const isLocalHigh = eq(b.high, s.highest.step(b.high));
      const isLocalLow = eq(b.low, s.lowest.step(b.low));
      s.plot0[i] = { time: b.time, value: isLocalHigh ? b.high : NaN };
      s.plot1[i] = { time: b.time, value: isLocalLow ? b.low : NaN };
      s.flags[0][i] = isLocalHigh;
      s.flags[1][i] = isLocalLow;
      if (isLocalHigh)
        s.times[0].push(b.time);
      if (isLocalLow)
        s.times[1].push(b.time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        // alertcondition(isLocalHigh, "Local High Detected") / alertcondition(isLocalLow, "Local Low Detected")
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
  { id: "alert0", title: "Local High Detected", message: "Local high detected at [CurrencyPair] [TimeFrame]" },
  { id: "alert1", title: "Local Low Detected", message: "Local low detected at [CurrencyPair] [TimeFrame]" }
];
var LiquidityIndicator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  LiquidityIndicator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
