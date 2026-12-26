import {
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  PivotStep,
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-bb-stddev-signal.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  maModeInput: true,
  maTypeInput: "SMA",
  maLengthInput: 14,
  bbModeInput: true,
  bbTypeInput: "SMA",
  bbLengthInput: 14,
  bbMultInput: 2,
  divergenceModeInput: true,
  overboughtOversold: true,
  rsiSourceInput: "close",
  rsiLengthInput: 14,
  overboughtLowerLevel: 60,
  overboughtUpperLevel: 80,
  oversoldLowerLevel: 20,
  oversoldUpperLevel: 40,
  minBarsBetweenSignals: 5,
  waitForOppositeSignal: false,
  andMode: false
};
var G1 = "\u{1F527} Signal Settings \u{1F527}";
var G2 = "\u{1F6E0} Filters \u{1F6E0}";
var inputConfig = [
  { id: "maModeInput", type: "bool", title: "Moving Average Signal \u2B95", defval: true, group: G1, inline: "MA", display: "data_window" },
  { id: "maTypeInput", type: "string", title: "Type", defval: "SMA", options: ["SMA", "EMA", "WMA", "HMA", "KAMA", "VWMA", "ALMA", "TEMA", "ZLEMA", "LSMA"], group: G1, inline: "MA", display: "data_window" },
  { id: "maLengthInput", type: "int", title: "Length", defval: 14, group: G1, inline: "MA", display: "data_window" },
  { id: "bbModeInput", type: "bool", title: "Bollinger Bands Signal \u2B95", defval: true, group: G1, inline: "signal", display: "data_window" },
  { id: "bbTypeInput", type: "string", title: "Type", defval: "SMA", options: ["SMA", "EMA", "WMA", "HMA", "VWMA", "ALMA", "TEMA", "ZLEMA", "LSMA"], group: G1, inline: "signal", display: "data_window" },
  { id: "bbLengthInput", type: "int", title: "Length", defval: 14, group: G1, inline: "signal", display: "data_window" },
  { id: "bbMultInput", type: "float", title: "StdDev", defval: 2, min: 1e-3, max: 50, step: 0.1, group: G1, inline: "signal", display: "data_window" },
  { id: "divergenceModeInput", type: "bool", title: "Divergence Signal", defval: true, group: G1, inline: "Div", display: "data_window" },
  { id: "overboughtOversold", type: "bool", title: "RSI Filter \u2B95", defval: true, group: G2, inline: "RSI" },
  { id: "rsiSourceInput", type: "source", title: "Source", defval: "close", group: G2, inline: "RSI" },
  { id: "rsiLengthInput", type: "int", title: "Length", defval: 14, min: 1, group: G2, inline: "RSI", tooltip: "This mode works with MA, BB, Div signals" },
  { id: "overboughtLowerLevel", type: "int", title: "\u{1FAAB} Sell \u2B95 Above\u2B06", defval: 60, min: 0, max: 100, group: G2, inline: "overbought", tooltip: "For Sell signals" },
  { id: "overboughtUpperLevel", type: "int", title: "Below\u2B07", defval: 80, min: 0, max: 100, group: G2, inline: "overbought", tooltip: "For Sell signals" },
  { id: "oversoldLowerLevel", type: "int", title: "\u{1F50B} Buy \u2B95 Above\u2B06", defval: 20, min: 0, max: 100, group: G2, inline: "oversold", tooltip: "For Buy signals" },
  { id: "oversoldUpperLevel", type: "int", title: "Below\u2B07", defval: 40, min: 0, max: 100, group: G2, inline: "oversold", tooltip: "For Buy signals" },
  { id: "minBarsBetweenSignals", type: "int", title: "Reentry pause", defval: 5, min: 0, group: G2, inline: "wait" },
  { id: "waitForOppositeSignal", type: "bool", title: "Wait Opposite", defval: false, group: G2, inline: "wait" },
  { id: "andMode", type: "bool", title: "AND Mode", defval: false, group: G2, inline: "wait", display: "data_window" }
];
var NONE_COLOR = String(color.new(color.white, 100));
var plotConfig = [
  { id: "plot0", title: "RSI", color: "#7E57C2", lineWidth: 1 },
  { id: "plot1", title: "RSI-based MA", color: color.yellow, lineWidth: 1 },
  { id: "plot2", title: "Upper Bollinger Band", color: color.green, lineWidth: 1 },
  { id: "plot3", title: "Lower Bollinger Band", color: color.green, lineWidth: 1 },
  { id: "plot4", title: "Regular Bullish", color: color.green, lineWidth: 2, display: "pane" },
  { id: "plot5", title: "Regular Bearish", color: color.red, lineWidth: 2, display: "pane" },
  { id: "plot6", title: "\u{1F50C}Connector\u{1F50C}", color: NONE_COLOR, lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_upper", price: 60, title: "Upper Band", color: "#787B86", linestyle: "dashed" },
  { id: "hline_mid", price: 50, title: "Middle Level", color: "#787B86", linestyle: "dotted" },
  { id: "hline_lower", price: 40, title: "Lower Band", color: "#787B86", linestyle: "dashed" }
];
var fillConfig = [
  { id: "fill_background", plot1: "hline_upper", plot2: "hline_lower", color: String(color.rgb(126, 87, 194, 90)), title: "Background" }
];
var metadata = {
  title: "RSI Signal [trade_lexx]",
  shortTitle: "RSI Signal [trade_lexx]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
var SmaSite = class {
  constructor(length) {
    this.length = length;
  }
  hist = [];
  pending = NaN;
  stepped = false;
  step(v) {
    this.stepped = true;
    this.pending = v;
    const hist = this.hist;
    const n = hist.length + 1;
    if (n < this.length)
      return NaN;
    let s = 0;
    for (let k = n - this.length; k < n; k++)
      s += k < hist.length ? hist[k] : v;
    return s / this.length;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.hist.push(this.pending);
    if (this.hist.length > this.length * 2 + 1024)
      this.hist = this.hist.slice(-this.length);
  }
};
var StdevSite = class {
  constructor(length) {
    this.length = length;
  }
  hist = [];
  pending = NaN;
  stepped = false;
  step(v) {
    this.stepped = true;
    this.pending = v;
    const hist = this.hist;
    const length = this.length;
    const n = hist.length + 1;
    if (n < length)
      return NaN;
    let s = 0;
    for (let k = n - length; k < n; k++)
      s += k < hist.length ? hist[k] : v;
    const mean = s / length;
    let ss = 0;
    for (let k = n - length; k < n; k++)
      ss += ((k < hist.length ? hist[k] : v) - mean) ** 2;
    return Math.sqrt(ss / length);
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.hist.push(this.pending);
    if (this.hist.length > this.length * 2 + 1024)
      this.hist = this.hist.slice(-this.length);
  }
};
var RmaSite = class {
  constructor(length) {
    this.length = length;
    this.seed = new SmaSite(length);
  }
  seed;
  prev = NaN;
  next = NaN;
  stepped = false;
  step(v) {
    this.stepped = true;
    const s = this.seed.step(v);
    this.next = isNaN(this.prev) ? s : (v + (this.length - 1) * this.prev) / this.length;
    return this.next;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.seed.commit();
    this.prev = this.next;
  }
};
var valueSite = (m) => ({ step: (_i, v) => m.step(v), commit: () => m.commit() });
var KamaSite = class {
  sma;
  sd;
  atr;
  kama = NaN;
  next = NaN;
  stepped = false;
  constructor(length) {
    this.sma = new SmaSite(length);
    this.sd = new StdevSite(length);
    this.atr = new RmaSite(length);
  }
  step(i, v, bars) {
    this.stepped = true;
    let kama = this.kama;
    if (isNaN(kama)) {
      kama = this.sma.step(v);
    } else {
      const b = bars[i];
      const tr = i > 0 ? Math.max(b.high - b.low, Math.abs(b.high - bars[i - 1].close), Math.abs(b.low - bars[i - 1].close)) : b.high - b.low;
      const volatility = this.sd.step(v);
      const atrV = this.atr.step(tr);
      const er = volatility / atrV;
      let sc = Math.pow(er, 2);
      sc = isNaN(sc) ? NaN : Math.max(0.666, Math.min(0.0645, sc));
      kama = sc * v + (1 - sc) * kama;
    }
    this.next = kama;
    return kama;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.sma.commit();
    this.sd.commit();
    this.atr.commit();
    this.kama = this.next;
  }
};
var LsmaSite = class {
  constructor(length) {
    this.length = length;
    this.sma = new SmaSite(length);
  }
  sma;
  lsma = NaN;
  next = NaN;
  stepped = false;
  step(_i, v) {
    this.stepped = true;
    this.next = isNaN(this.lsma) ? this.sma.step(v) : (v + this.lsma * (this.length - 1)) / this.length;
    return this.next;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.sma.commit();
    this.lsma = this.next;
  }
};
function maSite(length, type, rsi) {
  switch (type) {
    case "SMA":
      return valueSite(new WindowSma(length));
    case "EMA":
      return valueSite(taStep.ema(length));
    case "WMA": {
      const m = taStep.wma();
      return { step: (_i, v) => m.step(v, length), commit: () => m.commit() };
    }
    case "VWMA": {
      const m = taStep.vwma(length);
      return { step: (i, v, bars) => m.step(v, bars[i].volume ?? NaN), commit: () => m.commit() };
    }
    case "HMA":
      return valueSite(taStep.hma(length));
    case "ALMA": {
      const m = 0.85 * (length - 1);
      const sg = length / 6;
      const weights = [];
      let weightSum = 0;
      for (let k = 0; k < length; k++) {
        const weight = Math.exp(-1 * Math.pow(k - m, 2) / (2 * Math.pow(sg, 2)));
        weights.push(weight);
        weightSum += weight;
      }
      for (let k = 0; k < length; k++)
        weights[k] /= weightSum;
      return {
        step: (i) => {
          if (i < length - 1)
            return NaN;
          let almaValue = 0;
          for (let j = 0; j < length; j++)
            almaValue += rsi[i - length + 1 + j] * weights[j];
          return almaValue;
        },
        commit: () => {
        }
      };
    }
    case "TEMA": {
      const e1 = taStep.ema(length);
      const e2 = taStep.ema(length);
      const e3 = taStep.ema(length);
      return {
        step: (_i, v) => {
          const a1 = e1.step(v);
          const a2 = e2.step(a1);
          return 3 * a1 - 3 * a2 + e3.step(a2);
        },
        commit: () => {
          e1.commit();
          e2.commit();
          e3.commit();
        }
      };
    }
    case "ZLEMA": {
      const lag = Math.trunc((length - 1) / 2);
      const e = taStep.ema(length);
      const hist = [];
      return {
        step: (i, v) => {
          hist[i] = e.step(v);
          return i - lag >= 0 ? hist[i - lag] : NaN;
        },
        commit: () => e.commit()
      };
    }
    case "KAMA":
      return new KamaSite(length);
    case "LSMA":
      return new LsmaSite(length);
  }
  return { step: () => NaN, commit: () => {
  } };
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.rsiSourceInput);
  const lookbackRight = 1;
  const lookbackLeft = 5;
  const rangeUpper = 60;
  const rangeLower = 5;
  const green = String(color.new(color.green, 0));
  const red = String(color.new(color.red, 0));
  const textColor = color.blue;
  const bbFill = String(color.new(color.green, 90));
  const sadText = ["MA+BB", "MA+Div", "BB+Div", "MA+BB+Div"];
  const pauseOk = (last, i) => isNaN(last) || i - last >= cfg.minBarsBetweenSignals;
  const crossover = (a, b, pa, pb) => a > b && pa <= pb;
  const mark = (markers, id, time, position, shape, c, text, forceOverlay) => {
    markers.push({ id, time, position, shape, color: c, text, textColor, ...forceOverlay ? { forceOverlay } : {} });
  };
  const crossunder = (a, b, pa, pb) => a < b && pa >= pb;
  return {
    fullRunReason: () => isBarSource(cfg.rsiSourceInput) ? null : "source of another study",
    init() {
      const rsi = [];
      const s = {
        change: taStep.change(),
        up: taStep.rma(cfg.rsiLengthInput),
        down: taStep.rma(cfg.rsiLengthInput),
        maS: cfg.maModeInput ? maSite(cfg.maLengthInput, cfg.maTypeInput, rsi) : null,
        bbS: cfg.bbModeInput ? maSite(cfg.bbLengthInput, cfg.bbTypeInput, rsi) : null,
        sd: cfg.bbModeInput ? new WindowStdev(cfg.bbLengthInput) : null,
        pl: new PivotStep(lookbackLeft, lookbackRight, false),
        ph: new PivotStep(lookbackLeft, lookbackRight, true),
        rsi,
        plFound: [],
        phFound: [],
        plots: [[], [], [], [], [], [], []],
        flags: [[], []],
        times: [[], []],
        markers: [],
        steps: [],
        vars: {
          plRsi0: NaN,
          plRsi1: NaN,
          plLow0: NaN,
          plLow1: NaN,
          plN: 0,
          phRsi0: NaN,
          phRsi1: NaN,
          phHigh0: NaN,
          phHigh1: NaN,
          phN: 0,
          plCalls: NaN,
          phCalls: NaN,
          maA: NaN,
          maB: NaN,
          loA: NaN,
          loB: NaN,
          upA: NaN,
          upB: NaN,
          lastBuyBar: NaN,
          lastSellBar: NaN,
          lastSignal: NaN
        },
        lists: [],
        series: []
      };
      s.steps = [
        s.change,
        s.up,
        s.down,
        ...s.maS ? [s.maS] : [],
        ...s.bbS ? [s.bbS] : [],
        ...s.sd ? [s.sd] : [],
        ...cfg.divergenceModeInput ? [s.pl, s.ph] : []
      ];
      s.lists = [...s.times, s.markers];
      s.series = [s.rsi, s.plFound, s.phFound, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const time = b.time;
      const change = s.change.step(value(b));
      const up = s.up.step(Math.max(change, 0));
      const down = s.down.step(-Math.min(change, 0));
      const rsi = eq(down, 0) ? 100 : eq(up, 0) ? 0 : 100 - 100 / (1 + up / down);
      s.rsi[i] = rsi;
      const smoothingMA = s.maS ? s.maS.step(i, rsi, bars) : NaN;
      const smoothingBB = s.bbS ? s.bbS.step(i, rsi, bars) : NaN;
      const smoothingStDev = s.sd ? s.sd.step(rsi) * cfg.bbMultInput : NaN;
      const bbUpper = smoothingBB + smoothingStDev;
      const bbLower = smoothingBB - smoothingStDev;
      const r = i - lookbackRight >= 0 ? s.rsi[i - lookbackRight] : NaN;
      let bullCond0 = false;
      let bearCond0 = false;
      let plFound = false;
      let phFound = false;
      if (cfg.divergenceModeInput) {
        const pl = s.pl.step(i, rsi);
        const ph = s.ph.step(i, rsi);
        const lowLBR = i - lookbackRight >= 0 ? bars[i - lookbackRight].low : NaN;
        const highLBR = i - lookbackRight >= 0 ? bars[i - lookbackRight].high : NaN;
        const prevPl = i > 0 && s.plFound[i - 1];
        plFound = !isNaN(pl);
        if (plFound) {
          v.plRsi0 = v.plRsi1;
          v.plRsi1 = r;
          v.plLow0 = v.plLow1;
          v.plLow1 = lowLBR;
          if (v.plN < 2)
            v.plN++;
        }
        const vwPlRsi = v.plN >= 2 ? v.plRsi0 : NaN;
        const vwPlLow = v.plN >= 2 ? v.plLow0 : NaN;
        let rsiHL = false;
        if (gt(r, vwPlRsi)) {
          if (prevPl)
            v.plCalls = 0;
          else if (!isNaN(v.plCalls))
            v.plCalls++;
          rsiHL = rangeLower <= v.plCalls && v.plCalls <= rangeUpper;
        }
        const priceLL = lt(lowLBR, vwPlLow);
        bullCond0 = priceLL && rsiHL && plFound;
        const prevPh = i > 0 && s.phFound[i - 1];
        phFound = !isNaN(ph);
        if (phFound) {
          v.phRsi0 = v.phRsi1;
          v.phRsi1 = r;
          v.phHigh0 = v.phHigh1;
          v.phHigh1 = highLBR;
          if (v.phN < 2)
            v.phN++;
        }
        const vwPhRsi = v.phN >= 2 ? v.phRsi0 : NaN;
        const vwPhHigh = v.phN >= 2 ? v.phHigh0 : NaN;
        let rsiLH = false;
        if (lt(r, vwPhRsi)) {
          if (prevPh)
            v.phCalls = 0;
          else if (!isNaN(v.phCalls))
            v.phCalls++;
          rsiLH = rangeLower <= v.phCalls && v.phCalls <= rangeUpper;
        }
        const priceHH = gt(highLBR, vwPhHigh);
        bearCond0 = priceHH && rsiLH && phFound;
      }
      s.plFound[i] = plFound;
      s.phFound[i] = phFound;
      const crossMA = crossover(rsi, smoothingMA, v.maA, v.maB);
      const crossMAdn = crossunder(rsi, smoothingMA, v.maA, v.maB);
      const crossLower = crossover(rsi, bbLower, v.loA, v.loB);
      const crossUpper = crossunder(rsi, bbUpper, v.upA, v.upB);
      if (!isNaN(rsi) && !isNaN(smoothingMA)) {
        v.maA = rsi;
        v.maB = smoothingMA;
      }
      if (!isNaN(rsi) && !isNaN(bbLower)) {
        v.loA = rsi;
        v.loB = bbLower;
      }
      if (!isNaN(rsi) && !isNaN(bbUpper)) {
        v.upA = rsi;
        v.upB = bbUpper;
      }
      let buyMA = crossMA && pauseOk(v.lastBuyBar, i);
      let sellMA = crossMAdn && pauseOk(v.lastSellBar, i);
      let buyBB = crossLower && pauseOk(v.lastBuyBar, i);
      let sellBB = crossUpper && pauseOk(v.lastSellBar, i);
      let buyDiv = bullCond0 && pauseOk(v.lastBuyBar, i);
      let sellDiv = bearCond0 && pauseOk(v.lastSellBar, i);
      let bull = bullCond0;
      let bear = bearCond0;
      if (cfg.waitForOppositeSignal) {
        const buyOk = isNaN(v.lastSignal) || v.lastSignal === -1;
        const sellOk = isNaN(v.lastSignal) || v.lastSignal === 1;
        buyMA = buyMA && buyOk;
        sellMA = sellMA && sellOk;
        buyBB = buyBB && buyOk;
        sellBB = sellBB && sellOk;
        buyDiv = buyDiv && buyOk;
        sellDiv = sellDiv && sellOk;
        bull = bull && buyOk;
        bear = bear && sellOk;
      }
      if (cfg.overboughtOversold) {
        const buyZone = ge(rsi, cfg.oversoldLowerLevel) && le(rsi, cfg.oversoldUpperLevel);
        const sellZone = ge(rsi, cfg.overboughtLowerLevel) && le(rsi, cfg.overboughtUpperLevel);
        buyMA = buyMA && buyZone;
        sellMA = sellMA && sellZone;
        buyBB = buyBB && buyZone;
        sellBB = sellBB && sellZone;
        buyDiv = buyDiv && buyZone;
        sellDiv = sellDiv && sellZone;
        bull = bull && buyZone;
        bear = bear && sellZone;
      }
      if (buyMA) {
        v.lastBuyBar = i;
        v.lastSignal = 1;
      }
      if (sellMA) {
        v.lastSellBar = i;
        v.lastSignal = -1;
      }
      if (buyBB) {
        v.lastBuyBar = i;
        v.lastSignal = 1;
      }
      if (sellBB) {
        v.lastSellBar = i;
        v.lastSignal = -1;
      }
      if (buyDiv) {
        v.lastBuyBar = i;
        v.lastSignal = 1;
      }
      if (sellDiv) {
        v.lastSellBar = i;
        v.lastSignal = -1;
      }
      const markers = s.markers;
      const buyAt = (id, position, text, forceOverlay = false) => mark(markers, id, time, position, "triangleUp", green, text, forceOverlay);
      const sellAt = (id, position, text, forceOverlay = false) => mark(markers, id, time, position, "triangleDown", red, text, forceOverlay);
      const ma = cfg.maModeInput;
      const bb = cfg.bbModeInput;
      const dv = cfg.divergenceModeInput;
      if (i - lookbackRight >= 0 && !isNaN(r)) {
        const lblTime = barTime(bars, i - lookbackRight);
        if (bull)
          markers.push({ id: "shape0", time: lblTime, position: "atPriceMiddle", price: r, shape: "triangleUp", color: green, text: "Div", textColor });
        if (bear)
          markers.push({ id: "shape1", time: lblTime, position: "atPriceMiddle", price: r, shape: "triangleDown", color: red, text: "Div", textColor });
      }
      if (ma && buyMA)
        buyAt("shape2", "bottom", "MA");
      if (ma && sellMA)
        sellAt("shape3", "top", "MA");
      if (bb && buyBB)
        buyAt("shape4", "bottom", "BB");
      if (bb && sellBB)
        sellAt("shape5", "top", "BB");
      if (buyDiv && !isNaN(r)) {
        markers.push({ id: "shape6", time, position: "atPriceMiddle", price: r, shape: "triangleUp", color: green, text: "Div", textColor });
      }
      if (sellDiv && !isNaN(r)) {
        markers.push({ id: "shape7", time, position: "atPriceMiddle", price: r, shape: "triangleDown", color: red, text: "Div", textColor });
      }
      if (!cfg.andMode) {
        if (ma && buyMA)
          buyAt("shape8", "belowBar", "Buy", true);
        if (ma && sellMA)
          sellAt("shape9", "aboveBar", "Sell", true);
        if (bb && buyBB)
          buyAt("shape10", "belowBar", "Buy", true);
        if (bb && sellBB)
          sellAt("shape11", "aboveBar", "Sell", true);
        if (dv && buyDiv)
          buyAt("shape12", "belowBar", "Buy", true);
        if (dv && sellDiv)
          sellAt("shape13", "aboveBar", "Sell", true);
      }
      const bMA = ma && buyMA;
      const bBB = bb && buyBB;
      const bDv = dv && buyDiv;
      const sMA = ma && sellMA;
      const sBB = bb && sellBB;
      const sDv = dv && sellDiv;
      let finalBuy;
      let finalSell;
      if (cfg.andMode) {
        const buySaD = [bMA && bBB, bMA && bDv, bBB && bDv, bMA && bBB && bDv];
        const sellSaD = [sMA && sBB, sMA && sDv, sBB && sDv, sMA && sBB && sDv];
        buySaD.forEach((on, k) => {
          if (on)
            buyAt(`shape${14 + k}`, "belowBar", sadText[k], true);
        });
        sellSaD.forEach((on, k) => {
          if (on)
            sellAt(`shape${18 + k}`, "aboveBar", sadText[k], true);
        });
        finalBuy = buySaD.some(Boolean);
        finalSell = sellSaD.some(Boolean);
      } else {
        finalBuy = bMA || bBB || bDv;
        finalSell = sMA || sBB || sDv;
      }
      const finalSignal = finalBuy ? 1 : finalSell ? -1 : 0;
      s.flags[0][i] = finalBuy;
      s.flags[1][i] = finalSell;
      if (finalBuy)
        s.times[0].push(time);
      if (finalSell)
        s.times[1].push(time);
      const p = s.plots;
      p[0][i] = { time, value: rsi, color: "#7E57C2" };
      p[1][i] = { time, value: smoothingMA, color: color.yellow };
      p[2][i] = { time, value: bbUpper, color: color.green };
      p[3][i] = { time, value: bbLower, color: color.green };
      if (i >= lookbackRight) {
        const lbrTime = barTime(bars, i - lookbackRight);
        p[4][i] = { time: lbrTime, value: plFound ? r : NaN, color: bull ? color.green : NONE_COLOR };
        p[5][i] = { time: lbrTime, value: phFound ? r : NaN, color: bear ? color.red : NONE_COLOR };
      }
      p[6][i] = { time, value: finalSignal, color: NONE_COLOR };
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: 2 },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice(lookbackRight),
          plot5: p[5].slice(lookbackRight),
          plot6: p[6].slice()
        },
        hlines: [
          { value: cfg.overboughtLowerLevel, options: { title: "Upper Band", color: "#787B86", linestyle: "dashed" } },
          { value: 50, options: { title: "Middle Level", color: "#787B86", linestyle: "dotted" } },
          { value: cfg.oversoldUpperLevel, options: { title: "Lower Band", color: "#787B86", linestyle: "dashed" } }
        ],
        fills: [
          {
            plot1: "hline_upper",
            plot2: "hline_lower",
            options: { title: "Background" },
            colors: new Array(n).fill(String(color.rgb(126, 87, 194, 90)))
          },
          // fill(bbUpperBand, bbLowerBand, color = bbModeInput ? color.new(color.green, 90) : na)
          {
            plot1: "plot2",
            plot2: "plot3",
            options: { title: "Bollinger Bands Background Fill" },
            colors: new Array(n).fill(cfg.bbModeInput ? bbFill : "transparent")
          }
        ],
        markers: s.markers.slice(),
        // alertcondition(finalBuySignal, 'Buy Signal') / alertcondition(finalSellSignal, 'Sell Signal')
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
  { id: "alert0", title: "Buy Signal", message: "Final Buy Signal Triggered" },
  { id: "alert1", title: "Sell Signal", message: "Final Sell Signal Triggered" }
];
var RsiBbStddevSignal = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig,
  alertConditions
};
export {
  RsiBbStddevSignal,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
