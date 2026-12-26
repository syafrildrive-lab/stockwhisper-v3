import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/williams-bbdiv-signal.ts
import {
  taCore,
  getSourceSeries,
  color,
  callsite
} from "oakscriptjs";
var defaultInputs = {
  maModeInput: true,
  maTypeInput: "SMA",
  maLengthInput: 14,
  bbModeInput: true,
  bbTypeInput: "SMA",
  bbLengthInput: 14,
  bbMultInput: 2,
  divergenceModeInput: true,
  wrFilterEnabled: true,
  src: "close",
  length: 14,
  wrOverboughtLowerLevel: -35,
  wrOverboughtUpperLevel: -10,
  wrOversoldLowerLevel: -95,
  wrOversoldUpperLevel: -75,
  rsiFilterEnabled: false,
  rsiSourceInput: "close",
  rsiLengthInput: 14,
  rsiSellLevelLower: 60,
  rsiSellLevelUpper: 100,
  rsiBuyLevelLower: 1,
  rsiBuyLevelUpper: 40,
  minBarsBetweenSignals: 7,
  waitForOppositeSignal: false,
  andMode: false
};
var GROUP1 = "\u{1F527} Signal Settings \u{1F527}";
var GROUP3 = "\u{1F6E0} Filters \u{1F6E0}";
var MA_TYPES = ["SMA", "EMA", "WMA", "HMA", "KAMA", "VWMA", "ALMA", "TEMA", "ZLEMA", "LSMA"];
var BB_TYPES = ["SMA", "EMA", "WMA", "HMA", "VWMA", "ALMA", "TEMA", "ZLEMA", "LSMA"];
var inputConfig = [
  { id: "maModeInput", type: "bool", title: "Moving Average Signal \u2B95", defval: true, group: GROUP1, inline: "MA" },
  { id: "maTypeInput", type: "string", title: "Type", defval: "SMA", options: MA_TYPES, group: GROUP1, inline: "MA" },
  { id: "maLengthInput", type: "int", title: "Length", defval: 14, group: GROUP1, inline: "MA" },
  { id: "bbModeInput", type: "bool", title: "Bollinger Bands Signal \u2B95", defval: true, group: GROUP1, inline: "signal" },
  { id: "bbTypeInput", type: "string", title: "Type", defval: "SMA", options: BB_TYPES, group: GROUP1, inline: "signal" },
  { id: "bbLengthInput", type: "int", title: "Length", defval: 14, group: GROUP1, inline: "signal" },
  { id: "bbMultInput", type: "float", title: "StdDev", defval: 2, min: 1e-3, max: 50, step: 0.1, group: GROUP1, inline: "signal" },
  { id: "divergenceModeInput", type: "bool", title: "Divergence Signal", defval: true, group: GROUP1, inline: "Div" },
  { id: "wrFilterEnabled", type: "bool", title: "Wil Filter \u2B95", defval: true, group: GROUP3, inline: "WR" },
  { id: "src", type: "source", title: "Source", defval: "close", group: GROUP3, inline: "WR" },
  { id: "length", type: "int", title: "Length", defval: 14, group: GROUP3, inline: "WR" },
  {
    id: "wrOverboughtLowerLevel",
    type: "int",
    title: "\u{1FAAB} Sell \u2B95 Above\u2B06",
    defval: -35,
    min: -100,
    max: 0,
    group: GROUP3,
    tooltip: "For Sell signals",
    inline: "overbought"
  },
  {
    id: "wrOverboughtUpperLevel",
    type: "int",
    title: "Below\u2B07",
    defval: -10,
    min: -100,
    max: 0,
    group: GROUP3,
    tooltip: "For Sell signals",
    inline: "overbought"
  },
  {
    id: "wrOversoldLowerLevel",
    type: "int",
    title: "\u{1F50B} Buy \u2B95 Above\u2B06",
    defval: -95,
    min: -100,
    max: 0,
    group: GROUP3,
    tooltip: "For Buy signals",
    inline: "oversold"
  },
  {
    id: "wrOversoldUpperLevel",
    type: "int",
    title: "Below\u2B07",
    defval: -75,
    min: -100,
    max: 0,
    group: GROUP3,
    tooltip: "For Buy signals",
    inline: "oversold"
  },
  { id: "rsiFilterEnabled", type: "bool", title: "RSI Filter \u2B95", defval: false, group: GROUP3, inline: "RSI" },
  { id: "rsiSourceInput", type: "source", title: "Source", defval: "close", group: GROUP3, inline: "RSI" },
  { id: "rsiLengthInput", type: "int", title: "Length", defval: 14, min: 1, group: GROUP3, inline: "RSI" },
  {
    id: "rsiSellLevelLower",
    type: "int",
    title: "\u{1FAAB} Sell \u2B95 Above\u2B06",
    defval: 60,
    min: 0,
    max: 100,
    group: GROUP3,
    tooltip: "For Sell signals",
    inline: "rsioverbought"
  },
  {
    id: "rsiSellLevelUpper",
    type: "int",
    title: "Below\u2B07",
    defval: 100,
    min: 0,
    max: 100,
    group: GROUP3,
    tooltip: "For Sell signals",
    inline: "rsioverbought"
  },
  {
    id: "rsiBuyLevelLower",
    type: "int",
    title: "\u{1F50B} Buy \u2B95 Above\u2B06",
    defval: 1,
    min: 0,
    max: 100,
    group: GROUP3,
    tooltip: "For Buy signals",
    inline: "rsioversold"
  },
  {
    id: "rsiBuyLevelUpper",
    type: "int",
    title: "Below\u2B07",
    defval: 40,
    min: 0,
    max: 100,
    group: GROUP3,
    tooltip: "For Buy signals",
    inline: "rsioversold"
  },
  { id: "minBarsBetweenSignals", type: "int", title: "Reentry pause", defval: 7, min: 0, group: GROUP3, inline: "wait" },
  { id: "waitForOppositeSignal", type: "bool", title: "Wait Opposite", defval: false, group: GROUP3, inline: "wait" },
  { id: "andMode", type: "bool", title: "AND Mode", defval: false, group: GROUP3, inline: "wait" }
];
var GREEN = String(color.new(color.green, 0));
var RED = String(color.new(color.red, 0));
var NONE_COLOR = String(color.new(color.white, 100));
var BB_FILL = String(color.new(color.green, 90));
var HLINE_COLOR = "#787B86";
var ZONE_FILL = String(color.rgb(126, 87, 194, 90));
var PINE_TEXT = "#2962FF";
var plotConfig = [
  { id: "plot0", title: "%R", color: "#7E57C2", lineWidth: 1 },
  { id: "plot1", title: "Williams %R-based MA", color: color.yellow, lineWidth: 1 },
  { id: "plot2", title: "Upper Bollinger Band", color: color.green, lineWidth: 1 },
  { id: "plot3", title: "Lower Bollinger Band", color: color.green, lineWidth: 1 },
  { id: "plot4", title: "Regular Bullish", color: color.green, lineWidth: 2, display: "pane" },
  { id: "plot5", title: "Regular Bearish", color: color.red, lineWidth: 2, display: "pane" },
  { id: "plot6", title: "\u{1F50C}Connector\u{1F50C}", color: NONE_COLOR, lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_upper", price: -35, title: "Upper Band", color: HLINE_COLOR, linestyle: "dashed" },
  { id: "hline_mid", price: -50, title: "Middle Level", color: HLINE_COLOR, linestyle: "dotted" },
  { id: "hline_lower", price: -75, title: "Lower Band", color: HLINE_COLOR, linestyle: "dashed" }
];
var fillConfig = [
  { id: "fill_zone", plot1: "hline_upper", plot2: "hline_lower", color: ZONE_FILL, title: "Background" }
];
var metadata = {
  title: "Williams Signal [trade_lexx]",
  shortTitle: "Williams Signal [trade_lexx]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var fin = (v) => Number.isFinite(v) ? v : NaN;
function branchSite(values, fn) {
  const got = [];
  let out = [];
  let fromBar = -1;
  let fromCall = 0;
  return (i) => {
    got.push(values[i]);
    const k = got.length - 1;
    if (fromBar < 0 || fromBar + (k - fromCall) !== i) {
      out = fn(got.concat(values.slice(i + 1)));
      fromBar = i;
      fromCall = k;
    }
    return out[k] ?? NaN;
  };
}
function kamaMa(source, length, bars) {
  const n = source.length;
  const out = new Array(n);
  const tr = bars.map((b, i) => i === 0 ? b.high - b.low : Math.max(b.high - b.low, Math.abs(b.high - bars[i - 1].close), Math.abs(b.low - bars[i - 1].close)));
  const smaSite = branchSite(source, (a) => taCore.sma(a, length));
  const stdevSite = branchSite(source, (a) => taCore.stdev(a, length));
  const atrSite = branchSite(tr, (a) => taCore.rma(a, length));
  let k = NaN;
  for (let i = 0; i < n; i++) {
    if (isNaN(k)) {
      k = smaSite(i);
    } else {
      const volatility = stdevSite(i);
      const efficiencyRatio = volatility / atrSite(i);
      let sc = Math.pow(efficiencyRatio, 2);
      sc = isNaN(sc) ? NaN : Math.max(0.666, Math.min(0.0645, sc));
      k = sc * source[i] + (1 - sc) * out[i - 1];
    }
    out[i] = k;
  }
  return out;
}
function lsmaMa(source, length) {
  const n = source.length;
  const out = new Array(n);
  const smaSite = branchSite(source, (a) => taCore.sma(a, length));
  let l = NaN;
  for (let i = 0; i < n; i++) {
    l = isNaN(l) ? smaSite(i) : (source[i] + out[i - 1] * (length - 1)) / length;
    out[i] = l;
  }
  return out;
}
function ma(source, length, type, bars) {
  const arr = (a) => Array.from(a, (v) => v ?? NaN);
  switch (type) {
    case "SMA":
      return arr(taCore.sma(source, length));
    case "EMA":
      return arr(taCore.ema(source, length));
    case "WMA":
      return arr(taCore.wma(source, length));
    case "VWMA":
      return arr(taCore.vwma(source, length, bars.map((b) => b.volume ?? NaN)));
    case "KAMA":
      return kamaMa(source, length, bars);
    case "HMA":
      if (Math.floor(length / 2) < 1) {
        throw new Error("Invalid value of the 'length' argument (0.0) in the 'wma' function. It must be > 0.");
      }
      return arr(taCore.hma(source, length));
    case "ZLEMA": {
      const lag = Math.trunc((length - 1) / 2);
      const e = arr(taCore.ema(source, length));
      return e.map((_v, i) => i - lag >= 0 ? e[i - lag] : NaN);
    }
    case "TEMA": {
      const e1 = arr(taCore.ema(source, length));
      const e2 = arr(taCore.ema(e1, length));
      const e3 = arr(taCore.ema(e2, length));
      return e1.map((v, i) => 3 * v - 3 * e2[i] + e3[i]);
    }
    case "ALMA":
      return arr(taCore.alma(source, length, 0.85, 6));
    case "LSMA":
      return lsmaMa(source, length);
    default:
      return new Array(source.length).fill(NaN);
  }
}
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const arr = (a) => Array.from(a, (v) => v ?? NaN);
  const src = getSourceSeries(bars, cfg.src).toArray().map((v) => v ?? NaN);
  const hh = arr(taCore.highest(bars.map((b) => b.high), cfg.length));
  const ll = arr(taCore.lowest(bars.map((b) => b.low), cfg.length));
  const percentR = src.map((s, i) => 100 * (s - hh[i]) / (hh[i] - ll[i]));
  const rsiSrc = getSourceSeries(bars, cfg.rsiSourceInput).toArray().map((v) => v ?? NaN);
  const rsi = arr(taCore.rsi(rsiSrc, cfg.rsiLengthInput));
  const nanArr = () => new Array(n).fill(NaN);
  const smoothingMA = cfg.maModeInput ? ma(percentR, cfg.maLengthInput, cfg.maTypeInput, bars) : nanArr();
  const smoothingBB = cfg.bbModeInput ? ma(percentR, cfg.bbLengthInput, cfg.bbTypeInput, bars) : nanArr();
  const smoothingStDev = cfg.bbModeInput ? arr(taCore.stdev(percentR, cfg.bbLengthInput)).map((v) => v * cfg.bbMultInput) : nanArr();
  const bbUpper = smoothingBB.map((v, i) => v + smoothingStDev[i]);
  const bbLower = smoothingBB.map((v, i) => v - smoothingStDev[i]);
  const lookbackRight = 1;
  const lookbackLeft = 5;
  const rangeUpper = 60;
  const rangeLower = 5;
  const percentRLBR = percentR.map((_v, i) => i - lookbackRight >= 0 ? percentR[i - lookbackRight] : NaN);
  const plFound = new Array(n).fill(false);
  const phFound = new Array(n).fill(false);
  const bullCondRaw = new Array(n).fill(false);
  const bearCondRaw = new Array(n).fill(false);
  if (cfg.divergenceModeInput) {
    const pivLow = arr(taCore.pivotlow(percentR, lookbackLeft, lookbackRight));
    const pivHigh = arr(taCore.pivothigh(percentR, lookbackLeft, lookbackRight));
    const plR = [];
    const plLow = [];
    const phR = [];
    const phHigh = [];
    const plSince = callsite.barssince();
    const phSince = callsite.barssince();
    for (let i = 0; i < n; i++) {
      const r = percentRLBR[i];
      const lowLBR = i - lookbackRight >= 0 ? bars[i - lookbackRight].low : NaN;
      const highLBR = i - lookbackRight >= 0 ? bars[i - lookbackRight].high : NaN;
      const prevPl = i > 0 && plFound[i - 1];
      const prevPh = i > 0 && phFound[i - 1];
      plFound[i] = !isNaN(pivLow[i]);
      if (plFound[i]) {
        plR.push(r);
        plLow.push(lowLBR);
      }
      let percentRHL = false;
      if (gt(r, plR.length >= 2 ? plR[plR.length - 2] : NaN)) {
        const b = plSince(prevPl);
        percentRHL = rangeLower <= b && b <= rangeUpper;
      }
      const priceLL = lt(lowLBR, plLow.length >= 2 ? plLow[plLow.length - 2] : NaN);
      bullCondRaw[i] = priceLL && percentRHL && plFound[i];
      phFound[i] = !isNaN(pivHigh[i]);
      if (phFound[i]) {
        phR.push(r);
        phHigh.push(highLBR);
      }
      let percentRLH = false;
      if (lt(r, phR.length >= 2 ? phR[phR.length - 2] : NaN)) {
        const b = phSince(prevPh);
        percentRLH = rangeLower <= b && b <= rangeUpper;
      }
      const priceHH = gt(highLBR, phHigh.length >= 2 ? phHigh[phHigh.length - 2] : NaN);
      bearCondRaw[i] = priceHH && percentRLH && phFound[i];
    }
  }
  const crossMA = taCore.crossover(percentR, smoothingMA);
  const crossunderMA = taCore.crossunder(percentR, smoothingMA);
  const crossBB = taCore.crossover(percentR, bbLower);
  const crossunderBB = taCore.crossunder(percentR, bbUpper);
  const bullCond = new Array(n).fill(false);
  const bearCond = new Array(n).fill(false);
  const buyMA = new Array(n).fill(false);
  const sellMA = new Array(n).fill(false);
  const buyBB = new Array(n).fill(false);
  const sellBB = new Array(n).fill(false);
  const buyDiv = new Array(n).fill(false);
  const sellDiv = new Array(n).fill(false);
  let lastBuyBar = NaN;
  let lastSellBar = NaN;
  let lastSignal = NaN;
  const pauseOk = (lastBar, i) => isNaN(lastBar) || i - lastBar >= cfg.minBarsBetweenSignals;
  for (let i = 0; i < n; i++) {
    const buyPause = pauseOk(lastBuyBar, i);
    const sellPause = pauseOk(lastSellBar, i);
    let bMA = crossMA[i] && buyPause;
    let sMA = crossunderMA[i] && sellPause;
    let bBB = crossBB[i] && buyPause;
    let sBB = crossunderBB[i] && sellPause;
    let bDiv = bullCondRaw[i] && buyPause;
    let sDiv = bearCondRaw[i] && sellPause;
    let bull = bullCondRaw[i];
    let bear = bearCondRaw[i];
    if (cfg.waitForOppositeSignal) {
      const okBuy = isNaN(lastSignal) || lastSignal === -1;
      const okSell = isNaN(lastSignal) || lastSignal === 1;
      bMA = bMA && okBuy;
      sMA = sMA && okSell;
      bBB = bBB && okBuy;
      sBB = sBB && okSell;
      bDiv = bDiv && okBuy;
      sDiv = sDiv && okSell;
      bull = bull && okBuy;
      bear = bear && okSell;
    }
    if (cfg.wrFilterEnabled) {
      const r = percentR[i];
      const inBuy = ge(r, cfg.wrOversoldLowerLevel) && le(r, cfg.wrOversoldUpperLevel);
      const inSell = ge(r, cfg.wrOverboughtLowerLevel) && le(r, cfg.wrOverboughtUpperLevel);
      bMA = bMA && inBuy;
      sMA = sMA && inSell;
      bBB = bBB && inBuy;
      sBB = sBB && inSell;
      bDiv = bDiv && inBuy;
      sDiv = sDiv && inSell;
      bull = bull && inBuy;
      bear = bear && inSell;
    }
    if (cfg.rsiFilterEnabled) {
      const r = rsi[i];
      const inBuy = ge(r, cfg.rsiBuyLevelLower) && le(r, cfg.rsiBuyLevelUpper);
      const inSell = ge(r, cfg.rsiSellLevelLower) && le(r, cfg.rsiSellLevelUpper);
      bMA = bMA && inBuy;
      sMA = sMA && inSell;
      bBB = bBB && inBuy;
      sBB = sBB && inSell;
      bDiv = bDiv && inBuy;
      sDiv = sDiv && inSell;
      bull = bull && inBuy;
      bear = bear && inSell;
    }
    if (bMA) {
      lastBuyBar = i;
      lastSignal = 1;
    }
    if (sMA) {
      lastSellBar = i;
      lastSignal = -1;
    }
    if (bBB) {
      lastBuyBar = i;
      lastSignal = 1;
    }
    if (sBB) {
      lastSellBar = i;
      lastSignal = -1;
    }
    if (bDiv) {
      lastBuyBar = i;
      lastSignal = 1;
    }
    if (sDiv) {
      lastSellBar = i;
      lastSignal = -1;
    }
    buyMA[i] = bMA;
    sellMA[i] = sMA;
    buyBB[i] = bBB;
    sellBB[i] = sBB;
    buyDiv[i] = bDiv;
    sellDiv[i] = sDiv;
    bullCond[i] = bull;
    bearCond[i] = bear;
  }
  const interval = barInterval(bars);
  const t = (i) => bars[i].time;
  const plot0 = [];
  const plot1 = [];
  const plot2 = [];
  const plot3 = [];
  const plot4 = [];
  const plot5 = [];
  const plot6 = [];
  const bbFill = new Array(n).fill(cfg.bbModeInput ? BB_FILL : "transparent");
  const markers = [];
  const buyFlags = new Array(n).fill(false);
  const sellFlags = new Array(n).fill(false);
  const mark = (i, id, m) => {
    markers.push({ time: t(i), textColor: PINE_TEXT, id, ...m });
  };
  for (let i = 0; i < n; i++) {
    const time = t(i);
    plot0.push({ time, value: fin(percentR[i]), color: "#7E57C2" });
    plot1.push({ time, value: fin(smoothingMA[i]), color: color.yellow });
    plot2.push({ time, value: fin(bbUpper[i]), color: color.green });
    plot3.push({ time, value: fin(bbLower[i]), color: color.green });
    if (i - lookbackRight >= 0) {
      const tt = barTime(bars, i - lookbackRight, interval);
      plot4.push({ time: tt, value: plFound[i] ? fin(percentRLBR[i]) : NaN, color: bullCond[i] ? GREEN : NONE_COLOR });
      plot5.push({ time: tt, value: phFound[i] ? fin(percentRLBR[i]) : NaN, color: bearCond[i] ? RED : NONE_COLOR });
    }
    const mBuyMA = cfg.maModeInput && buyMA[i];
    const mSellMA = cfg.maModeInput && sellMA[i];
    const mBuyBB = cfg.bbModeInput && buyBB[i];
    const mSellBB = cfg.bbModeInput && sellBB[i];
    const mBuyDiv = cfg.divergenceModeInput && buyDiv[i];
    const mSellDiv = cfg.divergenceModeInput && sellDiv[i];
    const lbr = fin(percentRLBR[i]);
    if (i - lookbackRight >= 0 && !isNaN(lbr)) {
      const tt = barTime(bars, i - lookbackRight, interval);
      if (bullCond[i]) {
        markers.push({ time: tt, textColor: PINE_TEXT, id: "shape0", position: "atPriceMiddle", price: lbr, shape: "triangleUp", color: GREEN, text: "Div" });
      }
      if (bearCond[i]) {
        markers.push({ time: tt, textColor: PINE_TEXT, id: "shape1", position: "atPriceMiddle", price: lbr, shape: "triangleDown", color: RED, text: "Div" });
      }
    }
    if (mBuyMA)
      mark(i, "shape2", { position: "bottom", shape: "triangleUp", color: GREEN, text: "MA" });
    if (mSellMA)
      mark(i, "shape3", { position: "top", shape: "triangleDown", color: RED, text: "MA" });
    if (mBuyBB)
      mark(i, "shape4", { position: "bottom", shape: "triangleUp", color: GREEN, text: "BB" });
    if (mSellBB)
      mark(i, "shape5", { position: "top", shape: "triangleDown", color: RED, text: "BB" });
    if (buyDiv[i] && !isNaN(percentRLBR[i])) {
      mark(i, "shape6", { position: "atPriceMiddle", price: percentRLBR[i], shape: "triangleUp", color: GREEN, text: "Div" });
    }
    if (sellDiv[i] && !isNaN(percentRLBR[i])) {
      mark(i, "shape7", { position: "atPriceMiddle", price: percentRLBR[i], shape: "triangleDown", color: RED, text: "Div" });
    }
    const chart = (on, buy, text, id) => {
      if (!on)
        return;
      mark(i, id, buy ? { position: "belowBar", shape: "triangleUp", color: GREEN, text, forceOverlay: true } : { position: "aboveBar", shape: "triangleDown", color: RED, text, forceOverlay: true });
    };
    if (!cfg.andMode) {
      chart(mBuyMA, true, "Buy", "shape8");
      chart(mSellMA, false, "Sell", "shape9");
      chart(mBuyBB, true, "Buy", "shape10");
      chart(mSellBB, false, "Sell", "shape11");
      chart(mBuyDiv, true, "Buy", "shape12");
      chart(mSellDiv, false, "Sell", "shape13");
    }
    const buyMaBb = mBuyMA && mBuyBB;
    const buyMaDiv = mBuyMA && mBuyDiv;
    const buyBbDiv = mBuyBB && mBuyDiv;
    const buyAll = mBuyMA && mBuyBB && mBuyDiv;
    const sellMaBb = mSellMA && mSellBB;
    const sellMaDiv = mSellMA && mSellDiv;
    const sellBbDiv = mSellBB && mSellDiv;
    const sellAll = mSellMA && mSellBB && mSellDiv;
    if (cfg.andMode) {
      chart(buyMaBb, true, "MA+BB", "shape14");
      chart(buyMaDiv, true, "MA+Div", "shape15");
      chart(buyBbDiv, true, "BB+Div", "shape16");
      chart(buyAll, true, "MA+BB+Div", "shape17");
      chart(sellMaBb, false, "MA+BB", "shape18");
      chart(sellMaDiv, false, "MA+Div", "shape19");
      chart(sellBbDiv, false, "BB+Div", "shape20");
      chart(sellAll, false, "MA+BB+Div", "shape21");
    }
    const buySignalOR = mBuyMA || mBuyBB || mBuyDiv;
    const sellSignalOR = mSellMA || mSellBB || mSellDiv;
    const buySignalAND = buyMaBb || buyMaDiv || buyBbDiv || buyAll;
    const sellSignalAND = sellMaBb || sellMaDiv || sellBbDiv || sellAll;
    const finalBuy = cfg.andMode ? buySignalAND : buySignalOR;
    const finalSell = cfg.andMode ? sellSignalAND : sellSignalOR;
    plot6.push({ time, value: finalBuy ? 1 : finalSell ? -1 : 0, color: NONE_COLOR });
    buyFlags[i] = finalBuy;
    sellFlags[i] = finalSell;
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: 2 },
    plots: { plot0, plot1, plot2, plot3, plot4, plot5, plot6 },
    hlines: [
      { value: cfg.wrOverboughtLowerLevel, options: { title: "Upper Band", color: HLINE_COLOR, linestyle: "dashed" } },
      { value: -50, options: { title: "Middle Level", color: HLINE_COLOR, linestyle: "dotted" } },
      { value: cfg.wrOversoldUpperLevel, options: { title: "Lower Band", color: HLINE_COLOR, linestyle: "dashed" } }
    ],
    fills: [
      {
        plot1: "hline_upper",
        plot2: "hline_lower",
        options: { title: "Background" },
        colors: new Array(n).fill(ZONE_FILL)
      },
      // fill(bbUpperBand, bbLowerBand, color = bbModeInput ? color.new(color.green, 90) : na)
      { plot1: "plot2", plot2: "plot3", options: { title: "Bollinger Bands Background Fill" }, colors: bbFill }
    ],
    markers,
    alerts: alertStates(alertConditions, bars, [buyFlags, sellFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Buy Signal", message: "Final Buy Signal Triggered" },
  { id: "alert1", title: "Sell Signal", message: "Final Sell Signal Triggered" }
];
var WilliamsBbdivSignal = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig,
  alertConditions
};
export {
  WilliamsBbdivSignal,
  alertConditions,
  calculate,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
