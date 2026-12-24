import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/alpha-trend.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  coeff: 1,
  period: 14,
  useRSI: false,
  showSignals: true
};
var inputConfig = [
  { id: "coeff", type: "float", title: "Multiplier", defval: 1, min: 0.1, step: 0.1 },
  { id: "period", type: "int", title: "Common Period", defval: 14, min: 1 },
  { id: "showSignals", type: "bool", title: "Show Signals?", defval: true },
  { id: "useRSI", type: "bool", title: "Use RSI instead of MFI", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "AlphaTrend", color: "#0022FC", lineWidth: 3 },
  { id: "plot1", title: "AlphaTrend[2]", color: "#FC0400", lineWidth: 3 }
];
var metadata = {
  title: "AlphaTrend",
  shortTitle: "AT",
  overlay: true
};
function study(inputs) {
  const { coeff, period, useRSI, showSignals } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const tr = taStep.tr();
      const atr = new WindowSma(period);
      let filter;
      if (useRSI) {
        const m = taStep.rsi(period);
        filter = { step: (b) => m.step(b.close), commit: () => m.commit() };
      } else {
        const m = taStep.mfi(period);
        filter = { step: (b) => m.step((b.high + b.low + b.close) / 3, b.volume), commit: () => m.commit() };
      }
      const s = {
        tr,
        atr,
        filter,
        AT: [],
        buy: [],
        sell: [],
        O1: [],
        O2: [],
        priceCross: [],
        candleOver: [],
        candleUnder: [],
        plot0: [],
        plot1: [],
        fillColors: [],
        markers: [],
        flags: Array.from({ length: 10 }, () => []),
        times: Array.from({ length: 10 }, () => []),
        steps: [tr, atr, filter],
        vars: { lastBuy: -1, lastSell: -1 },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [
        s.AT,
        s.buy,
        s.sell,
        s.O1,
        s.O2,
        s.priceCross,
        s.candleOver,
        s.candleUnder,
        s.plot0,
        s.plot1,
        s.fillColors,
        ...s.flags
      ];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const time = b.time;
      const AT = s.AT;
      const atr = s.atr.step(s.tr.step(b.high, b.low, b.close));
      const filter = s.filter.step(b);
      const upT = b.low - atr * coeff;
      const downT = b.high + atr * coeff;
      const prev = i > 0 && !Number.isNaN(AT[i - 1]) ? AT[i - 1] : 0;
      const at = filter >= 50 ? upT < prev ? prev : upT : downT > prev ? prev : downT;
      AT[i] = at;
      const at2 = i >= 2 ? AT[i - 2] : NaN;
      const pAt = i > 0 ? AT[i - 1] : NaN;
      const pAt2 = i >= 3 ? AT[i - 3] : NaN;
      const buy = at > at2 && pAt <= pAt2;
      const sell = at < at2 && pAt >= pAt2;
      s.buy[i] = buy;
      s.sell[i] = sell;
      const K1 = buy ? 0 : v.lastBuy < 0 ? NaN : i - v.lastBuy;
      const K2 = sell ? 0 : v.lastSell < 0 ? NaN : i - v.lastSell;
      const O1 = v.lastBuy < 0 ? NaN : i - v.lastBuy - 1;
      const O2 = v.lastSell < 0 ? NaN : i - v.lastSell - 1;
      s.O1[i] = O1;
      s.O2[i] = O2;
      if (buy)
        v.lastBuy = i;
      if (sell)
        v.lastSell = i;
      const buy1 = i > 0 && s.buy[i - 1];
      const sell1 = i > 0 && s.sell[i - 1];
      const O1p = i > 0 ? s.O1[i - 1] : NaN;
      const O2p = i > 0 ? s.O2[i - 1] : NaN;
      const p = i > 0 ? bars[i - 1] : null;
      const pc = p ? p.close : NaN;
      const pl = p ? p.low : NaN;
      const ph = p ? p.high : NaN;
      const priceCross = b.close > at && pc <= pAt || b.close < at && pc >= pAt;
      const candleOver = b.low > at && pl <= pAt;
      const candleUnder = b.high < at && ph >= pAt;
      s.priceCross[i] = priceCross;
      s.candleOver[i] = candleOver;
      s.candleUnder[i] = candleUnder;
      const f = s.flags;
      f[0][i] = buy && O1 > K2;
      f[1][i] = sell && O2 > K1;
      f[2][i] = buy1 && O1p > K2;
      f[3][i] = sell1 && O2p > K1;
      f[4][i] = priceCross;
      f[5][i] = candleOver;
      f[6][i] = candleUnder;
      f[7][i] = i > 0 && s.priceCross[i - 1];
      f[8][i] = i > 0 && s.candleOver[i - 1];
      f[9][i] = i > 0 && s.candleUnder[i - 1];
      for (let k = 0; k < 10; k++)
        if (f[k][i])
          s.times[k].push(time);
      s.plot0[i] = { time: b.time, value: at };
      s.plot1[i] = { time: b.time, value: at2 };
      s.fillColors[i] = Number.isNaN(at) || Number.isNaN(at2) ? "transparent" : at > at2 ? "rgba(38,166,154,0.25)" : "rgba(239,83,80,0.25)";
      if (showSignals) {
        if (f[0][i] && !Number.isNaN(at2)) {
          s.markers.push({
            id: "shape0",
            time,
            position: "atPriceBottom",
            price: at2 * 0.9999,
            shape: "labelUp",
            color: "#0022FC",
            text: "BUY",
            textColor: "#FFFFFF",
            size: "tiny"
          });
        }
        if (f[1][i] && !Number.isNaN(at2)) {
          s.markers.push({
            id: "shape1",
            time,
            position: "atPriceTop",
            price: at2 * 1.0001,
            shape: "labelDown",
            color: "#880E4F",
            text: "SELL",
            textColor: "#FFFFFF",
            size: "tiny"
          });
        }
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice() },
        fills: [{ plot1: "plot0", plot2: "plot1", options: { color: "#2962FF" }, colors: s.fillColors.slice() }],
        markers: s.markers.slice(),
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
  { id: "alert0", title: "Potential BUY Alarm", message: "BUY SIGNAL!" },
  { id: "alert1", title: "Potential SELL Alarm", message: "SELL SIGNAL!" },
  { id: "alert2", title: "Confirmed BUY Alarm", message: "BUY SIGNAL APPROVED!" },
  { id: "alert3", title: "Confirmed SELL Alarm", message: "SELL SIGNAL APPROVED!" },
  { id: "alert4", title: "Price Cross Alert", message: "Price - AlphaTrend Crossing!" },
  { id: "alert5", title: "Candle CrossOver Alarm", message: "LAST BAR is ABOVE ALPHATREND" },
  { id: "alert6", title: "Candle CrossUnder Alarm", message: "LAST BAR is BELOW ALPHATREND!" },
  { id: "alert7", title: "Price Cross Alert After Bar Close", message: "Price - AlphaTrend Crossing!" },
  { id: "alert8", title: "Candle CrossOver Alarm After Bar Close", message: "LAST BAR is ABOVE ALPHATREND!" },
  { id: "alert9", title: "Candle CrossUnder Alarm After Bar Close", message: "LAST BAR is BELOW ALPHATREND!" }
];
var AlphaTrend = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  AlphaTrend,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
