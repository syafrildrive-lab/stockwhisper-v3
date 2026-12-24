import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/adaptive-alma-2-0.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  srcType: "Custom",
  useHa: true,
  minLen: 3,
  maxLen: 21,
  showExtra: true,
  medLen: 32,
  medOff: 0.8,
  medSig: 5,
  longLen: 128,
  longOff: 0.8,
  longSig: 5,
  minOff: 0.81,
  maxOff: 1,
  minSig: 2.6,
  maxSig: 6.9,
  atrSlowLen: 160,
  atrMasterMult: 0.645,
  sigOffset: -1,
  showBb: true,
  bbLen: 20,
  bbOffset: 0.8,
  bbSigma: 1,
  bbMult: 2
};
var G_SRC = "Source Settings";
var G_ALMA = "ALMA Adaptation";
var G_EXTRA = "Additional ALMA Averages";
var G_OPT = "Sigma/Offset Dynamics";
var G_EV = "Global Evasion Engine (Autonomic Gaussian)";
var G_SHIFT = "Signal Shift";
var G_BB = "BB-ALMA Settings";
var inputConfig = [
  { id: "srcType", type: "string", title: "Source Type", defval: "Custom", options: ["Close", "HL2", "HLC3", "OHLC4", "OCC3", "HLCC4", "Custom"], group: G_SRC },
  {
    id: "useHa",
    type: "bool",
    title: "Force Heikin-Ashi Calculations",
    defval: true,
    group: G_SRC,
    tooltip: "When ON, the Heikin-Ashi values are computed and used also on regular candles. When OFF, each candle type uses its own values."
  },
  {
    id: "minLen",
    type: "int",
    title: "Min. Length",
    defval: 3,
    min: 1,
    group: G_ALMA,
    tooltip: "Minimum window size for ALMA. Used during high-efficiency trend phases to reduce lag."
  },
  {
    id: "maxLen",
    type: "int",
    title: "Max. Length",
    defval: 21,
    max: 100,
    group: G_ALMA,
    tooltip: "Maximum window size for ALMA. Used during low-efficiency or noisy phases to increase smoothing."
  },
  { id: "showExtra", type: "bool", title: "Show Medium & Long ALMAs", defval: true, group: G_EXTRA },
  { id: "medLen", type: "int", title: "Medium Length", defval: 32, min: 1, group: G_EXTRA },
  { id: "medOff", type: "float", title: "Medium Offset", defval: 0.8, step: 0.025, group: G_EXTRA },
  { id: "medSig", type: "float", title: "Medium Sigma", defval: 5, step: 0.25, group: G_EXTRA },
  { id: "longLen", type: "int", title: "Long Length", defval: 128, min: 1, group: G_EXTRA },
  { id: "longOff", type: "float", title: "Long Offset", defval: 0.8, step: 0.025, group: G_EXTRA },
  { id: "longSig", type: "float", title: "Long Sigma", defval: 5, step: 0.25, group: G_EXTRA },
  { id: "minOff", type: "float", title: "Min. Offset", defval: 0.81, min: 0, max: 1, step: 5e-3, group: G_OPT },
  { id: "maxOff", type: "float", title: "Max. Offset", defval: 1, min: 0, max: 1, step: 5e-3, group: G_OPT },
  { id: "minSig", type: "float", title: "Min. Sigma", defval: 2.6, min: 0.25, step: 0.05, group: G_OPT },
  { id: "maxSig", type: "float", title: "Max. Sigma", defval: 6.9, min: 0.5, step: 0.05, group: G_OPT },
  { id: "atrSlowLen", type: "int", title: "Slow GK Volatility (Background)", defval: 160, min: 10, group: G_EV },
  { id: "atrMasterMult", type: "float", title: "Sensitivity", defval: 0.645, min: 0.1, step: 5e-3, group: G_EV },
  { id: "sigOffset", type: "int", title: "Arrows Offset (Shift)", defval: -1, min: -10, max: 10, group: G_SHIFT },
  { id: "showBb", type: "bool", title: "Show Bollinger Bands", defval: true, group: G_BB },
  { id: "bbLen", type: "int", title: "BB Length", defval: 20, min: 1, group: G_BB },
  { id: "bbOffset", type: "float", title: "BB ALMA Offset", defval: 0.8, min: 0, max: 1, step: 0.01, group: G_BB },
  { id: "bbSigma", type: "float", title: "BB ALMA Sigma", defval: 1, min: 0, group: G_BB },
  { id: "bbMult", type: "float", title: "BB Multiplier", defval: 2, min: 0.1, step: 0.1, group: G_BB }
];
var SRC_COL = String(color.new(color.white, 70));
var NOISE_COL = String(color.new(color.gray, 85));
var BASIS_COL = String(color.new(color.gray, 50));
var BAND_COL = String(color.new(color.teal, 50));
var UP_COL = "#3AFF17";
var DOWN_COL = "#FD1707";
var plotConfig = [
  { id: "plot0", title: "Source Line", color: SRC_COL, lineWidth: 1 },
  { id: "plot1", title: "Adaptive ALMA", color: color.gray, lineWidth: 3 },
  { id: "plot2", title: "Medium ALMA", color: "#00ff08", lineWidth: 2 },
  { id: "plot3", title: "Long ALMA", color: "#2196F3", lineWidth: 2 },
  { id: "plot4", title: "Noise Upper Band", color: NOISE_COL, lineWidth: 1 },
  { id: "plot5", title: "Noise Lower Band", color: NOISE_COL, lineWidth: 1 },
  { id: "plot6", title: "BB Basis", color: BASIS_COL, lineWidth: 1 },
  { id: "plot7", title: "BB Upper Band", color: BAND_COL, lineWidth: 1 },
  { id: "plot8", title: "BB Lower Band", color: BAND_COL, lineWidth: 1 }
];
var metadata = {
  title: "Adaptive ALMA",
  shortTitle: "Adaptive ALMA",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var nz = (x, y = 0) => Number.isFinite(x) ? x : y;
var max = (a, b) => Math.max(a, b);
var min = (a, b) => Math.min(a, b);
var fin = (x) => Number.isFinite(x) ? x : NaN;
var ExactSum = class {
  len;
  values = [];
  p = new Float64Array(64);
  pn = 0;
  q = new Float64Array(64);
  qn = 0;
  last = NaN;
  next = NaN;
  pending = NaN;
  stepped = false;
  constructor(length) {
    this.len = Math.floor(length);
  }
  add(x) {
    const q = this.q;
    const n = this.qn;
    let i = 0;
    for (let j = 0; j < n; j++) {
      let y = q[j];
      if (Math.abs(x) < Math.abs(y)) {
        const t = x;
        x = y;
        y = t;
      }
      const hi = x + y;
      const lo = y - (hi - x);
      if (lo !== 0)
        q[i++] = lo;
      x = hi;
    }
    if (i === q.length) {
      const grown = new Float64Array(q.length * 2);
      grown.set(q);
      this.q = grown;
    }
    this.q[i] = x;
    this.qn = i + 1;
  }
  round() {
    const p = this.q;
    let n = this.qn;
    if (n === 0)
      return 0;
    let hi = p[--n];
    while (n > 0) {
      const x = hi;
      const y = p[--n];
      hi = x + y;
      const lo = y - (hi - x);
      if (lo !== 0) {
        if (n > 0 && (lo < 0 && p[n - 1] < 0 || lo > 0 && p[n - 1] > 0)) {
          const y2 = lo * 2;
          const x2 = hi + y2;
          if (y2 === x2 - hi)
            hi = x2;
        }
        break;
      }
    }
    return hi;
  }
  /** The sum with `x` on this bar (an na value keeps the previous sum) */
  step(x) {
    const len = this.len;
    this.stepped = len >= 1;
    if (!this.stepped)
      return NaN;
    if (x === void 0 || x === null || !Number.isFinite(x)) {
      this.pending = NaN;
      this.next = this.last;
      return this.last;
    }
    if (this.q.length < this.p.length)
      this.q = new Float64Array(this.p.length);
    const p = this.p;
    const q = this.q;
    for (let k = 0; k < this.pn; k++)
      q[k] = p[k];
    this.qn = this.pn;
    const count = this.values.length;
    if (count >= len)
      this.add(-this.values[count - len]);
    this.add(x);
    this.pending = x;
    this.next = count + 1 >= len ? this.round() : NaN;
    return this.next;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.last = this.next;
    if (Number.isNaN(this.pending))
      return;
    this.values.push(this.pending);
    const p = this.p;
    this.p = this.q;
    this.pn = this.qn;
    this.q = p;
  }
};
var ExactStdev = class {
  len;
  sums;
  squares;
  constructor(length) {
    this.len = Math.floor(length);
    this.sums = new ExactSum(length);
    this.squares = new ExactSum(length);
  }
  step(value) {
    const len = this.len;
    const sum = this.sums.step(value);
    const sq = this.squares.step(value === void 0 || value === null || !Number.isFinite(value) ? NaN : value * value);
    if (len <= 0)
      return NaN;
    const mean = sum / len;
    const v = sq / len - mean * mean;
    return Number.isNaN(v) ? NaN : v > 0 ? Math.sqrt(v) : 0;
  }
  commit() {
    this.sums.commit();
    this.squares.commit();
  }
};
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
function almaAt(a, i, weights) {
  const length = weights.length;
  if (i < length - 1)
    return NaN;
  let almaValue = 0;
  for (let j = 0; j < length; j++)
    almaValue += a[i - length + 1 + j] * weights[j];
  return almaValue;
}
var ExactVwma = class {
  len;
  numerator;
  denominator;
  constructor(length) {
    this.len = Math.floor(length);
    this.numerator = new ExactSum(length);
    this.denominator = new ExactSum(length);
  }
  step(value, volume) {
    const num = this.numerator.step(value * volume) / this.len;
    const den = this.denominator.step(volume) / this.len;
    return den === 0 || Number.isNaN(den) ? NaN : num / den;
  }
  commit() {
    this.numerator.commit();
    this.denominator.commit();
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { minLen, maxLen } = cfg;
  const wMed = almaWeights(cfg.medLen, cfg.medOff, cfg.medSig);
  const wLong = almaWeights(cfg.longLen, cfg.longOff, cfg.longSig);
  const wGk = [];
  for (let len = 2; len <= 10; len++)
    wGk[len] = almaWeights(len, 0.8, 5);
  const w160 = almaWeights(160, 0.8, 5);
  const w5 = almaWeights(5, 0.8, 5);
  const wBb = almaWeights(cfg.bbLen, cfg.bbOffset, cfg.bbSigma);
  const gk = [];
  const noisyCol = String(color.new(color.aqua, 92));
  const quietCol = String(color.new(color.gray, 97));
  const bbFillCol = String(color.new(color.teal, cfg.showBb ? 95 : 100));
  return {
    init() {
      for (const [name, len] of [["vwma->sma", maxLen], ["alma", cfg.medLen], ["alma", cfg.longLen], ["alma", cfg.bbLen], ["vwma->sma", cfg.atrSlowLen]]) {
        if (Math.trunc(len) <= 0)
          throw new Error(`Invalid value of the 'length' argument (${Math.trunc(len)}) in the '${name}' function`);
      }
      const s = {
        vwChange: new ExactVwma(maxLen),
        baseAtrEv: new ExactVwma(cfg.atrSlowLen),
        vrSd: new ExactStdev(160),
        bbSd: new ExactStdev(cfg.bbLen),
        src: [],
        cGk: [],
        hl: [],
        volRatio: [],
        currentAlma: [],
        almaMedium: [],
        almaLong: [],
        plots: Array.from({ length: 9 }, () => []),
        noisyColors: [],
        events: [],
        steps: [],
        vars: {
          isNativeHa: true,
          haOpen: NaN,
          prevHaClose: NaN,
          trendState: 0,
          prevCloseAtCall: NaN,
          prevVolumeAtCall: NaN,
          prevAlmaAtElse: NaN,
          pS1: NaN,
          pL: NaN,
          pS2: NaN,
          pU: NaN
        },
        lists: [],
        series: []
      };
      s.steps = [s.vwChange, s.baseAtrEv, s.vrSd, s.bbSd];
      s.lists = [s.events];
      s.series = [s.src, s.cGk, s.hl, s.volRatio, s.currentAlma, s.almaMedium, s.almaLong, ...s.plots, s.noisyColors];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const volume = b.volume ?? NaN;
      if (i > 0) {
        const p2 = bars[i - 1];
        if (gt(Math.abs(b.open - (p2.open + p2.close) / 2), 1e-4))
          v.isNativeHa = false;
      }
      const applyHa = cfg.useHa && !v.isNativeHa;
      const haClose = (b.open + b.high + b.low + b.close) / 4;
      v.haOpen = isNaN(v.haOpen) ? (b.open + b.close) / 2 : (nz(v.haOpen) + nz(v.prevHaClose)) / 2;
      v.prevHaClose = haClose;
      const haOpen = v.haOpen;
      const haHigh = Math.max(b.high, Math.max(haOpen, haClose));
      const haLow = Math.min(b.low, Math.min(haOpen, haClose));
      const o = applyHa ? haOpen : b.open;
      const h = applyHa ? haHigh : b.high;
      const l = applyHa ? haLow : b.low;
      const c = applyHa ? haClose : b.close;
      let x;
      switch (cfg.srcType) {
        case "Close":
          x = c;
          break;
        case "HL2":
          x = (h + l) / 2;
          break;
        case "HLC3":
          x = (h + l + c) / 3;
          break;
        case "OHLC4":
          x = (o + h + l + c) / 4;
          break;
        case "HLCC4":
          x = (h + l + 2 * c) / 4;
          break;
        case "OCC3":
          x = (o + 2 * c) / 3;
          break;
        default:
          x = (o + 2 * h + 2 * l + 2 * c) / 7;
      }
      const src = s.src;
      src[i] = x;
      const absChange = i > 0 ? Math.abs(x - src[i - 1]) : NaN;
      const vwChange = s.vwChange.step(absChange, volume);
      const changeNet = Math.abs(x - nz(i - maxLen >= 0 ? src[i - maxLen] : NaN, x));
      const sumVol = max(vwChange * maxLen, 1e-6);
      const e = max(0, min(1, changeNet / sumVol));
      const currLen = Math.trunc(Math.round(max(minLen, min(maxLen, maxLen - e * (maxLen - minLen)))));
      const currOff = max(cfg.minOff, min(cfg.maxOff, cfg.minOff + e * (cfg.maxOff - cfg.minOff)));
      const currSig = max(cfg.minSig, min(cfg.maxSig, cfg.maxSig - e * (cfg.maxSig - cfg.minSig)));
      const len = max(2, currLen);
      const m = (1 - currOff) * (len - 1);
      const sg = len / currSig;
      const s2 = 2 * (sg * sg);
      let av = 0;
      let aw = 0;
      for (let k = 0; k <= len - 1; k++) {
        const diff = k - m;
        const weight2 = Math.exp(-(diff * diff) / s2);
        av += nz(i - k >= 0 ? src[i - k] : NaN) * weight2;
        aw += weight2;
      }
      const ca = av / Math.max(aw, 1e-10);
      s.currentAlma[i] = ca;
      const almaMedium = almaAt(src, i, wMed);
      const almaLong = almaAt(src, i, wLong);
      s.almaMedium[i] = almaMedium;
      s.almaLong[i] = almaLong;
      const logHl = Math.log(Math.max(h, 1e-10) / Math.max(l, 1e-10));
      const logCc = Math.log(Math.max(c, 1e-10) / Math.max(o, 1e-10));
      const gkVariance = 0.5 * Math.pow(logHl, 2) - (2 * Math.log(2) - 1) * Math.pow(logCc, 2);
      s.cGk[i] = Math.sqrt(Math.max(0, gkVariance)) * c;
      for (let gl = 2; gl <= 10; gl++)
        gk[gl] = almaAt(s.cGk, i, wGk[gl]);
      const gkSlow = almaAt(s.cGk, i, w160);
      const idx = 10 - e * 8;
      const intIdx = Math.trunc(Math.floor(max(2, min(9, idx))));
      const weight = max(0, min(1, idx - intIdx));
      const lowIdx = intIdx >= 2 && intIdx <= 8 ? intIdx : 9;
      const vLow = gk[lowIdx];
      const vHigh = gk[lowIdx + 1];
      const atrFast = nz(vLow + weight * (vHigh - vLow), gk[2]);
      const vr = nz(atrFast / max(gkSlow, 1e-10), 1);
      s.volRatio[i] = vr;
      const vrMean = almaAt(s.volRatio, i, w160);
      const sd = s.vrSd.step(vr);
      s.hl[i] = h - l;
      const almaHl = almaAt(s.hl, i, w5);
      const base = s.baseAtrEv.step(s.cGk[i], volume);
      const z = eq(sd, 0) ? 0 : (vr - vrMean) / sd;
      const ax = Math.abs(z) / 2;
      const ex = Math.exp(ax);
      const enx = Math.exp(-ax);
      const vrGaussScaled = max(0, min(1, (ex - enx) / max(ex + enx, 1e-10)));
      let isFrozen = eq(almaHl, 0);
      if (!isFrozen) {
        const chClose = c - v.prevCloseAtCall;
        v.prevCloseAtCall = c;
        if (eq(chClose, 0)) {
          const chVolume = volume - v.prevVolumeAtCall;
          v.prevVolumeAtCall = volume;
          isFrozen = eq(chVolume, 0);
        }
      }
      const finalGaussScale = isFrozen ? 0 : vrGaussScaled;
      const visualNoiseTh = base * (0.3 + 20 * vr * 8e-3);
      const fSample = max(10, min(50, 20 * vr));
      const autoAtrM = 0.015 + Math.pow(fSample, 0.95) * 18e-4;
      const noiseLimit = base * (0.3 + fSample * 8e-3);
      const distToMean = Math.abs(c - ca);
      const adaptAlpha = lt(distToMean, noiseLimit) ? max(0.015, 0.2 - fSample * 3e-3) * (1 - distToMean / noiseLimit) : 0;
      const baseThreshold = (autoAtrM + adaptAlpha) * (1 + finalGaussScale);
      const dAtr = nz(base * baseThreshold * cfg.atrMasterMult);
      const isNoisyVis = lt(Math.abs(c - ca), visualNoiseTh);
      const prevTrend = v.trendState;
      const ch1 = i > 0 ? ca - s.currentAlma[i - 1] : NaN;
      if (gt(ch1, dAtr) && gt(c, ca)) {
        v.trendState = 1;
      } else {
        const ch2 = ca - v.prevAlmaAtElse;
        v.prevAlmaAtElse = ca;
        if (lt(ch2, -dAtr) && lt(c, ca))
          v.trendState = -1;
      }
      const trend = v.trendState;
      const buy = trend === 1 && prevTrend !== 1;
      const sell = trend === -1 && prevTrend !== -1;
      const bbBasis = almaAt(src, i, wBb);
      const bbSd = s.bbSd.step(x);
      const bbUpper = bbBasis + cfg.bbMult * bbSd;
      const bbLower = bbBasis - cfg.bbMult * bbSd;
      const crossover = x > bbLower && v.pS1 <= v.pL;
      const crossunder = x < bbUpper && v.pS2 >= v.pU;
      if (!isNaN(x) && !isNaN(bbLower)) {
        v.pS1 = x;
        v.pL = bbLower;
      }
      if (!isNaN(x) && !isNaN(bbUpper)) {
        v.pS2 = x;
        v.pU = bbUpper;
      }
      const t = b.time;
      const p = s.plots;
      const medUp = i > 0 && gt(almaMedium, s.almaMedium[i - 1]);
      const longUp = i > 0 && gt(almaLong, s.almaLong[i - 1]);
      p[0][i] = { time: t, value: fin(x) };
      p[1][i] = { time: t, value: fin(ca), color: trend === 1 ? UP_COL : trend === -1 ? DOWN_COL : color.gray };
      p[2][i] = { time: t, value: cfg.showExtra ? fin(almaMedium) : NaN, color: medUp ? "#00ff08" : "#ff0055" };
      p[3][i] = { time: t, value: cfg.showExtra ? fin(almaLong) : NaN, color: longUp ? "#2196F3" : "#9C27B0" };
      p[4][i] = { time: t, value: fin(ca + visualNoiseTh) };
      p[5][i] = { time: t, value: fin(ca - visualNoiseTh) };
      p[6][i] = { time: t, value: cfg.showBb ? fin(bbBasis) : NaN };
      p[7][i] = { time: t, value: cfg.showBb ? fin(bbUpper) : NaN };
      p[8][i] = { time: t, value: cfg.showBb ? fin(bbLower) : NaN };
      s.noisyColors[i] = isNoisyVis ? noisyCol : quietCol;
      if (i + cfg.sigOffset >= 0) {
        if (buy)
          s.events.push(i * 4);
        if (sell)
          s.events.push(i * 4 + 1);
        if (cfg.showBb && crossover)
          s.events.push(i * 4 + 2);
        if (cfg.showBb && crossunder)
          s.events.push(i * 4 + 3);
      }
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      let interval;
      const at = (i) => {
        const k = i + cfg.sigOffset;
        if (k >= n && interval === void 0)
          interval = barInterval(bars);
        return barTime(bars, k, interval);
      };
      const markers = [];
      for (const ev of s.events) {
        const i = Math.floor(ev / 4);
        switch (ev - i * 4) {
          case 0:
            markers.push({ time: at(i), position: "belowBar", shape: "triangleUp", color: color.lime, size: "small" });
            break;
          case 1:
            markers.push({ time: at(i), position: "aboveBar", shape: "triangleDown", color: color.red, size: "small" });
            break;
          case 2:
            markers.push({ time: at(i), position: "belowBar", shape: "circle", color: String(color.new(color.lime, 0)), size: "tiny" });
            break;
          default:
            markers.push({ time: at(i), position: "aboveBar", shape: "circle", color: String(color.new(color.red, 0)), size: "tiny" });
        }
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice(),
          plot5: p[5].slice(),
          plot6: p[6].slice(),
          plot7: p[7].slice(),
          plot8: p[8].slice()
        },
        fills: [
          { plot1: "plot4", plot2: "plot5", colors: s.noisyColors.slice() },
          { plot1: "plot7", plot2: "plot8", colors: new Array(n).fill(bbFillCol) }
        ],
        markers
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
var AdaptiveAlma20 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AdaptiveAlma20,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
