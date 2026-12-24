import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ehlers-regime-dynamic-candles.ts
import { taStep, color, math } from "oakscriptjs";
var defaultInputs = {
  length: 7,
  gradientSmooth: 5,
  regimeThreshold: 3,
  trendSensitivity: 0.2,
  useVolume: true,
  trendUpBodyColor: "#00ab14",
  trendUpWickColor: "#00ab14",
  trendDownBodyColor: "#e1005a",
  trendDownWickColor: "#e1005a",
  choppyBodyColor: "#00d0ff",
  choppyWickColor: "#00d0ff",
  showBorder: true,
  borderColor: "#000000",
  borderTransp: 30,
  adaptiveTransp: true,
  baseTransp: 0
};
var inputConfig = [
  { id: "length", type: "int", title: "Cycle Length", defval: 7, min: 2 },
  { id: "gradientSmooth", type: "int", title: "Gradient Smoothness", defval: 5, min: 1, max: 10 },
  { id: "regimeThreshold", type: "float", title: "Trend Detection Threshold", defval: 3, min: 0.1, max: 10, step: 0.1 },
  { id: "trendSensitivity", type: "float", title: "Trend Sensitivity", defval: 0.2, min: 0.2, max: 10, step: 0.1 },
  { id: "useVolume", type: "bool", title: "Use Volume", defval: true },
  { id: "trendUpBodyColor", type: "color", title: "Bullish Body", defval: "#00ab14" },
  { id: "trendUpWickColor", type: "color", title: "Wick", defval: "#00ab14" },
  { id: "trendDownBodyColor", type: "color", title: "Bearish Body", defval: "#e1005a" },
  { id: "trendDownWickColor", type: "color", title: "Wick", defval: "#e1005a" },
  { id: "choppyBodyColor", type: "color", title: "Body", defval: "#00d0ff" },
  { id: "choppyWickColor", type: "color", title: "Wick", defval: "#00d0ff" },
  { id: "showBorder", type: "bool", title: "Show Candle Border", defval: true },
  { id: "borderColor", type: "color", title: "Border Color", defval: "#000000" },
  { id: "borderTransp", type: "int", title: "Transparency", defval: 30, min: 0, max: 100 },
  { id: "adaptiveTransp", type: "bool", title: "Adaptive Transparency", defval: true },
  { id: "baseTransp", type: "int", title: "Base Transparency", defval: 0, min: 0, max: 100 }
];
var plotConfig = [];
var plotCandleConfig = [
  { id: "candles", title: "Ehlers Regime Dynamic Candles" }
];
var metadata = {
  title: "Ehlers Regime Dynamic Candles",
  shortTitle: "Ehlers Regime Dynamic Candles",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var max = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
var min = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.min(a, b);
var nz = (x) => isNaN(x) ? 0 : x;
function superSmoothCoefs(len) {
  const a1 = math.exp(-math.pi * math.sqrt(2) / len);
  const b1 = 2 * a1 * math.cos(math.sqrt(2) * math.pi / len);
  const c2 = b1;
  const c3 = -a1 * a1;
  const c1 = 1 - c2 - c3;
  return [c1, c2, c3];
}
function autocorr(src, bar, lag, len) {
  const at = (j) => j >= 0 ? src[j] : NaN;
  let sum1 = 0;
  let sum2 = 0;
  let sum3 = 0;
  for (let i = 0; i <= len - 1; i++) {
    sum1 = sum1 + at(bar - i) * at(bar - i - lag);
    sum2 = sum2 + at(bar - i) * at(bar - i);
    sum3 = sum3 + at(bar - i - lag) * at(bar - i - lag);
  }
  return sum1 / math.sqrt(sum2 * sum3);
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.length;
  const [c1, c2, c3] = superSmoothCoefs(len);
  const smooth = (filt, i, src, s1) => {
    const f1 = i > 0 ? filt[i - 1] : NaN;
    const f2 = i > 1 ? filt[i - 2] : NaN;
    return c1 * (src + s1) / 2 + c2 * nz(f1) + c3 * nz(f2);
  };
  const fLen = len * 2;
  const borderCol = cfg.showBorder ? color.new(cfg.borderColor, cfg.borderTransp) : null;
  return {
    init() {
      const hi = taStep.highest();
      const lo = taStep.lowest();
      const volSma = cfg.useVolume ? taStep.sma() : null;
      const rank = cfg.useVolume ? taStep.percentrank(len * 3) : null;
      const weight = taStep.sma();
      const s = {
        hi,
        lo,
        volSma,
        rank,
        weight,
        c: [],
        o: [],
        h: [],
        l: [],
        candles: [],
        steps: [hi, lo, ...volSma ? [volSma] : [], ...rank ? [rank] : [], weight],
        vars: { value1Prev: NaN, value2Prev: NaN },
        lists: [],
        series: []
      };
      s.series = [s.c, s.o, s.h, s.l, s.candles];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const p = i > 0 ? bars[i - 1] : null;
      const v = s.vars;
      const c = smooth(s.c, i, b.close, p ? p.close : NaN);
      const o = smooth(s.o, i, b.open, p ? p.open : NaN);
      const h = smooth(s.h, i, b.high, p ? p.high : NaN);
      const l = smooth(s.l, i, b.low, p ? p.low : NaN);
      s.c[i] = c;
      s.o[i] = o;
      s.h[i] = h;
      s.l[i] = l;
      const regime = autocorr(s.c, i, 1, len * 2);
      const trending = autocorr(s.c, i, Math.trunc(len / 2), len * 4);
      const hi = s.hi.step(c, fLen);
      const lo = s.lo.step(c, fLen);
      let value1 = 0.66 * ((c - lo) / max(hi - lo, 1e-10) - 0.5) + 0.67 * nz(v.value1Prev);
      value1 = max(min(value1, 0.999), -0.999);
      const value2 = 0.5 * math.log((1 + value1) / max(1 - value1, 1e-10)) + 0.5 * nz(v.value2Prev);
      v.value1Prev = value1;
      v.value2Prev = value2;
      const fishVal = value2;
      let volumeStrength = 0.5;
      if (s.volSma && s.rank) {
        const vol = b.volume ?? NaN;
        const volRatio = vol / s.volSma.step(vol, len * 2);
        volumeStrength = min(s.rank.step(volRatio) / 100, 1);
      }
      const rawTrendStrength = (regime - (1 - cfg.regimeThreshold)) * trending;
      const scaledTrend = rawTrendStrength / cfg.trendSensitivity;
      const volumeAdjustedTrend = scaledTrend * (cfg.useVolume ? volumeStrength : 1);
      const tw = s.weight.step(min(1, max(0, volumeAdjustedTrend)), cfg.gradientSmooth);
      const isBullish = gt(c, o);
      const bodyColor = isBullish ? color.from_gradient(tw, 0, 1, cfg.choppyBodyColor, cfg.trendUpBodyColor) : color.from_gradient(tw, 0, 1, cfg.choppyBodyColor, cfg.trendDownBodyColor);
      const wickColor = isBullish ? color.from_gradient(tw, 0, 1, cfg.choppyWickColor, cfg.trendUpWickColor) : color.from_gradient(tw, 0, 1, cfg.choppyWickColor, cfg.trendDownWickColor);
      const af = Math.abs(fishVal);
      const bodyTransp = cfg.adaptiveTransp ? lt(af, 0.5) ? cfg.baseTransp + 20 : lt(af, 1) ? cfg.baseTransp : cfg.baseTransp - 20 : cfg.baseTransp;
      const wickTransp = bodyTransp + 10;
      s.candles[i] = {
        time: b.time,
        open: o,
        high: h,
        low: l,
        close: c,
        color: color.new(bodyColor, bodyTransp) ?? void 0,
        wickColor: color.new(wickColor, wickTransp) ?? void 0,
        borderColor: borderCol ?? "transparent"
      };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        plotCandles: { candles: s.candles.slice() }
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
var EhlersRegimeDynamicCandles = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, plotCandleConfig };
export {
  EhlersRegimeDynamicCandles,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
