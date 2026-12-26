import {
  alertStates
} from "./chunk-JJ5JHFUC.js";

// src/community/follow-line.ts
import { taCore, callsite, color } from "oakscriptjs";
var defaultInputs = {
  bbPeriod: 21,
  bbDeviations: 1,
  useATRFilter: true,
  atrPeriod: 5,
  hideLabels: false
};
var inputConfig = [
  { id: "bbPeriod", type: "int", title: "BB Period", defval: 21, min: 1 },
  { id: "bbDeviations", type: "float", title: "BB Deviations", defval: 1, min: 0.1, step: 0.05 },
  { id: "useATRFilter", type: "bool", title: "ATR Filter", defval: true },
  { id: "atrPeriod", type: "int", title: "ATR Period", defval: 5, min: 1 },
  { id: "hideLabels", type: "bool", title: "Hide Labels", defval: false }
];
var BLUE = "#2196F3";
var RED = "#FF5252";
var plotConfig = [
  { id: "plot0", title: "Trend Line", color: BLUE, lineWidth: 2 }
];
var metadata = {
  title: "Follow Line",
  shortTitle: "FLI",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function atrWhen(called, tr, length) {
  return callsite.whenCalled(called, (x) => taCore.rma(x, length), tr);
}
function calculate(bars, inputs = {}) {
  const { bbPeriod, bbDeviations, useATRFilter, atrPeriod, hideLabels } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const close = bars.map((b) => b.close);
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const sma = Array.from(taCore.sma(close, bbPeriod), (v) => v ?? NaN);
  const sd = Array.from(taCore.stdev(close, bbPeriod), (v) => v ?? NaN);
  const tr = Array.from(taCore.tr(true, high, low, close), (v) => v ?? NaN);
  const sig = close.map((c, i) => gt(c, sma[i] + sd[i] * bbDeviations) ? 1 : lt(c, sma[i] - sd[i] * bbDeviations) ? -1 : 0);
  const atrUp = atrWhen(sig.map((s) => useATRFilter && s === 1), tr, atrPeriod);
  const atrDown = atrWhen(sig.map((s) => useATRFilter && s === -1), tr, atrPeriod);
  const trendLine = new Array(n);
  const iTrend = new Array(n);
  const buy = new Array(n);
  const sell = new Array(n);
  for (let i = 0; i < n; i++) {
    const prevTL = i > 0 ? trendLine[i - 1] : NaN;
    let tl = prevTL;
    if (sig[i] === 1) {
      tl = useATRFilter ? low[i] - atrUp[i] : low[i];
      if (lt(tl, prevTL))
        tl = prevTL;
    } else if (sig[i] === -1) {
      tl = useATRFilter ? high[i] + atrDown[i] : high[i];
      if (gt(tl, prevTL))
        tl = prevTL;
    }
    const prevIt = i > 0 ? iTrend[i - 1] : NaN;
    let it = prevIt;
    if (gt(tl, prevTL))
      it = 1;
    if (lt(tl, prevTL))
      it = -1;
    trendLine[i] = tl;
    iTrend[i] = it;
    buy[i] = prevIt === -1 && it === 1;
    sell[i] = prevIt === 1 && it === -1;
  }
  const plot0 = trendLine.map((v, i) => ({ time: bars[i].time, value: v, color: gt(iTrend[i], 0) ? BLUE : RED }));
  const atrBuy = atrWhen(buy.map((b) => b && !hideLabels), tr, 8);
  const atrSell = atrWhen(sell.map((s) => s && !hideLabels), tr, 8);
  const markers = [];
  for (let i = 0; i < n; i++) {
    if (buy[i] && !hideLabels) {
      const price = trendLine[i] - atrBuy[i];
      if (!isNaN(price)) {
        markers.push({
          id: "shape0",
          time: bars[i].time,
          position: "atPriceBottom",
          price,
          shape: "labelUp",
          color: BLUE,
          text: "\u{1F4A3}",
          textColor: color.white,
          size: "auto"
        });
      }
    }
    if (sell[i] && !hideLabels) {
      const price = trendLine[i] + atrSell[i];
      if (!isNaN(price)) {
        markers.push({
          id: "shape1",
          time: bars[i].time,
          position: "atPriceTop",
          price,
          shape: "labelDown",
          color: RED,
          text: "\u{1F528}",
          textColor: color.white,
          size: "auto"
        });
      }
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { "plot0": plot0 },
    markers,
    // alertcondition(sell == 1, "Sell") / (buy == 1, "Buy") / (buy == 1 or sell == 1, "Buy/Sell")
    alerts: alertStates(alertConditions, bars, [sell, buy, buy.map((b, i) => b || sell[i])])
  };
}
var alertConditions = [
  { id: "alert0", title: "Sell", message: "Sell" },
  { id: "alert1", title: "Buy", message: "Buy" },
  { id: "alert2", title: "Buy/Sell", message: "Buy/Sell" }
];
var FollowLine = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  FollowLine,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
