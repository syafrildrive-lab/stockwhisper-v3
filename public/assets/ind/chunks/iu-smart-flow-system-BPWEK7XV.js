import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/iu-smart-flow-system.ts
import { taStep, color } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  length: 10,
  trendLength: 50,
  rsiLength: 14
};
var inputConfig = [
  { id: "length", type: "int", title: "Imbalance length", defval: 10 },
  { id: "trendLength", type: "int", title: "Trend length", defval: 50 },
  { id: "rsiLength", type: "int", title: "RSI Lenght = ", defval: 14 }
];
var plotConfig = [
  { id: "plot0", title: "Bull Trend", color: color.gray, lineWidth: 2 },
  { id: "plot1", title: "Bear Trned", color: color.gray, lineWidth: 2 }
];
var metadata = {
  title: "IU Smart Flow System",
  shortTitle: "IU Smart Flow System",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const fillCol = String(color.new(color.gray, 90));
  return {
    init() {
      const highest = new WindowExtreme(false, cfg.length);
      const lowest = new WindowExtreme(true, cfg.length);
      const atr = taStep.atr(14);
      const sma = new WindowSma(cfg.trendLength);
      const rsi = taStep.rsi(cfg.rsiLength);
      const s = {
        highest,
        lowest,
        atr,
        sma,
        rsi,
        plot0: [],
        plot1: [],
        markers: [],
        alertCalls: [],
        steps: [highest, lowest, atr, sma, rsi],
        // var in_long = false; var in_short = false
        vars: { inLong: false, inShort: false },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.alertCalls];
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const close = b.close;
      const highest = s.highest.step(close);
      const lowest = s.lowest.step(close);
      const atr = s.atr.step(b.high, b.low, b.close);
      const sma = s.sma.step(close);
      const rsi = s.rsi.step(close);
      const closeLen = i - cfg.length >= 0 ? bars[i - cfg.length].close : NaN;
      const score = highest - closeLen - (closeLen - lowest);
      const bullTrend = sma + atr;
      const bearTrend = sma - atr;
      const trendUp = gt(close, bullTrend);
      const trendDown = lt(close, bearTrend);
      let longEntry = false;
      let shortEntry = false;
      if (gt(score, 0) && trendUp && gt(rsi, 50) && !v.inLong) {
        longEntry = true;
        v.inLong = true;
        v.inShort = false;
      }
      if (lt(score, 0) && trendDown && lt(rsi, 50) && !v.inShort) {
        shortEntry = true;
        v.inShort = true;
        v.inLong = false;
      }
      if (longEntry) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "labelUp",
          color: color.green,
          text: "Long",
          textColor: color.white,
          size: "auto"
        });
      }
      if (shortEntry) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "Short",
          textColor: color.white,
          size: "auto"
        });
      }
      if (longEntry)
        s.alertCalls.push({ time: b.time, message: "Long Entry Tiggered!", freq: "once_per_bar" });
      if (shortEntry)
        s.alertCalls.push({ time: b.time, message: "Short Entry Tiggered!", freq: "once_per_bar" });
      s.plot0[i] = { time: b.time, value: bullTrend, color: color.gray };
      s.plot1[i] = { time: b.time, value: bearTrend, color: color.gray };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        // fill(bull_trend_plot, bear_trend_plot, color = color.new(color.gray, 90))
        fills: [{ plot1: "plot0", plot2: "plot1", options: { color: fillCol } }],
        markers: s.markers.slice(),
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
var IuSmartFlowSystem = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  IuSmartFlowSystem,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
