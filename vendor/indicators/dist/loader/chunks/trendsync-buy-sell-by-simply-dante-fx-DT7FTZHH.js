import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trendsync-buy-sell-by-simply-dante-fx.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  smaLength: 200,
  atrLength: 14,
  rangeThreshold: 1.2,
  rsiLength: 14,
  rsiThreshold: 50
};
var inputConfig = [
  { id: "smaLength", type: "int", title: "SMA Length", defval: 200 },
  { id: "atrLength", type: "int", title: "ATR Length", defval: 14 },
  { id: "rangeThreshold", type: "float", title: "Range Filter Multiplier", defval: 1.2 },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14 },
  { id: "rsiThreshold", type: "int", title: "RSI Threshold for Buy/Sell", defval: 50 }
];
var plotConfig = [
  { id: "plot0", title: "SMA", color: color.purple, lineWidth: 2 }
];
var metadata = {
  title: "TRENDSYNC BUY AND SELL ",
  shortTitle: "TRENDSYNC BUY AND SELL ",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const sma = new WindowSma(cfg.smaLength);
      const atr = taStep.atr(cfg.atrLength);
      const rsi = taStep.rsi(cfg.rsiLength);
      const prevHigh = new WindowExtreme(false, 3);
      const prevLow = new WindowExtreme(true, 3);
      const s = {
        sma,
        atr,
        rsi,
        prevHigh,
        prevLow,
        plot0: [],
        markers: [],
        unified: [],
        times: [],
        steps: [sma, atr, rsi, prevHigh, prevLow],
        vars: { prevBuy: false, prevSell: false, prevBuyDown: false, prevSellDown: false },
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.unified];
      s.lists = [s.markers, s.times];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const sma = s.sma.step(b.close);
      const atr = s.atr.step(b.high, b.low, b.close);
      const rsi = s.rsi.step(b.close);
      const prevHigh = s.prevHigh.step(i > 0 ? bars[i - 1].high : NaN);
      const prevLow = s.prevLow.step(i > 0 ? bars[i - 1].low : NaN);
      const higherHigh = gt(b.high, prevHigh);
      const higherLow = gt(b.low, prevLow);
      const lowerHigh = gt(prevHigh, b.high);
      const lowerLow = gt(prevLow, b.low);
      const uptrend = gt(b.close, sma);
      const downtrend = gt(sma, b.close);
      const rangeFilter = gt(b.high - b.low, atr * cfg.rangeThreshold);
      const momentumFilterUp = gt(rsi, cfg.rsiThreshold);
      const momentumFilterDown = gt(100 - cfg.rsiThreshold, rsi);
      const buySignal = uptrend && higherLow && rangeFilter && momentumFilterUp;
      const sellSignal = uptrend && higherHigh && rangeFilter && momentumFilterDown;
      const buySignalDown = downtrend && lowerLow && rangeFilter && momentumFilterUp;
      const sellSignalDown = downtrend && lowerHigh && rangeFilter && momentumFilterDown;
      const finalBuy = buySignal && !v.prevBuy || buySignalDown && !v.prevBuyDown;
      const finalSell = sellSignal && !v.prevSell || sellSignalDown && !v.prevSellDown;
      const unified = finalBuy || finalSell;
      s.unified[i] = unified;
      if (unified)
        s.times.push(b.time);
      v.prevBuy = buySignal;
      v.prevSell = sellSignal;
      v.prevBuyDown = buySignalDown;
      v.prevSellDown = sellSignalDown;
      if (finalBuy) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "labelUp", color: color.green, text: "BUY", textColor: color.blue });
      }
      if (finalSell) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "labelDown", color: color.red, text: "SELL", textColor: color.blue });
      }
      s.plot0[i] = { time: b.time, value: sma, color: color.purple };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, [s.times], [n > 0 && s.unified[n - 1]])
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
  { id: "alert0", title: "Unified Buy/Sell Alert", message: "Unified Signal Triggered (Buy/Sell)" }
];
var TrendsyncBuySell = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  TrendsyncBuySell,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
