import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/aggressive-pullback-indicator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  emaLength: 50,
  stopSizeInput: 1,
  riskToReward: 1
};
var inputConfig = [
  { id: "emaLength", type: "int", title: "EMA Length:", defval: 50, min: 1 },
  { id: "stopSizeInput", type: "float", title: "Stop Distance (ATR):", defval: 1, min: 0 },
  { id: "riskToReward", type: "float", title: "R:R:", defval: 1, min: 0.1 }
];
var plotConfig = [
  { id: "plot0", title: "EMA", color: color.red, lineWidth: 1 },
  { id: "plot1", title: "Long Stop Price", color: color.red, lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "Short Stop Price", color: color.red, lineWidth: 1, style: "linebr" },
  { id: "plot3", title: "Long Target Price", color: color.green, lineWidth: 1, style: "linebr" },
  { id: "plot4", title: "Short Target Price", color: color.green, lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "Aggressive Pullback Indicator",
  shortTitle: "API",
  overlay: true
};
function study(inputs) {
  const { emaLength, stopSizeInput, riskToReward } = { ...defaultInputs, ...inputs };
  const at = (bars, i, k, f) => i - k >= 0 ? bars[i - k][f] : NaN;
  const twoBars = (valid, price, i, time) => {
    const prev = i > 0 && valid[i - 1];
    const value = valid[i] ? price[i] : prev ? price[i - 1] : NaN;
    return { time, value };
  };
  return {
    init() {
      const ema = taStep.ema(emaLength);
      const atr = taStep.atr(14);
      const lowLow = new WindowExtreme(true, 5);
      const highHigh = new WindowExtreme(false, 5);
      const highOpen = new WindowExtreme(false, 5);
      const lowOpen = new WindowExtreme(true, 5);
      const s = {
        ema,
        atr,
        lowLow,
        highHigh,
        highOpen,
        lowOpen,
        validLong: [],
        validShort: [],
        tradeStopPrice: [],
        tradeTargetPrice: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        plot4: [],
        markers: [],
        flags: [],
        times: [],
        steps: [ema, atr, lowLow, highHigh, highOpen, lowOpen],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.times];
      s.series = [
        s.validLong,
        s.validShort,
        s.tradeStopPrice,
        s.tradeTargetPrice,
        s.plot0,
        s.plot1,
        s.plot2,
        s.plot3,
        s.plot4,
        s.flags
      ];
      return s;
    },
    bar(s, i, bars) {
      const { open, close, high, low, time } = bars[i];
      const e = s.ema.step(close);
      const currentATR = s.atr.step(high, low, close);
      const lowest5Low = s.lowLow.step(low);
      const highest5High = s.highHigh.step(high);
      const highest5Open = s.highOpen.step(open);
      const lowest5Open = s.lowOpen.step(open);
      const stopSize = currentATR * stopSizeInput;
      const longEntrySize = close - lowest5Low + stopSize;
      const shortEntrySize = highest5High - close + stopSize;
      const o1 = at(bars, i, 1, "open"), c1 = at(bars, i, 1, "close"), o2 = at(bars, i, 2, "open"), o5 = at(bars, i, 5, "open");
      const h1 = at(bars, i, 1, "high"), h2 = at(bars, i, 2, "high"), l1 = at(bars, i, 1, "low"), l2 = at(bars, i, 2, "low");
      const c2 = at(bars, i, 2, "close");
      const rule1L = close > e && o1 > c1 && close > open && close >= o1 && c1 >= open && close - open > o1 - c1;
      const rule2L = open < o2;
      const rule3L = close < o5;
      const rule4L = close < highest5Open;
      const rule5L = highest5High > e && (h1 > e || h2 > e);
      const rule6L = close > e && (c1 > e || c2 > e);
      const validLong = rule1L && rule2L && (rule3L || rule4L) && rule5L && rule6L;
      s.validLong[i] = validLong;
      const rule1S = close < e && c1 > o1 && open > close && open >= c1 && o1 >= close && open - close > c1 - o1;
      const rule2S = open > o2;
      const rule3S = close > o5;
      const rule4S = close > lowest5Open;
      const rule5S = lowest5Low < e && (l1 < e || l2 < e);
      const rule6S = close < e && (c1 < e || c2 < e);
      const validShort = rule1S && rule2S && (rule3S || rule4S) && rule5S && rule6S;
      s.validShort[i] = validShort;
      let stop = 0;
      let target = 0;
      if (validLong) {
        stop = close - longEntrySize;
        target = close + longEntrySize * riskToReward;
      }
      if (validShort) {
        stop = close + shortEntrySize;
        target = close - shortEntrySize * riskToReward;
      }
      s.tradeStopPrice[i] = stop;
      s.tradeTargetPrice[i] = target;
      s.plot0[i] = { time, value: e };
      s.plot1[i] = twoBars(s.validLong, s.tradeStopPrice, i, time);
      s.plot2[i] = twoBars(s.validShort, s.tradeStopPrice, i, time);
      s.plot3[i] = twoBars(s.validLong, s.tradeTargetPrice, i, time);
      s.plot4[i] = twoBars(s.validShort, s.tradeTargetPrice, i, time);
      if (validLong)
        s.markers.push({ time, position: "belowBar", shape: "triangleUp", color: color.green, size: "auto" });
      if (validShort)
        s.markers.push({ time, position: "aboveBar", shape: "triangleDown", color: color.red, size: "auto" });
      const flag = validLong || validShort;
      s.flags[i] = flag;
      if (flag)
        s.times.push(time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice(), plot4: s.plot4.slice() },
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, [s.times], [n > 0 && s.flags[n - 1]])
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
  { id: "alert0", title: "API Alert!", message: "Pullback signal for {{ticker}}" }
];
var AggressivePullbackIndicator = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  AggressivePullbackIndicator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
