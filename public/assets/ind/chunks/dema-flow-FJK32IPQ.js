import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/dema-flow.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  demaLength: 23,
  hlFilterLength: 4,
  atrLength: 14,
  upperAtrMult: 2.1,
  lowerAtrMult: 1.5,
  showBands: true,
  showLabels: true
};
var inputConfig = [
  { id: "demaLength", type: "int", title: "DEMA Length", defval: 23, min: 5, max: 100 },
  { id: "hlFilterLength", type: "int", title: "HL Median Filter Length", defval: 4, min: 3, max: 15 },
  { id: "atrLength", type: "int", title: "ATR Length", defval: 14, min: 5, max: 50 },
  { id: "upperAtrMult", type: "float", title: "Upper ATR Multiplier", defval: 2.1, min: 0.5, max: 5, step: 0.1 },
  { id: "lowerAtrMult", type: "float", title: "Lower ATR Multiplier", defval: 1.5, min: 0.5, max: 5, step: 0.1 },
  { id: "showBands", type: "bool", title: "Show ATR Bands", defval: true },
  { id: "showLabels", type: "bool", title: "Show Trend Labels", defval: true }
];
var BULL = String(color.new("#00ff88", 0));
var BEAR = String(color.new("#ff0066", 0));
var NEUTRAL = String(color.new("#888888", 50));
var plotConfig = [
  { id: "plot0", title: "Smooth DEMA Trend", color: NEUTRAL, lineWidth: 2 }
];
var metadata = {
  title: "DEMA Flow [Alpha Extract]",
  shortTitle: "DEMA Flow [Alpha Extract]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.hlFilterLength;
  return {
    init() {
      const s = {
        ema1: taStep.ema(cfg.demaLength),
        ema2: taStep.ema(cfg.demaLength),
        atr: taStep.atr(cfg.atrLength),
        dema: [],
        trend: [],
        plot0: [],
        candles: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { median: NaN, trendSignal: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.ema1, s.ema2, s.atr];
      s.lists = s.times;
      s.series = [s.dema, s.trend, s.plot0, s.candles, s.barColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const ema1 = s.ema1.step(b.close);
      const ema2 = s.ema2.step(ema1);
      s.dema[i] = 2 * ema1 - ema2;
      if (i >= len - 1) {
        const w = [];
        for (let k = 0; k < len; k++)
          w.push(s.dema[i - k]);
        w.sort((a, b2) => isNaN(a) ? isNaN(b2) ? 0 : 1 : isNaN(b2) ? -1 : a - b2);
        const m = w.length;
        v.median = m % 2 === 1 ? w[Math.floor(m / 2)] : (w[m / 2 - 1] + w[m / 2]) / 2;
      }
      const smooth = v.median;
      const atr = s.atr.step(b.high, b.low, b.close);
      const upperBand = smooth + cfg.upperAtrMult * atr;
      const lowerBand = smooth - cfg.lowerAtrMult * atr;
      const c = b.close;
      if (gt(c, upperBand))
        v.trendSignal = 1;
      if (lt(c, lowerBand))
        v.trendSignal = -1;
      const trendSignal = v.trendSignal;
      s.trend[i] = trendSignal;
      const trendColor = trendSignal === 1 ? BULL : trendSignal === -1 ? BEAR : NEUTRAL;
      const t = b.time;
      s.plot0[i] = { time: t, value: smooth, color: trendColor };
      s.candles[i] = {
        time: t,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: trendColor,
        wickColor: trendColor,
        borderColor: trendColor,
        forceOverlay: true
      };
      s.barColors[i] = { time: t, color: trendColor };
      const prev = i > 0 ? s.trend[i - 1] : NaN;
      const flags = [trendSignal > 0 && prev <= 0, trendSignal < 0 && prev >= 0];
      for (let k = 0; k < 2; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(t);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        plotCandles: { demaTrendCandles: s.candles.slice() },
        barColors: s.barColors.slice(),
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
  { id: "alert0", title: "DEMA Trend Bullish", message: "DEMA Trend: Turned Bullish \u25B2" },
  { id: "alert1", title: "DEMA Trend Bearish", message: "DEMA Trend: Turned Bearish \u25BC" }
];
var DemaFlow = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  DemaFlow,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
