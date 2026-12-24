import {
  WindowExtreme,
  WindowSma,
  WindowSum,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/adaptive-convergence-divergence.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  maType: "ARSI",
  length: 12,
  slowLen: 26,
  signalLen: 9,
  usePPO: false,
  useWilders: false,
  bullishColor: "rgb(176, 190, 197)",
  bearishColor: "rgb(141, 110, 99)",
  fillTrans: 94,
  histTransUp: 25,
  histTransDown: 65
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close", inline: "src" },
  { id: "maType", type: "string", title: "MA Type", defval: "ARSI", options: ["ACMO", "ARSI", "FRMA", "VOLA"], inline: "src" },
  { id: "length", type: "int", title: "Length: Fast", defval: 12, inline: "len" },
  { id: "slowLen", type: "int", title: "Slow", defval: 26, inline: "len" },
  { id: "signalLen", type: "int", title: "Signal", defval: 9, inline: "len" },
  { id: "usePPO", type: "bool", title: "Use PPO (vs MACD)", defval: false },
  { id: "useWilders", type: "bool", title: "Use Wilder's (vs EMA) smoothing for signal line", defval: false },
  { id: "bullishColor", type: "color", title: "Bullish", defval: "rgb(176, 190, 197)", inline: "Clr" },
  { id: "bearishColor", type: "color", title: "Bearish", defval: "rgb(141, 110, 99)", inline: "Clr" },
  { id: "fillTrans", type: "int", title: "Fill Transparency", defval: 94, inline: "Clr" },
  { id: "histTransUp", type: "int", title: "Histogram Trans: Up", defval: 25, inline: "Clr1" },
  { id: "histTransDown", type: "int", title: "Down", defval: 65, inline: "Clr1" }
];
var plotConfig = [
  { id: "plot0", title: "ACD", color: "rgb(176, 190, 197)", lineWidth: 2 },
  { id: "plot1", title: "Signal", color: "rgb(176, 190, 197)", lineWidth: 1 },
  { id: "plot2", title: "Histogram", color: "rgb(176, 190, 197)", lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "Adaptive Convergence Divergence",
  shortTitle: "ACD",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var neZero = (x) => !isNaN(x) && Math.abs(x) > EPS;
var clampAlpha = (alpha) => isNaN(alpha) ? NaN : Math.max(0.01, Math.min(alpha, 1));
var getAlphaBase = (len) => 2 / (len + 1);
var AdaptiveMa = class {
  constructor(maType, len, halfAlpha) {
    this.maType = maType;
    this.len = len;
    this.halfAlpha = halfAlpha;
    this.initSma = new WindowSma(len);
    const steps = [this.initSma];
    if (maType === "ACMO") {
      this.up = new WindowSum(len);
      this.down = new WindowSum(len);
      steps.push(this.up, this.down);
    } else if (maType === "ARSI") {
      this.rsi = taStep.rsi(len);
      steps.push(this.rsi);
    } else {
      if (maType === "FRMA") {
        const half = Math.floor(len / 2);
        this.hiL = new WindowExtreme(false, len);
        this.loL = new WindowExtreme(true, len);
        this.hiS = new WindowExtreme(false, half);
        this.loS = new WindowExtreme(true, half);
        steps.push(this.hiL, this.loL, this.hiS, this.loS);
      } else {
        this.avgVol = new WindowSma(len);
        steps.push(this.avgVol);
      }
      this.normLo = new WindowExtreme(true, len);
      this.normHi = new WindowExtreme(false, len);
      steps.push(this.normLo, this.normHi);
    }
    this.steps = steps;
  }
  initSma;
  steps;
  // ACMO: ta.cmo(src, len) from math.sum of the up / down changes
  up = null;
  down = null;
  // ARSI
  rsi = null;
  // FRMA
  hiL = null;
  loL = null;
  hiS = null;
  loS = null;
  // VOLA
  avgVol = null;
  // normalize(x, len)
  normLo = null;
  normHi = null;
  /** src[1] and ma[1] */
  prevSrc = NaN;
  prev = NaN;
  nextSrc = NaN;
  next = NaN;
  /** normalize(x, len): (x - lowest) / (highest - lowest); 0.5 when the range is 0 or na */
  normalize(x) {
    const lo = this.normLo.step(x);
    const hi = this.normHi.step(x);
    const fullRange = hi - lo;
    return neZero(fullRange) ? (x - lo) / fullRange : 0.5;
  }
  step(src, volume) {
    const len = this.len;
    let alpha;
    if (this.maType === "ACMO") {
      const mom = src - this.prevSrc;
      const sm1 = this.up.step(mom >= 0 ? mom : 0);
      const sm2 = this.down.step(mom >= 0 ? 0 : -mom);
      const cmo = 100 * (sm1 - sm2) / (sm1 + sm2);
      alpha = clampAlpha(getAlphaBase(len) * Math.abs(cmo / 100));
    } else if (this.maType === "ARSI") {
      const rsi = this.rsi.step(src);
      alpha = clampAlpha(getAlphaBase(len) * (Math.abs(rsi - 50) / 50));
    } else if (this.maType === "FRMA") {
      const rangeLong = this.hiL.step(src) - this.loL.step(src);
      const rangeShort = (this.hiS.step(src) - this.loS.step(src)) * 2;
      const roughness = neZero(rangeLong) ? rangeShort / rangeLong : 1;
      alpha = clampAlpha(getAlphaBase(len) * this.normalize(roughness));
    } else {
      const avgVol = this.avgVol.step(volume);
      const volRatio = neZero(avgVol) ? volume / avgVol - 1 : 0;
      alpha = clampAlpha(getAlphaBase(len) * this.normalize(volRatio));
    }
    if (this.halfAlpha)
      alpha = alpha / 2;
    const initSMA = this.initSma.step(src);
    const base = isNaN(this.prev) ? initSMA : this.prev;
    const ma = alpha * src + (1 - alpha) * base;
    this.nextSrc = src;
    this.next = ma;
    return ma;
  }
  commit() {
    for (const m of this.steps)
      m.commit();
    this.prevSrc = this.nextSrc;
    this.prev = this.next;
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const fast = new AdaptiveMa(cfg.maType, cfg.length, false);
      const slow = new AdaptiveMa(cfg.maType, cfg.slowLen, true);
      const sig = cfg.useWilders ? taStep.rma(cfg.signalLen) : taStep.ema(cfg.signalLen);
      const s = {
        fast,
        slow,
        sig,
        osc: [],
        signal: [],
        hist: [],
        plot0: [],
        plot1: [],
        plot2: [],
        fillColors: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [fast, slow, sig],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.osc, s.signal, s.hist, s.plot0, s.plot1, s.plot2, s.fillColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const volume = b.volume ?? NaN;
      const ma = s.fast.step(value(b), volume);
      const fama = s.slow.step(ma, volume);
      const osc = cfg.usePPO ? (ma - fama) / fama * 100 : ma - fama;
      const signal = s.sig.step(osc);
      const hist = osc - signal;
      s.osc[i] = osc;
      s.signal[i] = signal;
      s.hist[i] = hist;
      const trendColor = gt(osc, signal) ? cfg.bullishColor : cfg.bearishColor;
      s.plot0[i] = { time: b.time, value: fin(osc), color: trendColor };
      s.plot1[i] = { time: b.time, value: fin(signal), color: trendColor };
      s.plot2[i] = {
        time: b.time,
        value: fin(hist),
        color: String(color.new(trendColor, i > 0 && lt(s.hist[i - 1], hist) ? cfg.histTransUp : cfg.histTransDown))
      };
      s.fillColors[i] = String(color.new(trendColor, cfg.fillTrans));
      const po = i > 0 ? s.osc[i - 1] : NaN;
      const ps = i > 0 ? s.signal[i - 1] : NaN;
      const co = osc > signal && po <= ps;
      const cu = osc < signal && po >= ps;
      const either = co || cu;
      s.flags[0][i] = co;
      s.flags[1][i] = cu;
      s.flags[2][i] = either;
      if (co)
        s.times[0].push(b.time);
      if (cu)
        s.times[1].push(b.time);
      if (either)
        s.times[2].push(b.time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        fills: [{ plot1: "plot0", plot2: "plot1", colors: s.fillColors.slice() }],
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
  { id: "alert0", title: "Bullish \u{1F402}", message: "Alert Fired!" },
  { id: "alert1", title: "Bearish \u{1F43B}", message: "Alert Fired!" },
  { id: "alert2", title: "\u{1F402} Bulls \u2694\uFE0F Bears \u{1F43B}", message: "Alert Fired!" }
];
var AdaptiveConvergenceDivergence = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  AdaptiveConvergenceDivergence,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
