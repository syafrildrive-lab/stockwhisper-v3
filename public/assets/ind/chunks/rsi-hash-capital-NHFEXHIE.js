import {
  alertStates,
  crossedOver,
  crossedUnder
} from "./chunk-JJ5JHFUC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/rsi-hash-capital.ts
import { ta, Series, getSourceSeries, callsite, color } from "oakscriptjs";
var defaultInputs = {
  length: 13,
  src: "hlc3",
  smoothing: 3,
  showGlowEffect: true,
  glowIntensity: 4,
  showMidline: true,
  overboughtLevel: 70,
  oversoldLevel: 30,
  showBuySignals: true,
  showSellSignals: true,
  buySignalLocation: "Bottom",
  sellSignalLocation: "Top",
  maTypeInput: "None",
  maLengthInput: 14,
  signalLineColor: color.yellow,
  calculateDivergence: false,
  lookbackRight: 5,
  lookbackLeft: 5,
  rangeUpper: 60,
  rangeLower: 5
};
var inputConfig = [
  { id: "length", type: "int", title: "RSI Period", defval: 13, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "hlc3" },
  { id: "smoothing", type: "int", title: "Smoothing", defval: 3, min: 1, max: 10 },
  { id: "showGlowEffect", type: "bool", title: "Glow Effect", defval: true },
  { id: "glowIntensity", type: "float", title: "Glow Intensity", defval: 4, min: 1, max: 10, step: 1 },
  { id: "showMidline", type: "bool", title: "Midline (50)", defval: true },
  { id: "overboughtLevel", type: "int", title: "Overbought Level", defval: 70, min: 51, max: 90 },
  { id: "oversoldLevel", type: "int", title: "Oversold Level", defval: 30, min: 10, max: 49 },
  { id: "showBuySignals", type: "bool", title: "Show Buy Signals", defval: true },
  { id: "showSellSignals", type: "bool", title: "Show Sell Signals", defval: true },
  { id: "buySignalLocation", type: "string", title: "Buy Signal Location", defval: "Bottom", options: ["Bottom", "Zone Line", "RSI Line"] },
  { id: "sellSignalLocation", type: "string", title: "Sell Signal Location", defval: "Top", options: ["Top", "Zone Line", "RSI Line"] },
  { id: "maTypeInput", type: "string", title: "Signal Line Type", defval: "None", options: ["None", "SMA", "EMA", "SMMA (RMA)", "WMA", "VWMA"] },
  { id: "maLengthInput", type: "int", title: "Signal Line Length", defval: 14 },
  { id: "signalLineColor", type: "color", title: "Signal Line Color", defval: color.yellow },
  { id: "calculateDivergence", type: "bool", title: "Calculate Divergence", defval: false },
  { id: "lookbackRight", type: "int", title: "Pivot Lookback Right", defval: 5, min: 1 },
  { id: "lookbackLeft", type: "int", title: "Pivot Lookback Left", defval: 5, min: 1 },
  { id: "rangeUpper", type: "int", title: "Max Pivot Range", defval: 60, min: 1 },
  { id: "rangeLower", type: "int", title: "Min Pivot Range", defval: 5, min: 1 }
];
var LIME = String(color.new("#00FF00", 0));
var RED = String(color.new("#FF0000", 0));
var WHITE = String(color.new("#FFFFFF", 0));
var NONE_COLOR = String(color.new(color.white, 100));
var plotConfig = [
  { id: "plot0", title: "RSI Line", color: WHITE, lineWidth: 2 },
  { id: "plot1", title: "RSI Glow", color: String(color.new("#FFFFFF", 75)), lineWidth: 6 },
  { id: "plot2", title: "RSI Signal Line", color: color.yellow, lineWidth: 1, visible: "enableSignalLine" },
  { id: "plot3", title: "Regular Bullish", color: color.green, lineWidth: 2, display: "pane" },
  { id: "plot4", title: "Regular Bearish", color: color.red, lineWidth: 2, display: "pane" }
];
var metadata = {
  title: "RSI [Hash Capital Research]",
  shortTitle: "RSI [Hash Capital Research]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const rawRsi = ta.rsi(getSourceSeries(bars, cfg.src), cfg.length);
  const rsi = A(ta.ema(ta.ema(rawRsi, cfg.smoothing), 2));
  const rsiS = S(rsi);
  const momentum = rsi.map((v, i) => i > 0 ? v - rsi[i - 1] : NaN);
  const enableSignalLine = cfg.maTypeInput !== "None";
  let smoothingMa = new Array(n).fill(NaN);
  if (enableSignalLine) {
    let maS;
    switch (cfg.maTypeInput) {
      case "EMA":
        maS = ta.ema(rsiS, cfg.maLengthInput);
        break;
      case "SMMA (RMA)":
        maS = ta.rma(rsiS, cfg.maLengthInput);
        break;
      case "WMA":
        maS = ta.wma(rsiS, cfg.maLengthInput);
        break;
      case "VWMA":
        maS = ta.vwma(rsiS, cfg.maLengthInput, S(bars.map((b) => b.volume ?? NaN)));
        break;
      default:
        maS = ta.sma(rsiS, cfg.maLengthInput);
        break;
    }
    smoothingMa = A(maS);
  }
  const adaptiveColor = (r) => lt(r, cfg.oversoldLevel) ? LIME : gt(r, cfg.overboughtLevel) ? RED : WHITE;
  const glowAlpha = Math.max(30, Math.round(60 - 20 * (cfg.glowIntensity / 10)));
  const glowColor = (r) => {
    if (!cfg.showGlowEffect)
      return "transparent";
    if (lt(r, cfg.oversoldLevel))
      return String(color.new("#00FF00", glowAlpha));
    if (gt(r, cfg.overboughtLevel))
      return String(color.new("#FF0000", glowAlpha));
    return String(color.new("#FFFFFF", 75));
  };
  const overSite = callsite.crossover();
  const underSite = callsite.crossunder();
  const momOver = momentum.map((m) => overSite(m, 0));
  const momUnder = momentum.map((m) => underSite(m, 0));
  const extremeOversold = rsi.map((_v, i) => i > 0 && lt(rsi[i - 1], 20) && momOver[i - 1]);
  const extremeOverbought = rsi.map((_v, i) => i > 0 && gt(rsi[i - 1], 80) && momUnder[i - 1]);
  const lbR = cfg.lookbackRight;
  const rsiLbr = (i) => i - lbR >= 0 ? rsi[i - lbR] : NaN;
  const plFound = new Array(n).fill(false);
  const phFound = new Array(n).fill(false);
  const bullCond = new Array(n).fill(false);
  const bearCond = new Array(n).fill(false);
  if (cfg.calculateDivergence) {
    const pl = A(ta.pivotlow(rsiS, cfg.lookbackLeft, lbR));
    const ph = A(ta.pivothigh(rsiS, cfg.lookbackLeft, lbR));
    const plRsi = [];
    const plLow = [];
    const phRsi = [];
    const phHigh = [];
    const second = (a) => a.length >= 2 ? a[a.length - 2] : NaN;
    const plBarssince = callsite.barssince();
    const phBarssince = callsite.barssince();
    for (let i = 0; i < n; i++) {
      const r = rsiLbr(i);
      const lowLbr = i - lbR >= 0 ? bars[i - lbR].low : NaN;
      const highLbr = i - lbR >= 0 ? bars[i - lbR].high : NaN;
      plFound[i] = !isNaN(pl[i]);
      if (plFound[i]) {
        plRsi.push(r);
        plLow.push(lowLbr);
      }
      let rsiHL = false;
      if (gt(r, second(plRsi))) {
        const b = plBarssince(i > 0 && plFound[i - 1]);
        rsiHL = cfg.rangeLower <= b && b <= cfg.rangeUpper;
      }
      bullCond[i] = lt(lowLbr, second(plLow)) && rsiHL && plFound[i];
      phFound[i] = !isNaN(ph[i]);
      if (phFound[i]) {
        phRsi.push(r);
        phHigh.push(highLbr);
      }
      let rsiLH = false;
      if (lt(r, second(phRsi))) {
        const b = phBarssince(i > 0 && phFound[i - 1]);
        rsiLH = cfg.rangeLower <= b && b <= cfg.rangeUpper;
      }
      bearCond[i] = gt(highLbr, second(phHigh)) && rsiLH && phFound[i];
    }
  }
  const t = (i) => bars[i].time;
  const interval = barInterval(bars);
  const plot0 = [];
  const plot1 = [];
  const plot2 = [];
  const plot3 = [];
  const plot4 = [];
  const markers = [];
  let buyPrevRsi = NaN;
  let sellPrevRsi = NaN;
  for (let i = 0; i < n; i++) {
    plot0.push({ time: t(i), value: rsi[i], color: adaptiveColor(rsi[i]) });
    plot1.push({ time: t(i), value: rsi[i], color: glowColor(rsi[i]) });
    plot2.push({ time: t(i), value: smoothingMa[i], color: cfg.signalLineColor });
    if (i >= 1) {
      const at = t(i - 1);
      if (cfg.showBuySignals && extremeOversold[i]) {
        const price = cfg.buySignalLocation === "Bottom" ? 0 : cfg.buySignalLocation === "Zone Line" ? cfg.oversoldLevel : buyPrevRsi;
        buyPrevRsi = rsi[i];
        if (!isNaN(price)) {
          markers.push({ id: "shape0", time: at, position: "atPriceMiddle", price, shape: "circle", color: LIME, size: "tiny" });
        }
      }
      if (cfg.showSellSignals && extremeOverbought[i]) {
        const price = cfg.sellSignalLocation === "Top" ? 100 : cfg.sellSignalLocation === "Zone Line" ? cfg.overboughtLevel : sellPrevRsi;
        sellPrevRsi = rsi[i];
        if (!isNaN(price)) {
          markers.push({ id: "shape1", time: at, position: "atPriceMiddle", price, shape: "circle", color: RED, size: "tiny" });
        }
      }
    }
    if (i >= lbR) {
      const at = barTime(bars, i - lbR, interval);
      const v = rsiLbr(i);
      plot3.push({ time: at, value: plFound[i] ? v : NaN, color: bullCond[i] ? color.green : NONE_COLOR });
      plot4.push({ time: at, value: phFound[i] ? v : NaN, color: bearCond[i] ? color.red : NONE_COLOR });
      if (bullCond[i] && !isNaN(v)) {
        markers.push({
          id: "shape2",
          time: at,
          position: "atPriceBottom",
          price: v,
          shape: "labelUp",
          color: color.green,
          text: " Bull ",
          textColor: color.white
        });
      }
      if (bearCond[i] && !isNaN(v)) {
        markers.push({
          id: "shape3",
          time: at,
          position: "atPriceTop",
          price: v,
          shape: "labelDown",
          color: color.red,
          text: " Bear ",
          textColor: color.white
        });
      }
    }
  }
  const hlines = [
    { value: cfg.overboughtLevel, options: { title: "Overbought", color: String(color.new("#FF0000", 40)), linestyle: "dashed", linewidth: 1 } },
    { value: cfg.oversoldLevel, options: { title: "Oversold", color: String(color.new("#00FF00", 40)), linestyle: "dashed", linewidth: 1 } }
  ];
  if (cfg.showMidline) {
    hlines.push({ value: 50, options: { title: "Midline", color: String(color.new(color.white, 60)), linestyle: "dashed", linewidth: 1 } });
  }
  hlines.push(
    { value: 100, options: { title: "Upper Bound", color: String(color.new(color.white, 90)), linestyle: "solid" } },
    { value: 0, options: { title: "Lower Bound", color: String(color.new(color.white, 90)), linestyle: "solid" } }
  );
  const velocity = momentum.map((m, i) => i > 0 ? m - momentum[i - 1] : NaN);
  const oversoldReversal = rsi.map((r, i) => lt(r, cfg.oversoldLevel) && gt(momentum[i], 0) && gt(velocity[i], 0));
  const overboughtReversal = rsi.map((r, i) => gt(r, cfg.overboughtLevel) && lt(momentum[i], 0) && lt(velocity[i], 0));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: 2 },
    plots: { plot0, plot1, plot2, plot3, plot4 },
    hlines,
    markers,
    visibility: { enableSignalLine },
    alerts: alertStates(alertConditions, bars, [
      extremeOversold,
      extremeOverbought,
      oversoldReversal,
      overboughtReversal,
      crossedOver(rsi, 50),
      crossedUnder(rsi, 50),
      bullCond,
      bearCond
    ])
  };
}
var alertConditions = [
  { id: "alert0", title: "RSI - Strong Buy", message: "Extreme oversold reversal detected" },
  { id: "alert1", title: "RSI - Strong Sell", message: "Extreme overbought reversal detected" },
  { id: "alert2", title: "RSI - Buy Signal", message: "Oversold reversal with momentum" },
  { id: "alert3", title: "RSI - Sell Signal", message: "Overbought reversal with momentum" },
  { id: "alert4", title: "RSI - Bullish Cross", message: "RSI crossed above 50" },
  { id: "alert5", title: "RSI - Bearish Cross", message: "RSI crossed below 50" },
  { id: "alert6", title: "RSI - Bullish Divergence", message: "Found a new Regular Bullish Divergence" },
  { id: "alert7", title: "RSI - Bearish Divergence", message: "Found a new Regular Bearish Divergence" }
];
var RsiHashCapital = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  RsiHashCapital,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
