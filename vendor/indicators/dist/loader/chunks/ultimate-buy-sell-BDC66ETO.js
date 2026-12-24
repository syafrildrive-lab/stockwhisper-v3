import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/ultimate-buy-sell.ts
import { ta, taCore, Series } from "oakscriptjs";
var defaultInputs = {
  rsiLength: 32,
  rsiMaType: "RMA",
  rsiBbMaType: "SMA",
  rsiBbLength: 32,
  rsiMultiplier: 2,
  priceBbLength: 20,
  priceMaType: "SMA",
  priceInnerMult: 2.1,
  priceOuterMult: 2.4,
  watchLookback: 35,
  fastMaType: "WMA",
  fastMaLength: 10,
  slowMaType: "WMA",
  slowMaLength: 20,
  usePriceBandWatchSignals: false,
  showPriceWatchPlot: false,
  useAtrWatchSignals: false,
  showAtrWatchPlot: false,
  showBSBackground: false,
  atrPeriod: 20,
  maPeriod: 20,
  atrMult: 1.5,
  atrMaType: "WMA",
  atrBollingerBands: true
};
var inputConfig = [
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 32, min: 1 },
  { id: "rsiMaType", type: "string", title: "RSI Calculation MA", defval: "RMA", options: ["SMA", "EMA", "WMA", "RMA"] },
  { id: "rsiBbMaType", type: "string", title: "RSI BB MA Type", defval: "SMA", options: ["SMA", "EMA", "WMA", "RMA"] },
  { id: "rsiBbLength", type: "int", title: "RSI BB Length", defval: 32, min: 1 },
  { id: "rsiMultiplier", type: "float", title: "RSI BB StdDev", defval: 2, min: 1, max: 3, step: 0.1 },
  { id: "priceBbLength", type: "int", title: "Price BB Length", defval: 20, min: 2 },
  { id: "priceMaType", type: "string", title: "Price BB MA Type", defval: "SMA", options: ["SMA", "EMA", "WMA", "RMA"] },
  { id: "priceInnerMult", type: "float", title: "Price Inner BB Mult", defval: 2.1, min: 1, max: 4, step: 0.1 },
  { id: "priceOuterMult", type: "float", title: "Price Outer BB Mult", defval: 2.4, min: 2, max: 6, step: 0.1 },
  { id: "watchLookback", type: "int", title: "Watch Signal Lookback", defval: 35, min: 5, step: 5 },
  { id: "usePriceBandWatchSignals", type: "bool", title: "Use Price Watch Signals", defval: false },
  { id: "showPriceWatchPlot", type: "bool", title: "Show?", defval: false },
  { id: "useAtrWatchSignals", type: "bool", title: "Use ATR Watch Signals", defval: false },
  { id: "showAtrWatchPlot", type: "bool", title: "Show?", defval: false },
  { id: "showBSBackground", type: "bool", title: "Bought/Sold Colored Background", defval: false },
  { id: "fastMaType", type: "string", title: "Fast MA Type", defval: "WMA", options: ["SMA", "EMA", "WMA", "RMA"] },
  { id: "fastMaLength", type: "int", title: "Fast MA Length", defval: 10, min: 1 },
  { id: "slowMaType", type: "string", title: "Slow MA Type", defval: "WMA", options: ["SMA", "EMA", "WMA", "RMA"] },
  { id: "slowMaLength", type: "int", title: "Slow MA Length", defval: 20, min: 1 },
  { id: "atrPeriod", type: "int", title: "ATR Period", defval: 20 },
  { id: "maPeriod", type: "int", title: "ATR MA Period", defval: 20 },
  { id: "atrMult", type: "float", title: "ATR Band multiplier", defval: 1.5, min: 1, step: 0.1 },
  { id: "atrMaType", type: "string", title: "ATR Moving Average Type", defval: "WMA", options: ["SMA", "EMA", "WMA", "RMA"] },
  { id: "atrBollingerBands", type: "bool", title: "ATR Bollinger Bands", defval: true }
];
var plotConfig = [
  { id: "priceBasis", title: "Price BB Basis", color: "#FF8C00", lineWidth: 1 },
  { id: "upperInner", title: "Upper Inner BB", color: "transparent", lineWidth: 1 },
  { id: "lowerInner", title: "Lower Inner BB", color: "transparent", lineWidth: 1 },
  { id: "upperOuter", title: "Upper Outer BB", color: "transparent", lineWidth: 1 },
  { id: "lowerOuter", title: "Lower Outer BB", color: "transparent", lineWidth: 1 },
  // ATR-adjusted band lines, hidden by default (the original's line transparency 100 when they are not shown)
  { id: "upperAtr", title: "Upper ATR Band", color: "transparent", lineWidth: 1 },
  { id: "middleAtr", title: "Middle ATR Band", color: "transparent", lineWidth: 1 },
  { id: "lowerAtr", title: "Lower ATR Band", color: "transparent", lineWidth: 1 }
];
var ORANGE = "#FF9800";
var FUCHSIA = "#E040FB";
var GREEN = "#4CAF50";
var YELLOW = "#FFEB3B";
var RED = "#F23645";
var BAND_UP = "rgba(76,175,80,0.3)";
var BAND_DOWN = "rgba(242,54,69,0.3)";
var BUY_WATCH = "rgba(255,152,0,0.8)";
var SELL_WATCH = "rgba(224,64,251,0.8)";
var CIRCLES_BUY = [["rgba(255,152,0,0.5)", "tiny"], ["rgba(255,152,0,0.35)", "small"], ["rgba(255,152,0,0.15)", "normal"]];
var CIRCLES_SELL = [["rgba(224,64,251,0.5)", "tiny"], ["rgba(224,64,251,0.35)", "small"], ["rgba(224,64,251,0.15)", "normal"]];
var metadata = {
  title: "Ultimate Buy & Sell",
  shortTitle: "UltimateBS",
  overlay: true
};
function computeMA(bars, src, len, type) {
  const srcSeries = new Series(bars, (_, i) => src[i]);
  switch (type) {
    case "EMA":
      return ta.ema(srcSeries, len).toArray().map((v) => v ?? NaN);
    case "WMA":
      return ta.wma(srcSeries, len).toArray().map((v) => v ?? NaN);
    case "RMA":
      return ta.rma(srcSeries, len).toArray().map((v) => v ?? NaN);
    default:
      return ta.sma(srcSeries, len).toArray().map((v) => v ?? NaN);
  }
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const closeArr = bars.map((b) => b.close);
  const change = new Array(n).fill(0);
  for (let i = 1; i < n; i++) {
    change[i] = closeArr[i] - closeArr[i - 1];
  }
  const gains = change.map((c) => Math.max(c, 0));
  const losses = change.map((c) => -Math.min(c, 0));
  const avgGain = computeMA(bars, gains, cfg.rsiLength, cfg.rsiMaType);
  const avgLoss = computeMA(bars, losses, cfg.rsiLength, cfg.rsiMaType);
  const rsi = new Array(n).fill(NaN);
  for (let i = 0; i < n; i++) {
    const up = avgGain[i];
    const down = avgLoss[i];
    if (isNaN(up) || isNaN(down))
      continue;
    if (down === 0)
      rsi[i] = 100;
    else if (up === 0)
      rsi[i] = 0;
    else
      rsi[i] = 100 - 100 / (1 + up / down);
  }
  const rsiBasis = computeMA(bars, rsi, cfg.rsiBbLength, cfg.rsiBbMaType);
  const rsiSeries = new Series(bars, (_, i) => rsi[i]);
  const rsiDevArr = ta.stdev(rsiSeries, cfg.rsiBbLength).toArray().map((v) => v ?? 0);
  const rsiUpper = rsiBasis.map((b, i) => b + cfg.rsiMultiplier * rsiDevArr[i]);
  const rsiLower = rsiBasis.map((b, i) => b - cfg.rsiMultiplier * rsiDevArr[i]);
  const closeSeries = new Series(bars, (b) => b.close);
  const priceBasis = computeMA(bars, closeArr, cfg.priceBbLength, cfg.priceMaType);
  const priceDevArr = ta.stdev(closeSeries, cfg.priceBbLength).toArray().map((v) => v ?? 0);
  const atrDevSrc = ta.stdev(closeSeries, cfg.maPeriod).toArray().map((v) => v ?? NaN);
  const upperInner = priceBasis.map((b, i) => b + cfg.priceInnerMult * priceDevArr[i]);
  const lowerInner = priceBasis.map((b, i) => b - cfg.priceInnerMult * priceDevArr[i]);
  const upperOuter = priceBasis.map((b, i) => b + cfg.priceOuterMult * priceDevArr[i]);
  const lowerOuter = priceBasis.map((b, i) => b - cfg.priceOuterMult * priceDevArr[i]);
  const warmup = Math.max(cfg.rsiLength, cfg.rsiBbLength, cfg.priceBbLength) + 5;
  const lastConfirmed = lastBarConfirmedOf(chart);
  const confirmedAt = (i) => i < n - 1 || lastConfirmed;
  const rsiBuyWatch = new Array(n).fill(false);
  const rsiSellWatch = new Array(n).fill(false);
  for (let i = 1; i < n; i++) {
    if (i < warmup || !confirmedAt(i))
      continue;
    const rsiCrossOverLower = rsi[i - 1] <= rsiLower[i - 1] && rsi[i] > rsiLower[i];
    const rsiCrossUnderUpper = rsi[i - 1] >= rsiUpper[i - 1] && rsi[i] < rsiUpper[i];
    const rsiCrossUnder30 = rsi[i - 1] >= 30 && rsi[i] < 30;
    const rsiCrossOver70 = rsi[i - 1] <= 70 && rsi[i] > 70;
    rsiBuyWatch[i] = rsiCrossOverLower || rsiCrossUnder30;
    rsiSellWatch[i] = rsiCrossUnderUpper || rsiCrossOver70;
  }
  const atrMa = computeMA(bars, closeArr, cfg.maPeriod, cfg.atrMaType);
  const atr = taCore.atr(cfg.atrPeriod, bars.map((b) => b.high), bars.map((b) => b.low), closeArr);
  const upperAtrBand = atrMa.map((m, i) => m + atr[i] * cfg.atrMult);
  const lowerAtrBand = atrMa.map((m, i) => m - atr[i] * cfg.atrMult);
  const upperAtrBb = atrMa.map((m, i) => m + atr[i] + cfg.atrMult * atrDevSrc[i]);
  const lowerAtrBb = atrMa.map((m, i) => m - atr[i] - cfg.atrMult * atrDevSrc[i]);
  const upperAtr = cfg.atrBollingerBands ? upperAtrBb : upperAtrBand;
  const lowerAtr = cfg.atrBollingerBands ? lowerAtrBb : lowerAtrBand;
  const crossOver = (b, i) => i > 0 && closeArr[i] > b[i] && closeArr[i - 1] <= b[i - 1];
  const crossUnder = (b, i) => i > 0 && closeArr[i] < b[i] && closeArr[i - 1] >= b[i - 1];
  const priceBuyWatch = new Array(n).fill(false);
  const priceSellWatch = new Array(n).fill(false);
  const atrBuyWatch = new Array(n).fill(false);
  const atrSellWatch = new Array(n).fill(false);
  for (let i = 0; i < n; i++) {
    if (!confirmedAt(i))
      continue;
    if (cfg.usePriceBandWatchSignals && i > 0) {
      priceBuyWatch[i] = bars[i].low < lowerOuter[i - 1];
      priceSellWatch[i] = bars[i].high > upperOuter[i - 1];
    }
    if (cfg.useAtrWatchSignals) {
      atrBuyWatch[i] = cfg.atrBollingerBands ? crossUnder(lowerAtrBb, i) : crossUnder(lowerAtrBand, i);
      atrSellWatch[i] = cfg.atrBollingerBands ? crossOver(upperAtrBb, i) : crossUnder(upperAtrBand, i);
    }
  }
  const buyWatchArr = rsiBuyWatch.map((w, i) => w || priceBuyWatch[i] || atrBuyWatch[i]);
  const sellWatchArr = rsiSellWatch.map((w, i) => w || priceSellWatch[i] || atrSellWatch[i]);
  let clearedAt = -1;
  const watchMet = (watchArr, idx) => {
    const start = Math.max(0, idx - cfg.watchLookback + 1, clearedAt + 1);
    for (let j = start; j <= idx; j++)
      if (watchArr[j])
        return true;
    return false;
  };
  const plotBuy = new Array(n).fill(false);
  const plotSell = new Array(n).fill(false);
  const plotBuyBG = new Array(n).fill(false);
  const plotSellBG = new Array(n).fill(false);
  for (let i = 1; i < n; i++) {
    if (i < warmup)
      continue;
    const rsiCrossOverBasis = rsi[i - 1] <= rsiBasis[i - 1] && rsi[i] > rsiBasis[i];
    const rsiCrossUnderBasis = rsi[i - 1] >= rsiBasis[i - 1] && rsi[i] < rsiBasis[i];
    const rsiCrossOver25 = rsi[i - 1] <= 25 && rsi[i] > 25;
    const rsiCrossUnder75 = rsi[i - 1] >= 75 && rsi[i] < 75;
    const buySignal = rsiCrossOverBasis || rsiCrossOver25;
    const sellSignal = rsiCrossUnderBasis || rsiCrossUnder75;
    const buyWatchMet = watchMet(buyWatchArr, i);
    const sellWatchMet = watchMet(sellWatchArr, i);
    if (buySignal && buyWatchMet)
      plotBuyBG[i] = true;
    else if (sellSignal && sellWatchMet)
      plotSellBG[i] = true;
    if (buySignal && buyWatchMet && confirmedAt(i)) {
      plotBuy[i] = true;
      clearedAt = i;
    } else if (sellSignal && sellWatchMet && confirmedAt(i)) {
      plotSell[i] = true;
      clearedAt = i;
    }
  }
  const markers = [];
  const bgColors = [];
  let bought = false;
  let sold = false;
  for (let i = 0; i < n; i++) {
    const t = bars[i].time;
    if (plotBuy[i])
      markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: ORANGE, text: "Buy", id: "shape0" });
    else if (plotSell[i])
      markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: FUCHSIA, text: "Sell", id: "shape1" });
    if (plotBuy[i]) {
      CIRCLES_BUY.forEach(([c, size], k) => markers.push({
        time: t,
        position: "atPriceMiddle",
        price: bars[i].low,
        shape: "circle",
        color: c,
        size,
        id: `shape${2 + k}`
      }));
    } else if (plotSell[i]) {
      CIRCLES_SELL.forEach(([c, size], k) => markers.push({
        time: t,
        position: "atPriceMiddle",
        price: bars[i].high,
        shape: "circle",
        color: c,
        size,
        id: `shape${5 + k}`
      }));
    }
    if (plotBuyBG[i])
      bgColors.push({ time: t, color: "rgba(255,152,0,0.2)", id: "bgcolor0" });
    if (plotSellBG[i])
      bgColors.push({ time: t, color: "rgba(224,64,251,0.2)", id: "bgcolor1" });
    if (plotBuy[i]) {
      bought = true;
      sold = false;
    } else if (plotSell[i]) {
      sold = true;
      bought = false;
    }
    if (cfg.showBSBackground && bought)
      bgColors.push({ time: t, color: "rgba(76,175,80,0.1)", id: "bgcolor2" });
    if (cfg.showBSBackground && sold)
      bgColors.push({ time: t, color: "rgba(242,54,69,0.1)", id: "bgcolor3" });
    if (rsiBuyWatch[i])
      markers.push({ time: t, position: "belowBar", shape: "square", color: BUY_WATCH, size: "tiny", id: "shape8" });
    if (rsiSellWatch[i])
      markers.push({ time: t, position: "aboveBar", shape: "square", color: SELL_WATCH, size: "tiny", id: "shape9" });
    if (cfg.showPriceWatchPlot && priceBuyWatch[i]) {
      markers.push({ time: t, position: "belowBar", shape: "diamond", color: BUY_WATCH, size: "tiny", id: "shape10" });
    }
    if (cfg.showPriceWatchPlot && priceSellWatch[i]) {
      markers.push({ time: t, position: "aboveBar", shape: "diamond", color: SELL_WATCH, size: "tiny", id: "shape11" });
    }
    if (cfg.showAtrWatchPlot && atrBuyWatch[i]) {
      markers.push({ time: t, position: "belowBar", shape: "circle", color: BUY_WATCH, size: "tiny", id: "shape12" });
    }
    if (cfg.showAtrWatchPlot && atrSellWatch[i]) {
      markers.push({ time: t, position: "aboveBar", shape: "circle", color: SELL_WATCH, size: "tiny", id: "shape13" });
    }
  }
  const fastMA = computeMA(bars, closeArr, cfg.fastMaLength, cfg.fastMaType);
  const slowMA = computeMA(bars, closeArr, cfg.slowMaLength, cfg.slowMaType);
  const candles = bars.map((b, i) => {
    const c = closeArr[i];
    const aboveBoth = c >= fastMA[i] && c >= slowMA[i];
    const betweenBoth = c >= fastMA[i] && c < slowMA[i] || c < fastMA[i] && c >= slowMA[i];
    const maColor = aboveBoth ? GREEN : betweenBoth ? YELLOW : RED;
    const col = plotBuy[i] ? ORANGE : plotSell[i] ? FUCHSIA : maColor;
    return { time: b.time, open: b.open, high: b.high, low: b.low, close: b.close, color: col, wickColor: col, borderColor: col };
  });
  const bullBear = computeMA(bars, closeArr, 50, "SMA");
  const upperFillColors = closeArr.map((c, i) => c >= bullBear[i] ? BAND_UP : BAND_DOWN);
  const lowerFillColors = closeArr.map((c, i) => {
    const prevC = i >= 10 ? closeArr[i - 10] : NaN;
    return (c - prevC) / prevC * 100 > 0 ? BAND_UP : BAND_DOWN;
  });
  const plotPriceBasis = priceBasis.map((v, i) => ({ time: bars[i].time, value: i < warmup ? NaN : v }));
  const plotUpperInner = upperInner.map((v, i) => ({ time: bars[i].time, value: i < warmup ? NaN : v }));
  const plotLowerInner = lowerInner.map((v, i) => ({ time: bars[i].time, value: i < warmup ? NaN : v }));
  const plotUpperOuter = upperOuter.map((v, i) => ({ time: bars[i].time, value: i < warmup ? NaN : v }));
  const plotLowerOuter = lowerOuter.map((v, i) => ({ time: bars[i].time, value: i < warmup ? NaN : v }));
  const line = (a) => a.map((v, i) => ({ time: bars[i].time, value: v ?? NaN }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      priceBasis: plotPriceBasis,
      upperInner: plotUpperInner,
      lowerInner: plotLowerInner,
      upperOuter: plotUpperOuter,
      lowerOuter: plotLowerOuter,
      upperAtr: line(upperAtr),
      middleAtr: line(atrMa),
      lowerAtr: line(lowerAtr)
    },
    fills: [
      { plot1: "upperAtr", plot2: "lowerAtr", options: { title: "ATR-Adjusted Band Fill", color: "transparent" } },
      { plot1: "upperInner", plot2: "upperOuter", options: { title: "Upper Bollinger Bands MA Based Fill", color: BAND_UP }, colors: upperFillColors },
      { plot1: "lowerInner", plot2: "lowerOuter", options: { title: "Lower Bollinger Bands ROC Based Fill", color: BAND_UP }, colors: lowerFillColors }
    ],
    markers,
    bgColors,
    plotCandles: { candle0: candles },
    // alertcondition(enableAdvancedAlerts ? plotBuyBG : plotBuy, 'Buy signal') and the sell mirror; "Advance alerts
    // one candle" is on by default: the bars of the warning background
    alerts: alertStates(alertConditions, bars, [plotBuyBG, plotSellBG])
  };
}
var alertConditions = [
  { id: "alert0", title: "Buy signal", message: "Buy signal detected" },
  { id: "alert1", title: "Sell signal", message: "Sell signal detected" }
];
var UltimateBuySell = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  UltimateBuySell,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
