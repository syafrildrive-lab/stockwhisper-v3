import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/dynamic-trend-channel.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 30,
  atrLength: 14,
  atrMult: 1.5
};
var inputConfig = [
  { id: "length", type: "int", title: "Channel Length", defval: 30, min: 10 },
  { id: "atrLength", type: "int", title: "ATR Length", defval: 14 },
  { id: "atrMult", type: "float", title: "ATR Multiplier", defval: 1.5, step: 0.1 }
];
var UPPER_COLOR = String(color.new(color.green, 40));
var LOWER_COLOR = String(color.new(color.red, 40));
var FILL_COLOR = String(color.new(color.blue, 90));
var plotConfig = [
  { id: "plot0", title: "Trend", color: color.lime, lineWidth: 2 },
  { id: "plot1", title: "Upper Band", color: UPPER_COLOR, lineWidth: 1 },
  { id: "plot2", title: "Lower Band", color: LOWER_COLOR, lineWidth: 1 }
];
var metadata = {
  title: "Dynamic Trend Channel (DTC)",
  shortTitle: "DTC",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ema = taStep.ema(cfg.length);
      const atr = taStep.atr(cfg.atrLength);
      const buy = taStep.crossover();
      const sell = taStep.crossunder();
      const s = {
        ema,
        atr,
        buy,
        sell,
        plots: [[], [], []],
        markers: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [ema, atr, buy, sell],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [...s.plots, ...s.flags];
      s.lists = [s.markers, s.barColors, ...s.times];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const close = b.close;
      const basis = s.ema.step(close);
      const atrValue = s.atr.step(b.high, b.low, b.close);
      const upperBand = basis + atrValue * cfg.atrMult;
      const lowerBand = basis - atrValue * cfg.atrMult;
      const buySignal = s.buy.step(close, upperBand);
      const sellSignal = s.sell.step(close, lowerBand);
      const trendUp = gt(close, basis);
      const trendColor = trendUp ? color.lime : color.red;
      s.plots[0][i] = { time, value: basis, color: trendColor };
      s.plots[1][i] = { time, value: upperBand, color: UPPER_COLOR };
      s.plots[2][i] = { time, value: lowerBand, color: LOWER_COLOR };
      if (buySignal) {
        s.markers.push({
          time,
          position: "belowBar",
          shape: "labelUp",
          color: color.lime,
          text: "BUY",
          textColor: color.black,
          size: "small"
        });
      }
      if (sellSignal) {
        s.markers.push({
          time,
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "SELL",
          textColor: color.white,
          size: "small"
        });
      }
      s.barColors.push({ time, color: trendColor });
      s.flags[0][i] = buySignal;
      s.flags[1][i] = sellSignal;
      if (buySignal)
        s.times[0].push(time);
      if (sellSignal)
        s.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice() },
        fills: [{ plot1: "plot1", plot2: "plot2", options: { color: FILL_COLOR } }],
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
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
  { id: "alert0", title: "Buy Alert", message: "Dynamic Trend Channel Buy" },
  { id: "alert1", title: "Sell Alert", message: "Dynamic Trend Channel Sell" }
];
var DynamicTrendChannel = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  DynamicTrendChannel,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
