import {
  WindowSma,
  WindowSum,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/tfo-adx-with-histogram-signal.ts
import { taStep, color, compare } from "oakscriptjs";
var defaultInputs = {
  mfiLen: 14,
  cmfLen: 20,
  src: "hlc3",
  smoothLen: 2,
  signalType: "WMA",
  signalLen: 3,
  adxLen: 10,
  diLen: 12
};
var inputConfig = [
  { id: "mfiLen", type: "int", title: "MFI Length", defval: 14, min: 1 },
  { id: "cmfLen", type: "int", title: "CMF Length", defval: 20, min: 1 },
  { id: "src", type: "source", title: "Price Source", defval: "hlc3" },
  { id: "smoothLen", type: "int", title: "TFO Smoothing", defval: 2, min: 1, max: 10 },
  { id: "signalType", type: "string", title: "Signal Type", defval: "WMA", options: ["EMA", "WMA", "HMA"] },
  { id: "signalLen", type: "int", title: "Signal Line Length", defval: 3, min: 1 },
  { id: "adxLen", type: "int", title: "ADX Smoothing (Shorter for Resp)", defval: 10, min: 1 },
  { id: "diLen", type: "int", title: "DI Length (Shorter for Resp)", defval: 12, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "TFO Histogram", color: String(color.new(color.green, 0)), lineWidth: 1, style: "columns" },
  { id: "plot1", title: "TFO Signal", color: "#5b9cf6", lineWidth: 2 },
  { id: "plot2", title: "TFO", color: String(color.new(color.white, 80)), lineWidth: 1, display: "none" },
  { id: "plot3", title: "ADX (scaled)", color: "#fdd835", lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, title: "Zero", color: color.gray, linestyle: "dashed" },
  { id: "hline_upper", price: 0.7, title: "Upper", color: String(color.new(color.gray, 70)), linestyle: "dashed" },
  { id: "hline_lower", price: -0.7, title: "Lower", color: String(color.new(color.gray, 70)), linestyle: "dashed" }
];
var metadata = {
  title: "TFO + ADX with Histogram & Signal",
  shortTitle: "TFO+ADX+Hist",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
var WindowMfi = class {
  upper;
  lower;
  prev = NaN;
  bars = 0;
  pending = NaN;
  stepped = false;
  constructor(length) {
    taStep.mfi(length);
    this.upper = new WindowSum(length);
    this.lower = new WindowSum(length);
  }
  step(value, volume) {
    this.stepped = true;
    this.pending = value;
    const change = this.bars === 0 ? NaN : value - this.prev;
    const flow = volume * value;
    const zero = (x) => Math.abs(x) <= 1e-10 ? 0 : x;
    const u = zero(this.upper.step(compare.le(change, 0) ? 0 : flow));
    const l = zero(this.lower.step(compare.ge(change, 0) ? 0 : flow));
    if (Number.isNaN(u) || Number.isNaN(l))
      return NaN;
    if (l === 0)
      return 100;
    const ratio = 1 + u / l;
    return ratio === 0 ? NaN : 100 - 100 / ratio;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.prev = this.pending;
    this.bars++;
    this.upper.commit();
    this.lower.commit();
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const green = String(color.new(color.green, 0));
  const red = String(color.new(color.red, 0));
  const tfoColor = String(color.new(color.white, 80));
  const extremeColor = String(color.new(color.gray, 95));
  const lt = (a, b) => b - a > EPS;
  const over = (v, w, pv, pw) => v > w && pv <= pw;
  const under = (v, w, pv, pw) => v < w && pv >= pw;
  const signalStep = () => {
    if (cfg.signalType === "WMA") {
      const m = taStep.wma();
      return { step: (v) => m.step(v, cfg.signalLen), commit: () => m.commit() };
    }
    if (cfg.signalType === "HMA") {
      if (Math.floor(cfg.signalLen / 2) < 1) {
        throw new Error("Error on bar 0: Invalid value of the 'length' argument (0.0) in the 'wma' function. It must be > 0.");
      }
      return taStep.hma(cfg.signalLen);
    }
    return taStep.ema(cfg.signalLen);
  };
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        mfi: new WindowMfi(cfg.mfiLen),
        adSum: new WindowSum(cfg.cmfLen),
        volSum: new WindowSum(cfg.cmfLen),
        smooth: cfg.smoothLen > 1 ? new WindowSma(cfg.smoothLen) : null,
        signal: signalStep(),
        up: taStep.change(),
        down: taStep.change(),
        tr: taStep.tr(false),
        trRma: taStep.rma(cfg.diLen),
        plusRma: taStep.rma(cfg.diLen),
        minusRma: taStep.rma(cfg.diLen),
        adxRma: taStep.rma(cfg.adxLen),
        tfo: [],
        hist: [],
        plots: [[], [], [], []],
        bgColors: [],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [],
        vars: { lastPlus: NaN, lastMinus: NaN },
        lists: [],
        series: []
      };
      s.steps = [
        s.mfi,
        s.adSum,
        s.volSum,
        ...s.smooth ? [s.smooth] : [],
        s.signal,
        s.up,
        s.down,
        s.tr,
        s.trRma,
        s.plusRma,
        s.minusRma,
        s.adxRma
      ];
      s.lists = [s.bgColors, ...s.times];
      s.series = [s.tfo, s.hist, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = s.vars;
      const volume = b.volume ?? NaN;
      const mfi = (s.mfi.step(value(b), volume) - 50) / 50;
      const ad = eq(b.high, b.low) ? 0 : (2 * b.close - b.high - b.low) / (b.high - b.low) * volume;
      const cmf = s.adSum.step(ad) / s.volSum.step(volume);
      const tfoRaw = cmf + mfi;
      const tfo = s.smooth ? s.smooth.step(tfoRaw) : tfoRaw;
      const signal = s.signal.step(tfo);
      const hist = tfo - signal;
      s.tfo[i] = tfo;
      s.hist[i] = hist;
      const up = s.up.step(b.high);
      const down = -s.down.step(b.low);
      const plusDM = isNaN(up) ? NaN : gt(up, down) && gt(up, 0) ? up : 0;
      const minusDM = isNaN(down) ? NaN : gt(down, up) && gt(down, 0) ? down : 0;
      const trRma = s.trRma.step(s.tr.step(b.high, b.low, b.close));
      const p = 100 * s.plusRma.step(plusDM) / trRma;
      const m = 100 * s.minusRma.step(minusDM) / trRma;
      if (!Number.isNaN(p))
        v.lastPlus = p;
      if (!Number.isNaN(m))
        v.lastMinus = m;
      const plus = v.lastPlus;
      const minus = v.lastMinus;
      const sumDM = plus + minus;
      const adxRaw = 100 * s.adxRma.step(Math.abs(plus - minus) / (eq(sumDM, 0) ? 1 : sumDM));
      const adxClipped = Math.max(-1.5, Math.min(1.5, (adxRaw - 25) / 25));
      const pl = s.plots;
      pl[0][i] = { time: t, value: fin(hist), color: ge(hist, 0) ? green : red };
      pl[1][i] = { time: t, value: fin(signal), color: "#5b9cf6" };
      pl[2][i] = { time: t, value: fin(tfo), color: tfoColor };
      pl[3][i] = { time: t, value: fin(adxClipped), color: "#fdd835" };
      if (gt(Math.abs(tfo), 1))
        s.bgColors.push({ time: t, color: extremeColor });
      const pHist = i > 0 ? s.hist[i - 1] ?? NaN : NaN;
      const pTfo = i > 0 ? s.tfo[i - 1] ?? NaN : NaN;
      const f = s.flags;
      f[0][i] = over(hist ?? NaN, 0, pHist, i > 0 ? 0 : NaN);
      f[1][i] = under(hist ?? NaN, 0, pHist, i > 0 ? 0 : NaN);
      f[2][i] = under(tfo ?? NaN, 1, pTfo, i > 0 ? 1 : NaN) && gt(tfo, 1);
      f[3][i] = over(tfo ?? NaN, -1, pTfo, i > 0 ? -1 : NaN) && lt(tfo, -1);
      for (let k = 0; k < 4; k++)
        if (f[k][i])
          s.times[k].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      const pl = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: pl[0].slice(), plot1: pl[1].slice(), plot2: pl[2].slice(), plot3: pl[3].slice() },
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1])),
        hlines: hlineConfig.map((h) => ({ value: h.price, options: { title: h.title, color: h.color, linestyle: h.linestyle } })),
        bgColors: s.bgColors.slice()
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
  { id: "alert0", title: "Bullish Hist Cross", message: "TFO Hist Bullish Cross!" },
  { id: "alert1", title: "Bearish Hist Cross", message: "TFO Hist Bearish Cross!" },
  { id: "alert2", title: "Extreme High Alert", message: "TFO Extreme High - Potential Reversal!" },
  { id: "alert3", title: "Extreme Low Alert", message: "TFO Extreme Low - Potential Reversal!" }
];
var TfoAdxWithHistogramSignal = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  alertConditions
};
export {
  TfoAdxWithHistogramSignal,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
