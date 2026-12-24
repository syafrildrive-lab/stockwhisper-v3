import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/nlms-volatility-trail.ts
import { taStep, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "NLMS ATR Bullish", message: "NLMS ATR Trend turned bullish on {{ticker}}" },
  { id: "alert1", title: "NLMS ATR Bearish", message: "NLMS ATR Trend turned bearish on {{ticker}}" }
];
var defaultInputs = {
  src: "close",
  taps: 72,
  mu: 0.195,
  eps: 0.6,
  periodAtr: 14,
  factorAtr: 1.7,
  longCol: "#00ff00",
  shortCol: "#ff0000",
  showFill: true,
  showGlow: true
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "taps", type: "int", title: "Filter Taps (M)", defval: 72, min: 2, max: 200 },
  { id: "mu", type: "float", title: "Step Size (\u03BC)", defval: 0.195, min: 1e-3, max: 1.5, step: 1e-3 },
  { id: "eps", type: "float", title: "Regularization (\u03B5)", defval: 0.6, min: 0, step: 0.1 },
  { id: "periodAtr", type: "int", title: "Period", defval: 14 },
  { id: "factorAtr", type: "float", title: "Factor", defval: 1.7, step: 0.01 },
  { id: "longCol", type: "color", title: "Long Color", defval: "#00ff00" },
  { id: "shortCol", type: "color", title: "Short Color", defval: "#ff0000" },
  { id: "showFill", type: "bool", title: "Gradient Fill", defval: true },
  { id: "showGlow", type: "bool", title: "Trail Glow", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Trail Ref", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot1", title: "Price Ref", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot2", title: "Glow Lower Ref", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot3", title: "Glow Upper Ref", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot4", title: "NLMS ATR", color: "#00ff00", lineWidth: 3 }
];
var metadata = {
  title: "NLMS Volatility Trail [BackQuant]",
  shortTitle: "NLMS Volatility Trail [BackQuant]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const M = cfg.taps;
  const bullTop = String(color.new(cfg.longCol, 90));
  const bullBottom = String(color.new(cfg.longCol, 20));
  const bearTop = String(color.new(cfg.shortCol, 20));
  const bearBottom = String(color.new(cfg.shortCol, 90));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        atr: taStep.atr(cfg.periodAtr),
        glowAtr: taStep.atr(14),
        src: [],
        trail: [],
        plots: Array.from({ length: 5 }, () => []),
        grad: Array.from({ length: 8 }, () => []),
        glowColors: [],
        candles: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { w: new Array(M).fill(1 / M), col: "transparent", trendDir: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.atr, s.glowAtr];
      s.lists = s.times;
      s.series = [s.src, s.trail, ...s.plots, ...s.grad, s.glowColors, s.candles, ...s.flags];
      return s;
    },
    bar(s, b, bars) {
      const bar = bars[b];
      const time = bar.time;
      const v = s.vars;
      const src = s.src;
      src[b] = value(bar);
      let raw = NaN;
      if (b >= M) {
        const w = v.w;
        let pred = 0;
        let power = 0;
        for (let i = 0; i < M; i++) {
          const xi = src[b - i - 1];
          pred += w[i] * xi;
          power += xi * xi;
        }
        const err = src[b] - pred;
        const k = cfg.mu / (cfg.eps + power);
        for (let i = 0; i < M; i++)
          w[i] = w[i] + k * err * src[b - i - 1];
        raw = pred;
      }
      const atr = s.atr.step(bar.high, bar.low, bar.close);
      const tr = atr * cfg.factorAtr;
      const trail = s.trail;
      let t = b > 0 && !isNaN(trail[b - 1]) ? trail[b - 1] : raw;
      const upper = raw + tr;
      const lower = raw - tr;
      if (gt(lower, t))
        t = lower;
      if (lt(upper, t))
        t = upper;
      trail[b] = t;
      const glowAtr = s.glowAtr.step(bar.high, bar.low, bar.close);
      const a1 = b > 0 ? trail[b - 1] : NaN;
      const a2 = b > 1 ? trail[b - 2] : NaN;
      const long = t > a1 && a1 <= a2;
      const short = t < a1 && a1 >= a2;
      if (long)
        v.col = cfg.longCol;
      else if (short)
        v.col = cfg.shortCol;
      if (long)
        v.trendDir = 1;
      else if (short)
        v.trendDir = -1;
      const lineColor = v.col;
      const trendCol = v.trendDir === 1 ? cfg.longCol : v.trendDir === -1 ? cfg.shortCol : color.gray;
      [long, short].forEach((f, k) => {
        s.flags[k][b] = f;
        if (f)
          s.times[k].push(time);
      });
      const close = bar.close;
      const glow = glowAtr * 0.06;
      const above = gt(close, t);
      const below = lt(close, t);
      const g = s.grad;
      g[0][b] = above ? close : t;
      g[1][b] = above ? t : close;
      g[2][b] = cfg.showFill && above ? bullTop : null;
      g[3][b] = cfg.showFill && above ? bullBottom : null;
      g[4][b] = below ? t : close;
      g[5][b] = below ? close : t;
      g[6][b] = cfg.showFill && below ? bearTop : null;
      g[7][b] = cfg.showFill && below ? bearBottom : null;
      s.glowColors[b] = cfg.showGlow ? String(color.new(trendCol, 55)) : "transparent";
      s.candles[b] = {
        time,
        open: bar.open,
        high: bar.high,
        low: bar.low,
        close: bar.close,
        color: trendCol,
        wickColor: trendCol,
        borderColor: trendCol
      };
      const p = s.plots;
      p[0][b] = { time, value: t };
      p[1][b] = { time, value: close };
      p[2][b] = { time, value: t - glow };
      p[3][b] = { time, value: t + glow };
      p[4][b] = { time, value: t, color: lineColor };
    },
    copyVars: (v) => ({ w: v.w.slice(), col: v.col, trendDir: v.trendDir }),
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      const g = s.grad;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice(), plot4: p[4].slice() },
        fills: [
          { plot1: "plot1", plot2: "plot0", options: { title: "Bull Fill" }, gradient: {
            topValue: g[0].slice(),
            bottomValue: g[1].slice(),
            topColor: g[2].slice(),
            bottomColor: g[3].slice()
          } },
          { plot1: "plot1", plot2: "plot0", options: { title: "Bear Fill" }, gradient: {
            topValue: g[4].slice(),
            bottomValue: g[5].slice(),
            topColor: g[6].slice(),
            bottomColor: g[7].slice()
          } },
          { plot1: "plot0", plot2: "plot2", options: { title: "Glow Lower" }, colors: s.glowColors.slice() },
          { plot1: "plot0", plot2: "plot3", options: { title: "Glow Upper" }, colors: s.glowColors.slice() }
        ],
        plotCandles: { trendCandles: s.candles.slice() },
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
var NlmsVolatilityTrail = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  NlmsVolatilityTrail,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
