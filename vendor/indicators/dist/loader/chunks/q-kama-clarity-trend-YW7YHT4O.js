import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/q-kama-clarity-trend.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  upTrendColor: "#17dfad",
  downTrendColor: "#dd326b",
  showShadow: true,
  lenGaussian: 4,
  sigma: 2,
  src: "close",
  lenKAMA: 45,
  lenATR: 14,
  multATR: 1.5,
  useSimpleTrend: false
};
var inputConfig = [
  { id: "upTrendColor", type: "color", title: "Uptrend Color", defval: "#17dfad" },
  { id: "downTrendColor", type: "color", title: "Downtrend Color", defval: "#dd326b" },
  { id: "showShadow", type: "bool", title: "Shadow Fill", defval: true },
  { id: "lenGaussian", type: "int", title: "Gaussian Length", defval: 4 },
  { id: "sigma", type: "float", title: "Gaussian Sigma", defval: 2 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "lenKAMA", type: "int", title: "KAMA Length", defval: 45 },
  { id: "lenATR", type: "int", title: "ATR Length", defval: 14 },
  { id: "multATR", type: "float", title: "ATR Multiplier", defval: 1.5 },
  { id: "useSimpleTrend", type: "bool", title: "Use Price Cross KAMA for Trend", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "KAMA Trend Line", color: "#17dfad", lineWidth: 2, style: "linebr" },
  { id: "plot1", title: "Hidden Price Plot", color: "#2962FF", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Q KAMA Clarity Trend ",
  shortTitle: "Q KAMA Clarity Trend ",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS) && !(b - a > EPS);
var nz = (v, r = 0) => isNaN(v) ? r : v;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const gl = cfg.lenGaussian;
  const weights = [];
  for (let k = 0; k <= gl - 1; k++)
    weights.push(Math.exp(-0.5 * Math.pow((k - (gl - 1) / 2) / cfg.sigma, 2)));
  const L = cfg.lenKAMA;
  const fastSC = 2 / (2 + 1);
  const slowSC = 2 / (30 + 1);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const atr = taStep.atr(cfg.lenATR);
      const s = {
        atr,
        src: [],
        filt: [],
        change: [],
        kama: [],
        trend: [],
        kamaData: [],
        hl2Data: [],
        fillColors: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [atr],
        vars: { vol: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.src, s.filt, s.change, s.kama, s.trend, s.kamaData, s.hl2Data, s.fillColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const src = s.src;
      const filt = s.filt;
      const change = s.change;
      const kama = s.kama;
      const trend = s.trend;
      src[i] = value(b);
      let totalWeight = 0;
      let weightedSum = 0;
      for (let k = 0; k <= gl - 1; k++) {
        totalWeight += weights[k];
        weightedSum += (i - k >= 0 ? src[i - k] : NaN) * weights[k];
      }
      filt[i] = weightedSum / totalWeight;
      change[i] = i > 0 ? Math.abs(filt[i] - filt[i - 1]) : NaN;
      const vol = nz(s.vars.vol) + change[i] - nz(i - L >= 0 ? change[i - L] : NaN);
      s.vars.vol = vol;
      const direction = i - L >= 0 ? Math.abs(filt[i] - filt[i - L]) : NaN;
      const er = direction / (eq(vol, 0) ? 1 : vol);
      const sc = Math.pow(er * (fastSC - slowSC) + slowSC, 2);
      const prevK = i > 0 ? kama[i - 1] : NaN;
      kama[i] = nz(prevK + sc * (filt[i] - prevK));
      const atr = s.atr.step(b.high, b.low, b.close) * cfg.multATR;
      const c = b.close;
      const prev = i > 0 ? trend[i - 1] : 0;
      const upper = kama[i] + atr;
      const lower = kama[i] - atr;
      trend[i] = cfg.useSimpleTrend ? gt(c, kama[i]) ? 1 : lt(c, kama[i]) ? -1 : prev : gt(c, upper) ? 1 : lt(c, lower) ? -1 : prev;
      const tr = trend[i];
      const trendColor = tr === 1 ? cfg.upTrendColor : tr === -1 ? cfg.downTrendColor : color.gray;
      const up = i > 0 && tr !== trend[i - 1] && tr === 1;
      const down = i > 0 && tr !== trend[i - 1] && tr === -1;
      s.flags[0][i] = up;
      s.flags[1][i] = down;
      if (up)
        s.times[0].push(t);
      if (down)
        s.times[1].push(t);
      if (i > 0 && tr !== trend[i - 1]) {
        const col = tr === 1 ? cfg.upTrendColor : cfg.downTrendColor;
        s.markers.push({
          time: t,
          position: "atPriceMiddle",
          price: kama[i],
          shape: "circle",
          color: "transparent",
          text: "\u29BF",
          textColor: col,
          size: "tiny"
        });
        if (tr === 1) {
          s.markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: cfg.upTrendColor, size: "small" });
        }
        if (tr === -1) {
          s.markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: cfg.downTrendColor, size: "small" });
        }
      }
      s.kamaData[i] = { time: t, value: kama[i], color: trendColor };
      s.hl2Data[i] = { time: t, value: (b.high + b.low) / 2 };
      s.fillColors[i] = String(color.new(trendColor, cfg.showShadow ? 80 : 100));
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.kamaData.slice(), plot1: s.hl2Data.slice() },
        fills: [{ plot1: "plot0", plot2: "plot1", colors: s.fillColors.slice() }],
        markers: s.markers.slice(),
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
  { id: "alert0", title: "Uptrend Started", message: "Uptrend started on {{ticker}}" },
  { id: "alert1", title: "Downtrend Started", message: "Downtrend started on {{ticker}}" }
];
var QKamaClarityTrend = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  QKamaClarityTrend,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
