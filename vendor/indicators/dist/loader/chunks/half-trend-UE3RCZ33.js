import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/half-trend.ts
import { taCore, taStep } from "oakscriptjs";
var defaultInputs = {
  amplitude: 2,
  channelDeviation: 2,
  showArrows: true,
  showLabels: true
};
var inputConfig = [
  { id: "amplitude", type: "int", title: "Amplitude", defval: 2, min: 1 },
  { id: "channelDeviation", type: "int", title: "Channel Deviation", defval: 2, min: 0 },
  { id: "showArrows", type: "bool", title: "Show Arrows", defval: true },
  { id: "showLabels", type: "bool", title: "Show Labels", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "HalfTrend", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "ATR High", color: "#EF5350", lineWidth: 1, style: "circles" },
  { id: "plot2", title: "ATR Low", color: "#2962FF", lineWidth: 1, style: "circles" }
];
var metadata = {
  title: "HalfTrend",
  shortTitle: "HT",
  overlay: true
};
var ExtremeBarsStep = class {
  constructor(length, lowest) {
    this.lowest = lowest;
    (lowest ? taCore.lowestbars : taCore.highestbars)([], length);
    this.len = Math.trunc(length);
  }
  values = [];
  bars = [];
  pendingValue = NaN;
  pendingBar = -1;
  len;
  step(bar, value) {
    const kept = Number.isFinite(value);
    this.pendingValue = kept ? value : NaN;
    this.pendingBar = kept ? bar : -1;
    const n = this.values.length;
    if (bar < this.len - 1 || n === 0 && !kept)
      return NaN;
    let bestValue = kept ? value : this.values[n - 1];
    let bestBar = kept ? bar : this.bars[n - 1];
    const from = kept ? n - 1 : n - 2;
    for (let j = from, c = 0; j >= 0 && c < this.len - 1; j--, c++) {
      const v = this.values[j];
      if (this.lowest ? v < bestValue : v > bestValue) {
        bestValue = v;
        bestBar = this.bars[j];
      }
    }
    return -(bar - bestBar);
  }
  commit() {
    if (this.pendingBar >= 0) {
      this.values.push(this.pendingValue);
      this.bars.push(this.pendingBar);
      if (this.values.length > this.len * 2 + 1024) {
        this.values = this.values.slice(-this.len);
        this.bars = this.bars.slice(-this.len);
      }
    }
    this.pendingBar = -1;
  }
};
function study(inputs) {
  const { amplitude, channelDeviation, showArrows, showLabels } = { ...defaultInputs, ...inputs };
  const warmup = 100;
  return {
    init() {
      const atr = taStep.atr(100);
      const highest = new ExtremeBarsStep(amplitude, false);
      const lowest = new ExtremeBarsStep(amplitude, true);
      const highma = new WindowSma(amplitude);
      const lowma = new WindowSma(amplitude);
      const s = {
        atr,
        highest,
        lowest,
        highma,
        lowma,
        trendArr: [],
        plots: [[], [], []],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [atr, highest, lowest, highma, lowma],
        vars: { trend: 0, nextTrend: 0, maxLowPrice: NaN, minHighPrice: NaN, up: 0, down: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.trendArr, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      if (i === 0) {
        v.maxLowPrice = b.low;
        v.minHighPrice = b.high;
      }
      const atr = s.atr.step(b.high, b.low, b.close);
      const highest = s.highest.step(i, b.high);
      const lowest = s.lowest.step(i, b.low);
      const highmaV = s.highma.step(b.high);
      const lowmaV = s.lowma.step(b.low);
      const atr2 = (atr ?? 0) / 2;
      const dev = channelDeviation * atr2;
      const hbars = Math.abs(highest ?? 0);
      const lbars = Math.abs(lowest ?? 0);
      const highPrice = bars[Math.max(0, i - hbars)]?.high ?? b.high;
      const lowPrice = bars[Math.max(0, i - lbars)]?.low ?? b.low;
      const highma = highmaV ?? b.high;
      const lowma = lowmaV ?? b.low;
      const prevLow = i > 0 ? bars[i - 1].low : b.low;
      const prevHigh = i > 0 ? bars[i - 1].high : b.high;
      if (v.nextTrend === 1) {
        v.maxLowPrice = Math.max(lowPrice, v.maxLowPrice);
        if (highma < v.maxLowPrice && b.close < prevLow) {
          v.trend = 1;
          v.nextTrend = 0;
          v.minHighPrice = highPrice;
        }
      } else {
        v.minHighPrice = Math.min(highPrice, v.minHighPrice);
        if (lowma > v.minHighPrice && b.close > prevHigh) {
          v.trend = 0;
          v.nextTrend = 1;
          v.maxLowPrice = lowPrice;
        }
      }
      const trend = v.trend;
      s.trendArr[i] = trend;
      let ht;
      if (trend === 0) {
        v.up = i === 0 ? v.maxLowPrice : Math.max(v.maxLowPrice, v.up);
        ht = v.up;
      } else {
        v.down = i === 0 ? v.minHighPrice : Math.min(v.minHighPrice, v.down);
        ht = v.down;
      }
      const time = b.time;
      s.plots[0][i] = i < warmup ? { time, value: NaN } : { time, value: ht, color: trend === 0 ? "#2962FF" : "#EF5350" };
      s.plots[1][i] = { time, value: i < warmup ? NaN : ht + dev };
      s.plots[2][i] = { time, value: i < warmup ? NaN : ht - dev };
      const prevTrend = i > 0 ? s.trendArr[i - 1] : NaN;
      if (i >= warmup && i > 0 && trend !== prevTrend) {
        if (trend === 0) {
          if (showArrows)
            s.markers.push({ time, position: "belowBar", shape: "triangleUp", color: "#2962FF", text: "" });
          if (showLabels)
            s.markers.push({ time, position: "belowBar", shape: "labelUp", color: "#2962FF", text: "Buy" });
        } else {
          if (showArrows)
            s.markers.push({ time, position: "aboveBar", shape: "triangleDown", color: "#FF6D00", text: "" });
          if (showLabels)
            s.markers.push({ time, position: "aboveBar", shape: "labelDown", color: "#FF6D00", text: "Sell" });
        }
      }
      const hasAtr = atr != null && !isNaN(atr);
      const buy = i > 0 && hasAtr && trend === 0 && prevTrend === 1;
      const sell = i > 0 && hasAtr && trend === 1 && prevTrend === 0;
      s.flags[0][i] = buy;
      s.flags[1][i] = sell;
      if (buy)
        s.times[0].push(time);
      if (sell)
        s.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plots[0].slice(), "plot1": s.plots[1].slice(), "plot2": s.plots[2].slice() },
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { color: "rgba(239,83,80,0.15)" } },
          { plot1: "plot0", plot2: "plot2", options: { color: "rgba(41,98,255,0.15)" } }
        ],
        markers: s.markers.slice(),
        // alertcondition(buySignal, 'HalfTrend Buy') / alertcondition(sellSignal, 'HalfTrend Sell')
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
  { id: "alert0", title: "HalfTrend Buy", message: "HalfTrend Buy, {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "HalfTrend Sell", message: "HalfTrend Sell, {{exchange}}:{{ticker}}" }
];
var HalfTrend = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  HalfTrend,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
