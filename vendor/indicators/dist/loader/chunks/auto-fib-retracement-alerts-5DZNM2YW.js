import {
  alertStates
} from "./chunk-JJ5JHFUC.js";

// src/community/auto-fib-retracement-alerts.ts
import { callsite, str } from "oakscriptjs";
var defaultInputs = {
  devThreshold: 5,
  depth: 10,
  extendLeft: false,
  extendRight: true,
  retracement: 0.618,
  reverse: false,
  prices: true,
  levels: true,
  levelsFormat: "Values",
  sl1: true,
  sl2: true,
  sl3: true,
  sl4: true,
  sl5: true,
  sl6: true,
  sl7: true,
  sl8: true,
  sl9: true,
  sl10: true,
  sl11: false,
  sl12: false,
  sl13: false
};
var inputConfig = [
  { id: "devThreshold", type: "float", title: "Deviation", defval: 5, min: 0 },
  { id: "depth", type: "int", title: "Depth", defval: 10, min: 1 },
  { id: "extendLeft", type: "bool", title: "Extend Lines Left", defval: false },
  { id: "extendRight", type: "bool", title: "Extend Lines Right", defval: true },
  { id: "retracement", type: "float", title: "retracement", defval: 0.618 },
  { id: "reverse", type: "bool", title: "Reverse", defval: false },
  { id: "prices", type: "bool", title: "Prices", defval: true },
  { id: "levels", type: "bool", title: "Levels", defval: true },
  { id: "levelsFormat", type: "string", title: "Levels Format", defval: "Values", options: ["Values", "Percent"] },
  { id: "sl1", type: "bool", title: "0", defval: true },
  { id: "sl2", type: "bool", title: "0.236", defval: true },
  { id: "sl3", type: "bool", title: "0.382", defval: true },
  { id: "sl4", type: "bool", title: "0.5", defval: true },
  { id: "sl5", type: "bool", title: "0.618", defval: true },
  { id: "sl6", type: "bool", title: "0.786", defval: true },
  { id: "sl7", type: "bool", title: "1", defval: true },
  { id: "sl8", type: "bool", title: "1.272", defval: true },
  { id: "sl9", type: "bool", title: "1.414", defval: true },
  { id: "sl10", type: "bool", title: "1.618", defval: true },
  { id: "sl11", type: "bool", title: "2.618", defval: false },
  { id: "sl12", type: "bool", title: "3.618", defval: false },
  { id: "sl13", type: "bool", title: "4.236", defval: false }
];
var RED = "#FF5252";
var LIME = "#00E676";
var PURPLE = "#9C27B0";
var plotConfig = [
  { id: "plot0", title: "Start", color: RED, lineWidth: 3 },
  { id: "plot1", title: "End", color: LIME, lineWidth: 3 },
  { id: "plot2", title: "Target", color: PURPLE, lineWidth: 3 }
];
var metadata = {
  title: "Auto Fib Retracement Alerts",
  shortTitle: "Auto Fib Retracement Alerts",
  overlay: true
};
var LEVELS = [
  [0, "#808080"],
  [0.236, "#a61c00"],
  [0.382, "#95cc28"],
  [0.5, "#28cc28"],
  [0.618, "#28cc95"],
  [0.786, "#2895cc"],
  [1, "#808080"],
  [1.272, "#82CA89"],
  [1.414, "#F32C42"],
  [1.618, "#2796ED"],
  [2.618, "#a61c00"],
  [3.618, "#9B03AE"],
  [4.236, "#E80065"]
];
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const half = cfg.depth / 2;
  const length = Math.trunc(half);
  const l2 = half * 2;
  const shown = [
    cfg.sl1,
    cfg.sl2,
    cfg.sl3,
    cfg.sl4,
    cfg.sl5,
    cfg.sl6,
    cfg.sl7,
    cfg.sl8,
    cfg.sl9,
    cfg.sl10,
    cfg.sl11,
    cfg.sl12,
    cfg.sl13
  ];
  const pivot = (i, isHigh) => {
    const at = (k) => i - k >= 0 ? isHigh ? bars[i - k].high : bars[i - k].low : NaN;
    const raw = at(length);
    const c = isNaN(raw) ? 0 : raw;
    for (let k = 0; k <= l2; k++) {
      if (isHigh ? gt(at(k), c) : lt(at(k), c))
        return [NaN, NaN];
    }
    return [i - length >= 0 ? i - length : NaN, c];
  };
  let lineLast = null;
  let iLast = 0;
  let pLast = 0;
  let isHighLast = false;
  const pivotFound = (dev, isHigh, index, price) => {
    if (isHighLast === isHigh && lineLast !== null) {
      if (isHighLast ? gt(price, pLast) : lt(price, pLast)) {
        lineLast.x2 = index;
        lineLast.y2 = price;
        return lineLast;
      }
      return null;
    }
    if (gt(Math.abs(dev), cfg.devThreshold))
      return { x1: iLast, y1: pLast, x2: index, y2: price };
    return null;
  };
  const sinceBuy = callsite.barssince();
  const sinceSell = callsite.barssince();
  const sinceP2a = callsite.barssince();
  const sinceP2b = callsite.barssince();
  let prevSinceBuy = NaN;
  let prevSinceSell = NaN;
  let prevP1 = NaN;
  let prevP2 = NaN;
  let prevLevel = NaN;
  let p1 = NaN;
  let diff = NaN;
  const plot0 = [];
  const plot1 = [];
  const plot2 = [];
  const markers = [];
  const buyFlags = [], sellFlags = [];
  for (let i = 0; i < n; i++) {
    const { high, low, time } = bars[i];
    const [iH, pH] = pivot(i, true);
    const [iL, pL] = pivot(i, false);
    const isHigh = !isNaN(iH);
    const index = isHigh ? iH : iL;
    const price = isHigh ? pH : pL;
    if (!isNaN(index)) {
      const dev = 100 * (price - pLast) / price;
      const id = pivotFound(dev, isHigh, index, price);
      if (id !== null) {
        lineLast = id;
        isHighLast = isHigh;
        iLast = index;
        pLast = price;
      }
    }
    const y1 = lineLast === null ? NaN : lineLast.y1;
    p1 = cfg.reverse ? pLast : y1;
    const p2 = cfg.reverse ? y1 : pLast;
    diff = (gt(p1, p2) ? -1 : 1) * Math.abs(p1 - p2);
    const level = p1 + diff * cfg.retracement;
    plot0.push({ time, value: p1, color: eq(p1, prevP1) ? RED : "transparent" });
    plot1.push({ time, value: p2, color: eq(p2, prevP2) ? LIME : "transparent" });
    plot2.push({ time, value: level, color: eq(level, prevLevel) ? PURPLE : "transparent" });
    const p2Changed = !isNaN(p2) && !isNaN(prevP2) && !eq(p2, prevP2);
    const buy = lt(p1, p2) && le(low, level) && gt(high, level);
    const nowBuy = sinceBuy(buy);
    const sinceChangeA = sinceP2a(p2Changed);
    const buyAlert = buy && gt(prevSinceBuy, sinceChangeA);
    const sell = gt(p1, p2) && ge(high, level) && lt(low, level);
    const nowSell = sinceSell(sell);
    const sinceChangeB = sinceP2b(p2Changed);
    const sellAlert = sell && gt(prevSinceSell, sinceChangeB);
    prevSinceBuy = nowBuy;
    prevSinceSell = nowSell;
    buyFlags.push(buyAlert);
    sellFlags.push(sellAlert);
    if (buyAlert) {
      markers.push({ time, position: "belowBar", shape: "labelUp", color: LIME, text: "Buy Retrace", textColor: "#363A45" });
    }
    if (sellAlert) {
      markers.push({ time, position: "aboveBar", shape: "labelDown", color: RED, text: "Sell Retrace", textColor: "#FFFFFF" });
    }
    prevP1 = p1;
    prevP2 = p2;
    prevLevel = level;
  }
  const lines = [];
  const labels = [];
  if (lineLast !== null && n > 0) {
    const leg = lineLast;
    const extend = cfg.extendLeft && cfg.extendRight ? "both" : cfg.extendLeft ? "left" : cfg.extendRight ? "right" : "none";
    const t1 = bars[leg.x1].time;
    const t2 = bars[leg.x2].time;
    LEVELS.forEach(([ratio, css], k) => {
      if (!shown[k])
        return;
      const y = p1 + diff * ratio;
      if (isNaN(y))
        return;
      const l = cfg.levelsFormat === "Values" ? str.tostring(ratio) : `${str.tostring(ratio * 100)}%`;
      const text = (cfg.levels ? l : "") + (cfg.prices ? `(${str.tostring(y, "#.##")})` : "");
      lines.push({ time1: t1, price1: y, time2: t2, price2: y, color: css, extend });
      labels.push({ time: t1, price: y, text, color: "#2196F3", textColor: css, style: "none" });
    });
    lines.push({ time1: t1, price1: leg.y1, time2: t2, price2: leg.y2, color: "#787B86", style: "dashed" });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1, plot2 },
    markers,
    lines,
    labels,
    // alertcondition(buy_alert, "Buy Retrace") / alertcondition(sell_alert, "Sell Retrace")
    alerts: alertStates(alertConditions, bars, [buyFlags, sellFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Buy Retrace", message: "Alert Fired!" },
  { id: "alert1", title: "Sell Retrace", message: "Alert Fired!" }
];
var AutoFibRetracementAlerts = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  AutoFibRetracementAlerts,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
