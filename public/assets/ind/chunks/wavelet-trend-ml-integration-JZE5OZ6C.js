import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/wavelet-trend-ml-integration.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  shortLength: 12,
  longLength: 23,
  smoothing: 8,
  lookback: 1e3,
  atrLength: 8,
  useWavelet: true,
  noiseReduction: true,
  wnMin: 1,
  wnMax: 2,
  enableAI: true,
  adaptivePeriod: 50,
  adaptationRate: 0.08,
  momentumPeriod: 29,
  volatilityPeriod: 45,
  trendStrengthPeriod: 35,
  oscillationPeriod: 35,
  velocityPeriod: 30,
  resistanceFactor: 3.2,
  resistancePeriod: 2,
  upperCol: "#00b35f",
  lowerCol: "#cf1059",
  showHLines: true,
  hlineColor: String(color.new(color.gray, 70)),
  hlineStyle: "Dashed"
};
var inputConfig = [
  { id: "shortLength", type: "int", title: "Short Scale Length", defval: 12 },
  { id: "longLength", type: "int", title: "Long Scale Length", defval: 23 },
  { id: "smoothing", type: "int", title: "Final Signal Smoothing", defval: 8 },
  { id: "lookback", type: "int", title: "Normalization Lookback", defval: 1e3, min: 1, max: 1e3, step: 1 },
  { id: "atrLength", type: "int", title: "ATR Length", defval: 8 },
  { id: "useWavelet", type: "bool", title: "Enable High-Pass Filter", defval: true },
  { id: "noiseReduction", type: "bool", title: "Enable Noise Reduction", defval: true },
  { id: "wnMin", type: "int", title: "NoiseR Min Length", defval: 1 },
  { id: "wnMax", type: "int", title: "NoiseR Max Length", defval: 2 },
  { id: "enableAI", type: "bool", title: "Enable Binary Classifier", defval: true },
  { id: "adaptivePeriod", type: "int", title: "Adaptive Normalization Period", defval: 50 },
  { id: "adaptationRate", type: "float", title: "Learning Rate", defval: 0.08, step: 0.01, max: 0.15 },
  { id: "momentumPeriod", type: "int", title: "Momentum Detector Length", defval: 29 },
  { id: "volatilityPeriod", type: "int", title: "Volatility Detector Length", defval: 45 },
  { id: "trendStrengthPeriod", type: "int", title: "Trend Strength Length", defval: 35 },
  { id: "oscillationPeriod", type: "int", title: "Oscillation Detector Length", defval: 35 },
  { id: "velocityPeriod", type: "int", title: "Price Velocity Length", defval: 30 },
  { id: "resistanceFactor", type: "float", title: "Dynamic Resistance Factor", defval: 3.2, step: 0.1 },
  { id: "resistancePeriod", type: "int", title: "Resistance Detection Period", defval: 2, step: 1 },
  { id: "upperCol", type: "color", title: "Up Color", defval: "#00b35f" },
  { id: "lowerCol", type: "color", title: "Down Color", defval: "#cf1059" },
  { id: "showHLines", type: "bool", title: "Show Horizontal Reference Lines", defval: true },
  { id: "hlineColor", type: "color", title: "Reference Line Color", defval: String(color.new(color.gray, 70)) },
  { id: "hlineStyle", type: "string", title: "Reference Line Style", defval: "Dashed", options: ["Solid", "Dashed", "Dotted"] }
];
var LEVELS = [
  ["Upper Extreme", 1, 1],
  ["Strong Bullish", 0.75, 1],
  ["Bullish Zone", 0.5, 1],
  ["Weak Bullish", 0.25, 1],
  ["Zero Line", 0, 2],
  ["Weak Bearish", -0.25, 1],
  ["Bearish Zone", -0.5, 1],
  ["Strong Bearish", -0.75, 1],
  ["Lower Extreme", -1, 1]
];
var plotConfig = [
  ...LEVELS.map(([title, , width], k) => ({ id: `plot${k}`, title, color: "#787B864D", lineWidth: width })),
  { id: "plot9", title: "Signal", color: "#00b35f", lineWidth: 1 },
  { id: "plot10", title: "Zero Line", color: "#00b35f", lineWidth: 2 }
];
var metadata = {
  title: "Trend Filter with Pattern Recognition",
  shortTitle: "Wavelet-Trend ML",
  overlay: false
};
var WindowExtreme = class {
  constructor(lowest, length) {
    this.lowest = lowest;
    this.len = Math.trunc(length);
    this.zero = lowest ? -0 : 0;
  }
  vals = [];
  ids = [];
  head = 0;
  /** Non-na values committed */
  kept = 0;
  bars = 0;
  /** Preferred zeros in the queue */
  zeros = 0;
  pending = NaN;
  stepped = false;
  len;
  zero;
  beats(a, b) {
    return this.lowest ? a < b : a > b;
  }
  step(value) {
    this.stepped = true;
    this.pending = value;
    const own = Number.isFinite(value);
    const total = this.kept + (own ? 1 : 0);
    if (this.bars < this.len - 1 || total === 0)
      return NaN;
    let h = this.head;
    let z = this.zeros;
    if (h < this.ids.length && this.ids[h] < total - this.len) {
      if (Object.is(this.vals[h], this.zero))
        z--;
      h++;
    }
    const has = h < this.ids.length;
    let best;
    if (own) {
      best = has && !this.beats(value, this.vals[h]) ? this.vals[h] : value;
      if (Object.is(value, this.zero))
        z++;
    } else {
      best = this.vals[h];
    }
    return best === 0 && z > 0 ? this.zero : best;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.bars++;
    const v = this.pending;
    if (!Number.isFinite(v))
      return;
    while (this.ids.length > this.head && this.beats(v, this.vals[this.vals.length - 1])) {
      if (Object.is(this.vals.pop(), this.zero))
        this.zeros--;
      this.ids.pop();
    }
    this.vals.push(v);
    this.ids.push(this.kept);
    if (Object.is(v, this.zero))
      this.zeros++;
    this.kept++;
    while (this.head < this.ids.length && this.ids[this.head] < this.kept - this.len) {
      if (Object.is(this.vals[this.head], this.zero))
        this.zeros--;
      this.head++;
    }
    if (this.head > 1024 && this.head * 2 > this.ids.length) {
      this.vals.splice(0, this.head);
      this.ids.splice(0, this.head);
      this.head = 0;
    }
  }
};
var CciWindow = class {
  mean = taStep.sma();
  values = [];
  last = 0;
  next = 0;
  pending = NaN;
  stepped = false;
  len;
  constructor(length) {
    this.len = Math.floor(length);
  }
  step(value) {
    this.stepped = true;
    this.next = this.last;
    this.pending = value;
    const len = this.len;
    const mean = this.mean.step(value, len);
    const h = this.values;
    const n = h.length;
    if (Number.isNaN(mean) || n < len - 1)
      return NaN;
    let sum = 0;
    for (let k = 0; k < len; k++)
      sum += Math.abs((k === 0 ? value : h[n - k]) - mean);
    const d = sum / len;
    if (Number.isNaN(d))
      return NaN;
    if (!(Math.abs(d) <= 1e-10))
      this.next = (value - mean) / (0.015 * d);
    return this.next;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.last = this.next;
    this.mean.commit();
    this.values.push(this.pending);
    if (this.values.length > this.len * 2 + 1024)
      this.values = this.values.slice(-this.len);
  }
};
var BarsExtreme = class {
  constructor(lowest, length) {
    this.lowest = lowest;
    this.len = Math.trunc(length);
  }
  vals = [];
  ids = [];
  bars = [];
  head = 0;
  kept = 0;
  count = 0;
  pending = NaN;
  stepped = false;
  len;
  /** a beats b or equals it (the newest wins) */
  wins(a, b) {
    return this.lowest ? a <= b : a >= b;
  }
  step(value) {
    this.stepped = true;
    this.pending = value;
    const i = this.count;
    const own = Number.isFinite(value);
    const total = this.kept + (own ? 1 : 0);
    if (i < this.len - 1 || total === 0)
      return NaN;
    let h = this.head;
    if (h < this.ids.length && this.ids[h] < total - this.len)
      h++;
    const has = h < this.ids.length;
    const bar = own && (!has || this.wins(value, this.vals[h])) ? i : this.bars[h];
    return -(i - bar);
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    const v = this.pending;
    const i = this.count++;
    if (!Number.isFinite(v))
      return;
    while (this.ids.length > this.head && this.wins(v, this.vals[this.vals.length - 1])) {
      this.vals.pop();
      this.ids.pop();
      this.bars.pop();
    }
    this.vals.push(v);
    this.ids.push(this.kept);
    this.bars.push(i);
    this.kept++;
    while (this.head < this.ids.length && this.ids[this.head] < this.kept - this.len)
      this.head++;
    if (this.head > 1024 && this.head * 2 > this.ids.length) {
      this.vals.splice(0, this.head);
      this.ids.splice(0, this.head);
      this.bars.splice(0, this.head);
      this.head = 0;
    }
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const nz = (v) => isNaN(v) ? 0 : v;
  const pi = 3.14159265359;
  const hpAlpha = (len) => (1 - Math.sin(2 * pi / len)) / Math.cos(2 * pi / len);
  const alphaShort = hpAlpha(cfg.shortLength);
  const alphaLong = hpAlpha(cfg.longLength);
  const scaleRatio = cfg.longLength / cfg.shortLength;
  const base = [1, 4, 1, 2, 5, 4];
  const bias = 1;
  const f = [0, 0, 0, 0, 0, 0];
  const zeroLineColor = String(color.new(cfg.hlineColor, 30));
  return {
    init() {
      const s = {
        atr: taStep.atr(cfg.atrLength),
        fastEma: taStep.ema(cfg.useWavelet ? 3 : cfg.shortLength),
        slowEma: taStep.ema(cfg.useWavelet ? 3 : cfg.longLength),
        emaMin: taStep.ema(cfg.wnMin),
        emaMax: taStep.ema(cfg.wnMax),
        absMax: new WindowExtreme(false, cfg.lookback),
        mean: taStep.sma(),
        dev: taStep.stdev(),
        rsi: taStep.rsi(cfg.momentumPeriod),
        cci: new CciWindow(cfg.volatilityPeriod),
        dmi: taStep.dmi(cfg.trendStrengthPeriod, 10),
        hb: new BarsExtreme(false, cfg.oscillationPeriod),
        lb: new BarsExtreme(true, cfg.oscillationPeriod),
        velFast: taStep.ema(cfg.velocityPeriod),
        velSlow: taStep.ema(cfg.velocityPeriod - 10),
        st: taStep.supertrend(cfg.resistanceFactor, cfg.resistancePeriod),
        mom: taStep.mom(14),
        smoothFinal: taStep.ema(cfg.smoothing),
        recentVol: taStep.stdev(),
        longVol: taStep.stdev(),
        cciArr: [],
        finalSignal: [],
        plots: Array.from({ length: 11 }, () => []),
        candles: [],
        fillColors: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        lists: [],
        series: [],
        vars: { hpShort: NaN, hpLong: NaN, adj: [0, 0, 0, 0, 0, 0] }
      };
      s.steps = [
        s.atr,
        s.fastEma,
        s.slowEma,
        s.emaMin,
        s.emaMax,
        s.absMax,
        s.mean,
        s.dev,
        s.rsi,
        s.cci,
        s.dmi,
        s.hb,
        s.lb,
        s.velFast,
        s.velSlow,
        s.st,
        s.mom,
        s.smoothFinal,
        s.recentVol,
        s.longVol
      ];
      s.lists = [s.markers, ...s.times];
      s.series = [s.cciArr, s.finalSignal, ...s.plots, s.candles, s.fillColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const close = b.close;
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const atr = s.atr.step(b.high, b.low, close);
      let fastC;
      let slowC;
      if (cfg.useWavelet) {
        const hpS = (1 - alphaShort / 2) * (close - prevClose) + (1 - alphaShort) * nz(v.hpShort);
        const hpL = (1 - alphaLong / 2) * (close - prevClose) + (1 - alphaLong) * nz(v.hpLong);
        v.hpShort = hpS;
        v.hpLong = hpL;
        fastC = s.fastEma.step(hpS);
        slowC = s.slowEma.step(hpL);
      } else {
        fastC = s.fastEma.step(close);
        slowC = s.slowEma.step(close);
      }
      const rawSignal = (fastC - slowC) * scaleRatio;
      const emaMin = s.emaMin.step(rawSignal);
      const emaMax = s.emaMax.step(rawSignal);
      const smoothed = cfg.noiseReduction ? (emaMin + emaMax) / 2 : rawSignal;
      const atrAdj = smoothed / (isNaN(atr) ? NaN : Math.max(atr * scaleRatio, 1e-3));
      const absMax = s.absMax.step(Math.abs(atrAdj));
      const filterNorm = Math.min(Math.max(atrAdj / (isNaN(absMax) ? NaN : Math.max(absMax, 1e-3)), -1), 1);
      const mean = s.mean.step(close, cfg.adaptivePeriod);
      const dev = s.dev.step(close, cfg.adaptivePeriod);
      const rsi = s.rsi.step(close);
      const cci = s.cci.step((b.high + b.low + b.close) / 3);
      s.cciArr[i] = cci;
      const [diPlus, diMinus] = s.dmi.step(b.high, b.low, close);
      const hb = s.hb.step(b.high);
      const lb = s.lb.step(b.low);
      const velFast = s.velFast.step(close);
      const velSlow = s.velSlow.step(close);
      const [, stDir] = s.st.step(b.high, b.low, close);
      const mom = s.mom.step(close);
      const std = (close - mean) / (isNaN(dev) ? NaN : Math.max(dev, 1e-4));
      const target = std > 0 ? 1 : 0;
      let fVol = 0.5;
      const cci1 = i > 0 ? s.cciArr[i - 1] : NaN;
      if (i > 0 && cci > 100 && cci1 <= 100)
        fVol = 1;
      if (i > 0 && cci < -100 && cci1 >= -100)
        fVol = 0;
      const osUp = (cfg.oscillationPeriod + hb) / cfg.oscillationPeriod * 100;
      const osDn = (cfg.oscillationPeriod + lb) / cfg.oscillationPeriod * 100;
      f[0] = rsi > 50 ? 1 : 0;
      f[1] = fVol;
      f[2] = diPlus > diMinus ? 1 : 0;
      f[3] = osUp > osDn ? 1 : 0;
      f[4] = velFast > velSlow ? 1 : 0;
      f[5] = stDir === -1 ? 1 : 0;
      let ai = 0;
      if (cfg.enableAI) {
        let sum = 0;
        for (let k = 0; k < 6; k++)
          sum = sum + (base[k] + v.adj[k]) * f[k];
        const input = bias + sum;
        const prediction = 1 / (1 + Math.exp(-input));
        const gradient = prediction - target;
        for (let k = 0; k < 6; k++)
          v.adj[k] -= cfg.adaptationRate * gradient * f[k];
        ai = (prediction - 0.5) * 2;
      }
      let rawFinal;
      if (cfg.useWavelet && cfg.enableAI)
        rawFinal = (filterNorm + ai) / 2;
      else if (cfg.useWavelet)
        rawFinal = filterNorm;
      else if (cfg.enableAI)
        rawFinal = ai;
      else
        rawFinal = mom / close;
      const smoothedFinal = s.smoothFinal.step(rawFinal);
      const recentVol = s.recentVol.step(smoothedFinal, cfg.lookback);
      const longVol = s.longVol.step(smoothedFinal, cfg.lookback * 2);
      const scale = recentVol / (isNaN(longVol) ? NaN : Math.max(longVol, 1e-4));
      const finalSignal = Math.min(Math.max(smoothedFinal * scale, -2), 2);
      s.finalSignal[i] = finalSignal;
      const t = b.time;
      const cond = cfg.hlineStyle === "Dashed" ? i % 4 <= 1 : cfg.hlineStyle === "Dotted" ? i % 2 === 0 : true;
      const refCol = cfg.showHLines && cond ? cfg.hlineColor : "transparent";
      const zeroCol = cfg.showHLines && cond ? zeroLineColor : "transparent";
      for (let k = 0; k < LEVELS.length; k++) {
        const level = LEVELS[k][1];
        s.plots[k][i] = { time: t, value: cfg.showHLines ? level : NaN, color: level === 0 ? zeroCol : refCol };
      }
      const trend = finalSignal >= 0 ? cfg.upperCol : cfg.lowerCol;
      s.plots[9][i] = { time: t, value: finalSignal, color: trend };
      s.plots[10][i] = { time: t, value: 0, color: trend };
      s.candles[i] = {
        time: t,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: trend,
        wickColor: trend,
        borderColor: trend,
        forceOverlay: true
      };
      s.fillColors[i] = String(color.new(trend, 70));
      const prev = i > 0 ? s.finalSignal[i - 1] : NaN;
      const bull = finalSignal > 0 && prev <= 0;
      const bear = finalSignal < 0 && prev >= 0;
      s.flags[0][i] = bull;
      s.flags[1][i] = bear;
      if (bull) {
        s.times[0].push(t);
        s.markers.push({
          time: t,
          position: "belowBar",
          shape: "labelUp",
          color: cfg.upperCol,
          text: "\uFE3F",
          textColor: color.white,
          size: "tiny",
          forceOverlay: true
        });
      }
      if (bear) {
        s.times[1].push(t);
        s.markers.push({
          time: t,
          position: "aboveBar",
          shape: "labelDown",
          color: cfg.lowerCol,
          text: "\uFE40",
          textColor: color.white,
          size: "tiny",
          forceOverlay: true
        });
      }
    },
    copyVars: (v) => ({ ...v, adj: v.adj.slice() }),
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      for (let k = 0; k <= 10; k++)
        plots[`plot${k}`] = s.plots[k].slice();
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        // fill(p1, p2, finalSignal, 0, na, color.new(trend_col, 70))
        fills: [{
          plot1: "plot9",
          plot2: "plot10",
          gradient: { topValue: s.finalSignal.slice(), bottomValue: new Array(n).fill(0), topColor: new Array(n).fill(null), bottomColor: s.fillColors.slice() }
        }],
        markers: s.markers.slice(),
        plotCandles: { signalCandles: s.candles.slice() },
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((fl) => n > 0 && fl[n - 1]))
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
  { id: "alert0", title: "Bullish Signal", message: "Bullish Signal Detected" },
  { id: "alert1", title: "Bearish Signal", message: "Bearish Signal Detected" }
];
var WaveletTrendMLIntegration = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  WaveletTrendMLIntegration,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
