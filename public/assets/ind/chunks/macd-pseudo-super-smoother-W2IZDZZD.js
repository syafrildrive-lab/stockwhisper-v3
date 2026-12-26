import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/macd-pseudo-super-smoother.ts
import {
  color
} from "oakscriptjs";
var defaultInputs = {
  source: "close",
  fastLength: 12,
  slowLength: 26,
  signalLength: 9,
  oscillatorStyle: "Type 1",
  smoothingStyle: "Type 2"
};
var FILTER_TYPES = ["Type 1", "Type 2", "Type 3", "Type 4"];
var inputConfig = [
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "fastLength", type: "int", title: "Fast Length", defval: 12, min: 1 },
  { id: "slowLength", type: "int", title: "Slow Length", defval: 26, min: 2 },
  { id: "signalLength", type: "int", title: "Signal Smoothing", defval: 9, min: 1, max: 50 },
  { id: "oscillatorStyle", type: "string", title: "Oscillator MA Type", defval: "Type 1", options: FILTER_TYPES },
  { id: "smoothingStyle", type: "string", title: "Signal Line MA Type", defval: "Type 2", options: FILTER_TYPES }
];
var UP_STRONG = "#26A69A";
var UP_WEAK = "#B2DFDB";
var DOWN_WEAK = "#FFCDD2";
var DOWN_STRONG = "#FF5252";
var ZERO_LINE = String(color.new("#787B86", 50));
var plotConfig = [
  { id: "plot0", title: "Histogram", color: UP_STRONG, lineWidth: 1, style: "columns" },
  { id: "plot1", title: "MACD", color: "#2962FF", lineWidth: 1 },
  { id: "plot2", title: "Signal", color: "#FF6D00", lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, title: "Zero Line", color: ZERO_LINE, linestyle: "dashed" }
];
var metadata = {
  title: "MACD Pseudo Super Smoother [MACDPSS]",
  shortTitle: "MACD Pseudo Super Smoother [MACDPSS]",
  overlay: false
};
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var isNa = (x) => !Number.isFinite(x);
var fir1 = (x, length) => {
  const y = x + 1;
  const period = (length + 1) * 1.5;
  const arg = Math.sqrt(2) * Math.PI / period;
  const decay = Math.exp(-arg * y);
  return decay * y * Math.exp(-y / period);
};
var fir2 = (x, length) => {
  const y = x + 1;
  const period = (length + 1) * 2.5;
  const arg = Math.sqrt(2) * Math.PI / period;
  const decay = Math.exp(-arg * y);
  const cosTerm = Math.cos(arg * y);
  const sinTerm = Math.sin(arg * y);
  return decay * (cosTerm + sinTerm) * y * Math.exp(-y / length);
};
var fir3 = (x, length) => {
  const y = x + 1;
  const z = length * 1.25;
  return Math.sin(Math.PI / z * y) * Math.exp(-Math.abs(x - z / 4) / z * 2);
};
var fir4 = (x, length, shape, overshoot) => {
  const y = x / length;
  const phase = Math.PI / (10 / 3);
  const pi3 = Math.PI / 3;
  const sqrt = Math.pow(y, shape);
  const iSqrt = Math.pow(1 - y, shape);
  const startUp = !(y - 0.2 > EPS) ? Math.pow(Math.cos(1.5 * Math.PI * y - phase), 4 / 3) : 1;
  const speed = -Math.pow(Math.cos(0.5 * Math.PI * y - pi3), 12) * overshoot * sqrt * iSqrt;
  return iSqrt * startUp + speed;
};
var PseudoSuperSmoother = class {
  constructor(length, style, k) {
    this.k = k;
    this.avg = style === "Type 4";
    if (style === "Type 4") {
      this.weights = Array.from({ length }, (_v, i) => fir4(i, length, 1.5, 2.2));
    } else {
      const fir = style === "Type 1" ? fir1 : style === "Type 2" ? fir2 : fir3;
      this.weights = Array.from({ length: length * 3 }, (_v, i) => fir(i, length));
    }
  }
  /** The inputs and the filtered sources of the bars */
  input = [];
  src = [];
  weights;
  avg;
  step(firstNzs, t, value) {
    this.input[t] = value;
    const s = this.avg ? t > 0 ? (value + this.input[t - 1]) / 2 : NaN : value;
    const src = this.src;
    src[t] = s;
    let firstNz = firstNzs[this.k];
    if (isNa(firstNz) && !isNa(s))
      firstNzs[this.k] = firstNz = s;
    const weights = this.weights;
    let sum = 0;
    let weight = 0;
    for (let i = 0; i < weights.length; i++) {
      const w = weights[i];
      weight += w;
      const v = t - i >= 0 ? src[t - i] : NaN;
      sum += (isNa(v) ? firstNz : v) * w;
    }
    return sum / weight;
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.source);
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const le0 = (v) => !isNaN(v) && !(v > EPS);
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const fast = new PseudoSuperSmoother(cfg.fastLength, cfg.oscillatorStyle, 0);
      const slow = new PseudoSuperSmoother(cfg.slowLength, cfg.oscillatorStyle, 1);
      const sig = new PseudoSuperSmoother(cfg.signalLength, cfg.smoothingStyle, 2);
      const s = {
        fast,
        slow,
        sig,
        hist: [],
        plot0: [],
        plot1: [],
        plot2: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { firstNz: [NaN, NaN, NaN] },
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [fast.input, fast.src, slow.input, slow.src, sig.input, sig.src, s.hist, s.plot0, s.plot1, s.plot2, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const src = value(b);
      const nz = s.vars.firstNz;
      const macd = s.fast.step(nz, i, src) - s.slow.step(nz, i, src);
      const signal = s.sig.step(nz, i, macd);
      const h = macd - signal;
      s.hist[i] = h;
      const prev = i > 0 ? s.hist[i - 1] : NaN;
      const hNa = fin(h);
      const toFalling = i > 0 && ge(fin(prev), 0) && lt(hNa, 0);
      const toRising = i > 0 && le0(fin(prev)) && hNa > EPS;
      s.flags[0][i] = toFalling;
      s.flags[1][i] = toRising;
      if (toFalling)
        s.times[0].push(b.time);
      if (toRising)
        s.times[1].push(b.time);
      const rising = i > 0 && lt(prev, h);
      const c = ge(h, 0) ? rising ? UP_STRONG : UP_WEAK : rising ? DOWN_WEAK : DOWN_STRONG;
      s.plot0[i] = { time: b.time, value: hNa, color: c };
      s.plot1[i] = { time: b.time, value: fin(macd), color: "#2962FF" };
      s.plot2[i] = { time: b.time, value: fin(signal), color: "#FF6D00" };
    },
    copyVars: (v) => ({ firstNz: v.firstNz.slice() }),
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines: [{ value: 0, options: { title: "Zero Line", color: ZERO_LINE, linestyle: "dashed" } }],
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
  { id: "alert0", title: "Rising to falling", message: "The MACD histogram switched from a rising to falling state" },
  { id: "alert1", title: "Falling to rising", message: "The MACD histogram switched from a falling to rising state" }
];
var MacdPseudoSuperSmoother = {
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
  MacdPseudoSuperSmoother,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
