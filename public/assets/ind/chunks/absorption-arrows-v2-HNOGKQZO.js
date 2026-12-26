import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/absorption-arrows-v2.ts
import { ta, Series, color } from "oakscriptjs";
var defaultInputs = {
  filterDir: false,
  smallPct: 75,
  mediumPct: 90,
  bigPct: 97,
  consensusMode: "Majority (2 of 3)",
  shortLen: 20,
  midLen: 50,
  longLen: 100,
  showSmall: true,
  showMedium: true,
  showBig: true,
  arrowUpColor: String(color.rgb(0, 255, 100)),
  arrowDnColor: String(color.rgb(255, 60, 60)),
  colorBars: true,
  atrLen: 14,
  atrMult: 0.3
};
var inputConfig = [
  { id: "filterDir", type: "bool", title: "Filter by bar direction?", defval: false },
  { id: "smallPct", type: "float", title: "Small Cluster Percentile", defval: 75, min: 50, max: 99, step: 1 },
  { id: "mediumPct", type: "float", title: "Medium Cluster Percentile", defval: 90, min: 50, max: 99, step: 1 },
  { id: "bigPct", type: "float", title: "Big Cluster Percentile", defval: 97, min: 50, max: 99, step: 1 },
  {
    id: "consensusMode",
    type: "string",
    title: "Consensus Mode",
    defval: "Majority (2 of 3)",
    options: ["Any Window", "Majority (2 of 3)", "All Windows (strictest)"]
  },
  { id: "shortLen", type: "int", title: "Short Window", defval: 20, min: 5 },
  { id: "midLen", type: "int", title: "Medium Window", defval: 50, min: 10 },
  { id: "longLen", type: "int", title: "Long Window", defval: 100, min: 20 },
  { id: "showSmall", type: "bool", title: "Show Small Arrows", defval: true },
  { id: "showMedium", type: "bool", title: "Show Medium Arrows", defval: true },
  { id: "showBig", type: "bool", title: "Show Big Arrows", defval: true },
  { id: "arrowUpColor", type: "color", title: "Buy Arrow Color", defval: String(color.rgb(0, 255, 100)) },
  { id: "arrowDnColor", type: "color", title: "Sell Arrow Color", defval: String(color.rgb(255, 60, 60)) },
  { id: "colorBars", type: "bool", title: "Color Bars on Heavy Volume Body", defval: true },
  { id: "atrLen", type: "int", title: "ATR Length", defval: 14, min: 1 },
  { id: "atrMult", type: "float", title: "ATR Multiplier", defval: 0.3, min: 0.1, step: 0.1 }
];
var plotConfig = [];
var metadata = {
  title: "Absorption Arrows v2",
  shortTitle: "Absorption Arrows v2",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const volume = new Series(bars, (b) => b.volume ?? NaN);
  const pct = (len, p) => ta.percentile_linear_interpolation(volume, len, p).toArray();
  const vSmallS = pct(cfg.shortLen, cfg.smallPct);
  const vSmallM = pct(cfg.midLen, cfg.smallPct);
  const vSmallL = pct(cfg.longLen, cfg.smallPct);
  const vMedS = pct(cfg.shortLen, cfg.mediumPct);
  const vMedM = pct(cfg.midLen, cfg.mediumPct);
  const vMedL = pct(cfg.longLen, cfg.mediumPct);
  const vBigS = pct(cfg.shortLen, cfg.bigPct);
  const vBigM = pct(cfg.midLen, cfg.bigPct);
  const vBigL = pct(cfg.longLen, cfg.bigPct);
  const atr = ta.atr(bars, cfg.atrLen).toArray();
  const need = cfg.consensusMode === "Any Window" ? 1 : cfg.consensusMode === "Majority (2 of 3)" ? 2 : 3;
  const consensus = (pS, pM, pL) => (pS ? 1 : 0) + (pM ? 1 : 0) + (pL ? 1 : 0) >= need;
  const upColor = cfg.arrowUpColor;
  const dnColor = cfg.arrowDnColor;
  const bullBarColor = String(color.rgb(0, 255, 0));
  const bearBarColor = String(color.rgb(255, 132, 132));
  const sizes = ["small", "normal", "large"];
  const markers = [];
  const barColors = [];
  const lastConfirmed = lastBarConfirmedOf(chart);
  const buyFlags = [], sellFlags = [], anyFlags = [], bigFlags = [];
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const v = b.volume ?? NaN;
    const topBody = Math.max(b.open, b.close);
    const lowBody = Math.min(b.open, b.close);
    const midPrice = (b.high + b.low) / 2;
    const bullBar = gt(b.close, b.open);
    const bearBar = lt(b.close, b.open);
    const upperWick = ge(midPrice, topBody) && le(midPrice, b.high);
    const lowerWick = le(midPrice, lowBody) && ge(midPrice, b.low);
    const val = (a) => a[i] ?? NaN;
    const isBig = consensus(ge(v, val(vBigS)), ge(v, val(vBigM)), ge(v, val(vBigL)));
    const isMed = !isBig && consensus(ge(v, val(vMedS)), ge(v, val(vMedM)), ge(v, val(vMedL)));
    const isSmall = !isBig && !isMed && consensus(ge(v, val(vSmallS)), ge(v, val(vSmallM)), ge(v, val(vSmallL)));
    const validSell = upperWick && (cfg.filterDir ? bullBar : true);
    const validBuy = lowerWick && (cfg.filterDir ? bearBar : true);
    const sell = [isSmall && validSell && cfg.showSmall, isMed && validSell && cfg.showMedium, isBig && validSell && cfg.showBig];
    const buy = [isSmall && validBuy && cfg.showSmall, isMed && validBuy && cfg.showMedium, isBig && validBuy && cfg.showBig];
    const confirmed = i < n - 1 || lastConfirmed;
    const anyBuy = buy[0] || buy[1] || buy[2];
    const anySell = sell[0] || sell[1] || sell[2];
    buyFlags.push(anyBuy && confirmed);
    sellFlags.push(anySell && confirmed);
    anyFlags.push((anyBuy || anySell) && confirmed);
    bigFlags.push((buy[2] || sell[2]) && confirmed);
    const atrOffset = val(atr) * cfg.atrMult;
    const sellPrice = b.high + atrOffset;
    const buyPrice = b.low - atrOffset;
    for (let k = 0; k < 3; k++) {
      if (sell[k] && Number.isFinite(sellPrice)) {
        markers.push({
          time: b.time,
          position: "atPriceMiddle",
          price: sellPrice,
          shape: "arrowDown",
          color: dnColor,
          size: sizes[k],
          id: `shape${k}`
        });
      }
    }
    for (let k = 0; k < 3; k++) {
      if (buy[k] && Number.isFinite(buyPrice)) {
        markers.push({
          time: b.time,
          position: "atPriceMiddle",
          price: buyPrice,
          shape: "arrowUp",
          color: upColor,
          size: sizes[k],
          id: `shape${k + 3}`
        });
      }
    }
    const insideBody = gt(midPrice, lowBody) && lt(midPrice, topBody);
    const heavyVolBody = isBig || isMed;
    if (cfg.colorBars && insideBody && heavyVolBody && bearBar)
      barColors.push({ time: b.time, color: bearBarColor });
    else if (cfg.colorBars && insideBody && heavyVolBody && bullBar)
      barColors.push({ time: b.time, color: bullBarColor });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    barColors,
    alerts: alertStates(alertConditions, bars, [buyFlags, sellFlags, anyFlags, bigFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Buying Absorption", message: "Absorption Arrows v2: Buying absorption detected" },
  { id: "alert1", title: "Selling Absorption", message: "Absorption Arrows v2: Selling absorption detected" },
  { id: "alert2", title: "Absorption (Any)", message: "Absorption Arrows v2: Absorption event detected" },
  { id: "alert3", title: "Big Absorption Only", message: "Absorption Arrows v2: HIGH CONVICTION absorption event detected" }
];
var AbsorptionArrowsV2 = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  AbsorptionArrowsV2,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
