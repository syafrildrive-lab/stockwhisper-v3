import {
  AlmaStep,
  WindowStdev,
  WindowSum,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/linear-regression-blend-candles.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lrLength: 10,
  blendPct: 50,
  useAdaptive: false,
  adaptiveMode: "ATR",
  adaptiveLen: 14,
  adaptiveMin: 20,
  adaptiveMax: 80,
  rSquaredThreshLow: 0.3,
  rSquaredThreshHigh: 0.8,
  smoothMode: "None",
  almaOffset: 0.85,
  almaSigma: 6,
  smoothLen: 10,
  kalmanGain: 0.1,
  useAdvanced: false,
  lagCorrection: 1.5,
  weightDecay: 0.9,
  showGhost: false,
  ghostOpacity: 85,
  colUp: "#00FFFF",
  colDn: "#FF0000",
  useGrayWick: false,
  colGrayWick: "#787B86"
};
var inputConfig = [
  { id: "lrLength", type: "int", title: "LR Lookback", defval: 10, min: 2 },
  { id: "blendPct", type: "float", title: "LR Blend %", defval: 50, min: 0, max: 100, step: 5 },
  { id: "useAdaptive", type: "bool", title: "Enable Adaptive Blend", defval: false },
  {
    id: "adaptiveMode",
    type: "string",
    title: "Adaptive Mode",
    defval: "ATR",
    options: ["ATR", "StdDev", "ATR + StdDev", "R-Squared", "R\xB2 + ATR"]
  },
  { id: "adaptiveLen", type: "int", title: "Adaptive Lookback", defval: 14, min: 2 },
  { id: "adaptiveMin", type: "float", title: "Min Blend %", defval: 20, min: 0, max: 100, step: 5 },
  { id: "adaptiveMax", type: "float", title: "Max Blend %", defval: 80, min: 0, max: 100, step: 5 },
  { id: "rSquaredThreshLow", type: "float", title: "R\xB2 Low Threshold", defval: 0.3, min: 0, max: 1, step: 0.05 },
  { id: "rSquaredThreshHigh", type: "float", title: "R\xB2 High Threshold", defval: 0.8, min: 0, max: 1, step: 0.05 },
  { id: "smoothMode", type: "string", title: "Smoothing", defval: "None", options: ["None", "ALMA", "Kalman", "KAMA"] },
  { id: "almaOffset", type: "float", title: "ALMA Offset", defval: 0.85, min: 0, max: 1, step: 0.05 },
  { id: "almaSigma", type: "float", title: "ALMA Sigma", defval: 6, min: 1, step: 0.5 },
  { id: "smoothLen", type: "int", title: "Smooth Length", defval: 10, min: 2 },
  { id: "kalmanGain", type: "float", title: "Kalman Gain", defval: 0.1, min: 0.01, max: 1, step: 0.01 },
  { id: "useAdvanced", type: "bool", title: "Enable Advanced Weighting & Lag Correction", defval: false },
  { id: "lagCorrection", type: "float", title: "Lag Correction Factor", defval: 1.5, min: 1, max: 3, step: 0.1 },
  { id: "weightDecay", type: "float", title: "Weight Decay", defval: 0.9, min: 0.5, max: 0.99, step: 0.01 },
  { id: "showGhost", type: "bool", title: "Show Ghost Candles", defval: false },
  { id: "ghostOpacity", type: "int", title: "Ghost Opacity %", defval: 85, min: 50, max: 95, step: 5 },
  { id: "colUp", type: "color", title: "Bullish", defval: "#00FFFF" },
  { id: "colDn", type: "color", title: "Bearish", defval: "#FF0000" },
  { id: "useGrayWick", type: "bool", title: "Use Gray Wicks", defval: false },
  { id: "colGrayWick", type: "color", title: "Gray Wick Color", defval: "#787B86" }
];
var plotConfig = [];
var plotCandleConfig = [
  { id: "ghost", title: "Ghost Candles" },
  { id: "blend", title: "Blend Candles" }
];
var metadata = {
  title: "Regression Blend Candles [Adaptive]",
  shortTitle: "Blend Candles",
  overlay: true
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
var nz = (x, y = 0) => isNaN(x) ? y : x;
var PRICES = [(b) => b.open, (b) => b.high, (b) => b.low, (b) => b.close];
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.lrLength;
  const weightedLinreg = (bars, price, i) => {
    let sumW = 0;
    let sumWX = 0;
    let sumWY = 0;
    let sumWXX = 0;
    let sumWXY = 0;
    for (let k = 0; k <= len - 1; k++) {
      const w = Math.pow(cfg.weightDecay, k);
      const x = len - 1 - k;
      const y = i - k >= 0 ? nz(price(bars[i - k])) : 0;
      sumW += w;
      sumWX += w * x;
      sumWY += w * y;
      sumWXX += w * x * x;
      sumWXY += w * x * y;
    }
    const denom = sumW * sumWXX - sumWX * sumWX;
    const slope = ne(denom, 0) ? (sumW * sumWXY - sumWX * sumWY) / denom : 0;
    const intercept = ne(denom, 0) ? (sumWY - slope * sumWX) / sumW : price(bars[i]);
    return intercept + slope * (len - 1);
  };
  const rSquaredAt = (bars, i) => {
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;
    let sumY2 = 0;
    for (let k = 0; k <= len - 1; k++) {
      const x = k;
      const y = i - k >= 0 ? nz(bars[i - k].close) : 0;
      sumX += x;
      sumY += y;
      sumXY += x * y;
      sumX2 += x * x;
      sumY2 += y * y;
    }
    const nn = len;
    const denom = (nn * sumX2 - sumX * sumX) * (nn * sumY2 - sumY * sumY);
    if (le(denom, 0))
      return 0;
    const r = (nn * sumXY - sumX * sumY) / Math.sqrt(denom);
    return r * r;
  };
  const ghostWickCol = String(color.new(cfg.colGrayWick, cfg.ghostOpacity));
  const ghostUp = String(color.new(cfg.colUp, cfg.ghostOpacity));
  const ghostDn = String(color.new(cfg.colDn, cfg.ghostOpacity));
  const fastSC = 2 / (2 + 1);
  const slowSC = 2 / (30 + 1);
  const lrAt = (s, bars, i, f) => {
    const prev = s.vars.prev;
    const price = PRICES[f];
    const src = price(bars[i]);
    let raw;
    if (cfg.useAdvanced) {
      const v = weightedLinreg(bars, price, i);
      s.wlr[f][i] = v;
      const wlr1 = i > 0 ? nz(s.wlr[f][i - 1], v) : v;
      raw = v + (v - wlr1) * (cfg.lagCorrection - 1);
    } else {
      raw = s.linreg[f].step(src);
    }
    s.lrRaw[f][i] = raw;
    if (cfg.smoothMode === "ALMA")
      return s.alma[f].step(raw);
    if (cfg.smoothMode === "Kalman") {
      const state = nz(prev[f], raw);
      prev[f] = state + cfg.kalmanGain * (raw - state);
      return prev[f];
    }
    if (cfg.smoothMode === "KAMA") {
      const L = cfg.smoothLen;
      const series = s.lrRaw[f];
      const diff = i > 0 ? Math.abs(raw - series[i - 1]) : NaN;
      const volatility = s.volatility[f].step(diff);
      const change = i - L >= 0 ? Math.abs(raw - series[i - L]) : NaN;
      const er = ne(volatility, 0) ? change / volatility : 0;
      const sc = Math.pow(er * (fastSC - slowSC) + slowSC, 2);
      prev[f] = nz(prev[f], raw) + sc * (raw - nz(prev[f], raw));
      return prev[f];
    }
    return raw;
  };
  return {
    init() {
      const atr = cfg.useAdaptive ? taStep.atr(cfg.adaptiveLen) : null;
      const std = cfg.useAdaptive ? new WindowStdev(cfg.adaptiveLen) : null;
      const atrRank = cfg.useAdaptive ? taStep.percentrank(100) : null;
      const stdRank = cfg.useAdaptive ? taStep.percentrank(100) : null;
      const linreg = cfg.useAdvanced ? [] : PRICES.map(() => taStep.linreg(len, 0));
      const alma = cfg.smoothMode === "ALMA" ? PRICES.map(() => new AlmaStep(cfg.smoothLen, cfg.almaOffset, cfg.almaSigma)) : [];
      const volatility = cfg.smoothMode === "KAMA" ? PRICES.map(() => new WindowSum(cfg.smoothLen)) : [];
      const s = {
        atr,
        std,
        atrRank,
        stdRank,
        linreg,
        alma,
        volatility,
        wlr: PRICES.map(() => []),
        lrRaw: PRICES.map(() => []),
        ghost: [],
        blendCandles: [],
        steps: [
          ...atr ? [atr] : [],
          ...std ? [std] : [],
          ...atrRank ? [atrRank] : [],
          ...stdRank ? [stdRank] : [],
          ...linreg,
          ...alma,
          ...volatility
        ],
        vars: { prev: PRICES.map(() => NaN) },
        lists: [],
        series: []
      };
      s.lists = [s.ghost, s.blendCandles];
      s.series = [...s.wlr, ...s.lrRaw];
      return s;
    },
    copyVars: (v) => ({ prev: v.prev.slice() }),
    bar(s, i, bars) {
      const b = bars[i];
      const close = b.close;
      let blendPct;
      if (cfg.useAdaptive) {
        const atrPct = s.atr.step(b.high, b.low, close) / close * 100;
        const stdPct = s.std.step(close) / close * 100;
        const atrNorm = s.atrRank.step(atrPct) / 100;
        const stdNorm = s.stdRank.step(stdPct) / 100;
        const rSquaredNorm = Math.max(0, Math.min(
          1,
          (rSquaredAt(bars, i) - cfg.rSquaredThreshLow) / (cfg.rSquaredThreshHigh - cfg.rSquaredThreshLow)
        ));
        let adaptiveVal;
        switch (cfg.adaptiveMode) {
          case "ATR":
            adaptiveVal = atrNorm;
            break;
          case "StdDev":
            adaptiveVal = stdNorm;
            break;
          case "ATR + StdDev":
            adaptiveVal = (atrNorm + stdNorm) / 2;
            break;
          case "R-Squared":
            adaptiveVal = rSquaredNorm;
            break;
          case "R\xB2 + ATR":
            adaptiveVal = (rSquaredNorm + atrNorm) / 2;
            break;
          default:
            adaptiveVal = atrNorm;
        }
        blendPct = cfg.adaptiveMin + adaptiveVal * (cfg.adaptiveMax - cfg.adaptiveMin);
      } else {
        blendPct = cfg.blendPct;
      }
      const lrOpen = lrAt(s, bars, i, 0);
      const lrHigh = lrAt(s, bars, i, 1);
      const lrLow = lrAt(s, bars, i, 2);
      const lrClose = lrAt(s, bars, i, 3);
      const blend = blendPct / 100;
      const bo = b.open * (1 - blend) + lrOpen * blend;
      let bh = b.high * (1 - blend) + lrHigh * blend;
      let bl = b.low * (1 - blend) + lrLow * blend;
      const bc = b.close * (1 - blend) + lrClose * blend;
      bh = Math.max(bh, Math.max(bo, bc));
      bl = Math.min(bl, Math.min(bo, bc));
      const bodyCol = ge(bc, bo) ? cfg.colUp : cfg.colDn;
      const wickCol = cfg.useGrayWick ? cfg.colGrayWick : bodyCol;
      if (cfg.showGhost) {
        const gc = ge(b.close, b.open) ? ghostUp : ghostDn;
        s.ghost.push({ time: b.time, open: b.open, high: b.high, low: b.low, close: b.close, color: gc, wickColor: ghostWickCol, borderColor: gc });
      }
      if (!isNaN(bo) && !isNaN(bh) && !isNaN(bl) && !isNaN(bc)) {
        s.blendCandles.push({ time: b.time, open: bo, high: bh, low: bl, close: bc, color: bodyCol, wickColor: wickCol, borderColor: bodyCol });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        plotCandles: { ghost: s.ghost.slice(), blend: s.blendCandles.slice() }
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
var LinearRegressionBlendCandles = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  plotCandleConfig
};
export {
  LinearRegressionBlendCandles,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
