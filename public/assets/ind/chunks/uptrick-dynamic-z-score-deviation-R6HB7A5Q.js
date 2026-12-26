import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/uptrick-dynamic-z-score-deviation.ts
import { taCore, taStep, color } from "oakscriptjs";
var defaultInputs = {
  maLen: 50,
  rsiLen: 14,
  zLookback: 50,
  priceZThresh: 2,
  rsiZThresh: 1.5,
  rsiEmaLen: 8,
  almaOffset: 0.85,
  almaSigma: 6,
  showSignals: true,
  slopeLen: 10,
  showShadow: true,
  shadowLayers: 3,
  shadowBaseMult: 1,
  smoothGradient: true,
  atrLength: 14,
  useBarColor: true,
  useDynamicSize: true
};
var MAIN = "MAIN INPUTS";
var SHADOW = "SHADOW SETTINGS";
var inputConfig = [
  { id: "maLen", type: "int", title: "Main MA Length", defval: 50, group: MAIN },
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14, group: MAIN },
  { id: "zLookback", type: "int", title: "Z-Score Lookback", defval: 50, group: MAIN },
  { id: "priceZThresh", type: "float", title: "Price Z-Score Threshold", defval: 2, group: MAIN },
  { id: "rsiZThresh", type: "float", title: "RSI Z-Score Threshold", defval: 1.5, group: MAIN },
  { id: "rsiEmaLen", type: "int", title: "RSI EMA Filter Length", defval: 8, group: MAIN },
  { id: "almaOffset", type: "float", title: "ALMA Offset", defval: 0.85, group: MAIN },
  { id: "almaSigma", type: "float", title: "ALMA Sigma", defval: 6, group: MAIN },
  { id: "showSignals", type: "bool", title: "Show Reversal Signals", defval: true, group: MAIN },
  { id: "slopeLen", type: "int", title: "Slope Sensitivity", defval: 10, min: 1, group: MAIN },
  { id: "showShadow", type: "bool", title: "Show MA Shadow", defval: true, group: SHADOW },
  { id: "shadowLayers", type: "int", title: "Shadow Layer Count", defval: 3, min: 1, max: 4, group: SHADOW },
  { id: "shadowBaseMult", type: "float", title: "Base Shadow ATR Multiplier", defval: 1, group: SHADOW },
  { id: "smoothGradient", type: "bool", title: "Smooth Color Transitions", defval: true, group: SHADOW },
  { id: "atrLength", type: "int", title: "ATR Length for Shadow", defval: 14, group: SHADOW },
  { id: "useBarColor", type: "bool", title: "Use Bar Coloring", defval: true, group: "BAR COLOR" },
  { id: "useDynamicSize", type: "bool", title: "Use Dynamic Signal Size", defval: true, group: "SIGNAL CUSTOMIZATION" }
];
var BULL = color.rgb(92, 240, 215);
var BEAR = color.rgb(179, 42, 195);
var SHADOW_PLOT = "#2962FF";
var plotConfig = [
  { id: "plot0", title: "Upper Shadow 1", color: SHADOW_PLOT, lineWidth: 1, display: "none" },
  { id: "plot1", title: "Lower Shadow 1", color: SHADOW_PLOT, lineWidth: 1, display: "none" },
  { id: "plot2", title: "Upper Shadow 2", color: SHADOW_PLOT, lineWidth: 1, display: "none" },
  { id: "plot3", title: "Lower Shadow 2", color: SHADOW_PLOT, lineWidth: 1, display: "none" },
  { id: "plot4", title: "Upper Shadow 3", color: SHADOW_PLOT, lineWidth: 1, display: "none" },
  { id: "plot5", title: "Lower Shadow 3", color: SHADOW_PLOT, lineWidth: 1, display: "none" },
  { id: "plot6", title: "Upper Shadow 4", color: SHADOW_PLOT, lineWidth: 1, display: "none" },
  { id: "plot7", title: "Lower Shadow 4", color: SHADOW_PLOT, lineWidth: 1, display: "none" },
  { id: "plot8", title: "Smoothed MA (ALMA + ZLMA)", color: BULL, lineWidth: 2 }
];
var metadata = {
  title: "Uptrick: Dynamic Z-Score Deviation",
  shortTitle: "Uptrick: Dynamic Z-Score Deviation",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function almaWeights(length, offset, sigma) {
  const m = offset * (length - 1);
  const s = length / sigma;
  const weights = [];
  let weightSum = 0;
  for (let i = 0; i < length; i++) {
    const weight = Math.exp(-1 * Math.pow(i - m, 2) / (2 * Math.pow(s, 2)));
    weights.push(weight);
    weightSum += weight;
  }
  for (let i = 0; i < length; i++)
    weights[i] /= weightSum;
  return weights;
}
var ZScore = class {
  sums = taStep.sum();
  squares = taStep.sum();
  len;
  constructor(length) {
    taStep.sma().step(0, length);
    taStep.stdev().step(0, length);
    this.len = Math.floor(length);
  }
  step(x) {
    const len = this.len;
    const sum = this.sums.step(x, len);
    const sq = this.squares.step(Number.isFinite(x) ? x * x : NaN, len);
    const mean = sum / len;
    const variance = sq / len - mean * mean;
    const sd = Number.isNaN(variance) ? NaN : variance > 0 ? Math.sqrt(variance) : 0;
    return (x - mean) / (sd + 1e-10);
  }
  commit() {
    this.sums.commit();
    this.squares.commit();
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const maLen = cfg.maLen;
  const weights = almaWeights(maLen, cfg.almaOffset, cfg.almaSigma);
  const rsiWeights = almaWeights(10, 0.85, 6);
  const bullR = color.r(BULL), bullG = color.g(BULL), bullB = color.b(BULL);
  const bearR = color.r(BEAR), bearG = color.g(BEAR), bearB = color.b(BEAR);
  const layerTransp = [75, 85, 92, 96];
  const layerOn = [1, 2, 3, 4].map((k) => cfg.showShadow && (k === 1 || (k === 4 ? cfg.shadowLayers === 4 : cfg.shadowLayers >= k)));
  const upText = "\u{1D414}\u{1D429}";
  const downText = "\u{1D403}\u{1D428}\u{1D430}\u{1D427}";
  return {
    init() {
      taCore.alma([], maLen, cfg.almaOffset, cfg.almaSigma);
      const zlma = taStep.ema(maLen);
      const rsi = taStep.rsi(cfg.rsiLen);
      const rsiEma = taStep.ema(cfg.rsiEmaLen);
      const zRsi = new ZScore(cfg.zLookback);
      const zPrice = new ZScore(cfg.zLookback);
      const emaR = taStep.ema(15);
      const emaG = taStep.ema(15);
      const emaB = taStep.ema(15);
      const atr = taStep.atr(cfg.atrLength);
      const s = {
        zlma,
        rsi,
        rsiEma,
        zRsi,
        zPrice,
        emaR,
        emaG,
        emaB,
        atr,
        rsiArr: [],
        comboMA: [],
        plots: Array.from({ length: 9 }, () => []),
        fillColors: [[], [], [], []],
        barColors: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [zlma, rsi, rsiEma, zRsi, zPrice, emaR, emaG, emaB, atr],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.rsiArr, s.comboMA, ...s.plots, ...s.fillColors, s.barColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const close = b.close;
      let alma = NaN;
      if (i >= maLen - 1) {
        alma = 0;
        for (let j = 0; j < maLen; j++)
          alma += bars[i - maLen + 1 + j].close * weights[j];
      }
      const zlmaSrc = i >= maLen ? 2 * close - bars[i - maLen].close : NaN;
      const zlma = s.zlma.step(zlmaSrc);
      const comboMA = (alma + zlma) / 2;
      s.comboMA[i] = comboMA;
      const rsi = s.rsi.step(close);
      s.rsiArr[i] = rsi;
      let rsiSmooth = NaN;
      if (i >= 10 - 1) {
        rsiSmooth = 0;
        for (let j = 0; j < 10; j++)
          rsiSmooth += s.rsiArr[i - 10 + 1 + j] * rsiWeights[j];
      }
      const rsiEma = s.rsiEma.step(rsi);
      const zRsi = s.zRsi.step(rsiSmooth);
      const priceDist = close - comboMA;
      const zPrice = s.zPrice.step(priceDist);
      const rawSlope = i >= cfg.slopeLen ? comboMA - s.comboMA[i - cfg.slopeLen] : NaN;
      const up = gt(rawSlope, 0);
      const emaR = s.emaR.step(up ? bullR : bearR);
      const emaG = s.emaG.step(up ? bullG : bearG);
      const emaB = s.emaB.step(up ? bullB : bearB);
      const maCoreColor = cfg.smoothGradient ? color.rgb(Math.trunc(emaR), Math.trunc(emaG), Math.trunc(emaB)) : gt(rawSlope, 0) ? BULL : lt(rawSlope, 0) ? BEAR : color.gray;
      const atr = s.atr.step(b.high, b.low, close);
      for (let k = 1; k <= 4; k++) {
        const on = layerOn[k - 1];
        const width = cfg.shadowBaseMult * k * atr;
        s.plots[2 * (k - 1)][i] = { time, value: on ? comboMA + width : NaN };
        s.plots[2 * (k - 1) + 1][i] = { time, value: on ? comboMA - width : NaN };
        s.fillColors[k - 1][i] = on ? String(color.new(maCoreColor, layerTransp[k - 1])) : "transparent";
      }
      s.plots[8][i] = { time, value: comboMA, color: maCoreColor };
      s.barColors[i] = { time, color: maCoreColor };
      let buyCond = false;
      let sellCond = false;
      if (i >= 1) {
        const prevClose = bars[i - 1].close;
        buyCond = cfg.showSignals && lt(zPrice, -cfg.priceZThresh) && lt(zRsi, -cfg.rsiZThresh) && lt(rsiEma, 40) && gt(close, prevClose);
        sellCond = cfg.showSignals && gt(zPrice, cfg.priceZThresh) && gt(zRsi, cfg.rsiZThresh) && gt(rsiEma, 60) && lt(close, prevClose);
        const strength = Math.abs(zPrice) + Math.abs(zRsi);
        const size = !cfg.useDynamicSize ? "small" : ge(strength, 6) ? "normal" : ge(strength, 4) ? "small" : lt(strength, 4) ? "tiny" : null;
        if (size !== null) {
          const k = !cfg.useDynamicSize ? 3 : size === "normal" ? 0 : size === "small" ? 1 : 2;
          if (buyCond) {
            s.markers.push({ time, position: "belowBar", shape: "labelUp", color: BULL, size, text: upText, textColor: "#000000", id: `shape${k}` });
          }
          if (sellCond) {
            s.markers.push({ time, position: "aboveBar", shape: "labelDown", color: BEAR, size, text: downText, textColor: color.white, id: `shape${4 + k}` });
          }
        }
      }
      s.flags[0][i] = buyCond;
      s.flags[1][i] = sellCond;
      if (buyCond)
        s.times[0].push(time);
      if (sellCond)
        s.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      const fills = [];
      for (let k = 1; k <= 4; k++) {
        const u = `plot${2 * (k - 1)}`;
        const l = `plot${2 * (k - 1) + 1}`;
        plots[u] = s.plots[2 * (k - 1)].slice();
        plots[l] = s.plots[2 * (k - 1) + 1].slice();
        fills.push({ plot1: u, plot2: l, colors: s.fillColors[k - 1].slice() });
      }
      plots.plot8 = s.plots[8].slice();
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills,
        markers: s.markers.slice(),
        barColors: cfg.useBarColor ? s.barColors.slice() : [],
        // alertcondition(buyCond, "Buy Alert") / alertcondition(sellCond, "Sell Alert")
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
  { id: "alert0", title: "Buy Alert", message: "Uptrick Buy Reversal Signal" },
  { id: "alert1", title: "Sell Alert", message: "Uptrick Sell Reversal Signal" }
];
var UptrickDynamicZScoreDeviation = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  createRun
};
export {
  UptrickDynamicZScoreDeviation,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
