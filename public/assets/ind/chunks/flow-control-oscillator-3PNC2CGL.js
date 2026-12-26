import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/flow-control-oscillator.ts
import { taStep, compare, color } from "oakscriptjs";
var defaultInputs = {
  mfiLen: 14,
  cmfLen: 20,
  src: "hlc3",
  weightMode: "Equal",
  customMFIWeight: 0.5,
  smoothType: "SMA",
  smoothLen: 3,
  signalType: "WMA",
  signalLen: 6,
  momentumLen: 3,
  useADX: true,
  adxLen: 14,
  adxSmooth: 14,
  showADX: false,
  FCOColor: color.white,
  signalColor: "#5b9cf6",
  bullMomentumColor: color.green,
  bearMomentumColor: color.red,
  useMomentumGradient: true,
  adxColor: color.yellow,
  showFCO: true,
  showSignal: true,
  showMomentum: true,
  showExtremeZones: true,
  useATRNorm: false
};
var inputConfig = [
  { id: "mfiLen", type: "int", title: "MFI Length", defval: 14, min: 1 },
  { id: "cmfLen", type: "int", title: "CMF Length", defval: 20, min: 1 },
  { id: "src", type: "source", title: "Price Source", defval: "hlc3" },
  { id: "weightMode", type: "string", title: "Weighting Mode", defval: "Equal", options: ["Equal", "MFI Heavy", "CMF Heavy", "Custom"] },
  { id: "customMFIWeight", type: "float", title: "Custom MFI Weight", defval: 0.5, min: 0, max: 1, step: 0.1 },
  { id: "smoothType", type: "string", title: "FCO Smoothing Type", defval: "SMA", options: ["SMA", "EMA", "WMA", "RMA", "TEMA", "DEMA", "VWMA"] },
  { id: "smoothLen", type: "int", title: "FCO Smoothing Length", defval: 3, min: 1, max: 20 },
  { id: "signalType", type: "string", title: "Signal Type", defval: "WMA", options: ["EMA", "WMA", "HMA", "TEMA", "DEMA", "VWMA"] },
  { id: "signalLen", type: "int", title: "Signal Line Length", defval: 6, min: 1 },
  { id: "momentumLen", type: "int", title: "Momentum Length", defval: 3, min: 1, max: 10 },
  { id: "useADX", type: "bool", title: "Use ADX for Momentum Strength", defval: true },
  { id: "adxLen", type: "int", title: "ADX Length", defval: 14, min: 1 },
  { id: "adxSmooth", type: "int", title: "ADX Smoothing", defval: 14, min: 1 },
  { id: "showADX", type: "bool", title: "Show ADX Line", defval: false },
  { id: "FCOColor", type: "color", title: "FCO Line Color", defval: color.white },
  { id: "signalColor", type: "color", title: "Signal Line Color", defval: "#5b9cf6" },
  { id: "bullMomentumColor", type: "color", title: "Bullish Momentum Color", defval: color.green },
  { id: "bearMomentumColor", type: "color", title: "Bearish Momentum Color", defval: color.red },
  { id: "useMomentumGradient", type: "bool", title: "Use Gradient for Momentum", defval: true },
  { id: "adxColor", type: "color", title: "ADX Line Color", defval: color.yellow },
  { id: "showFCO", type: "bool", title: "Show FCO Line", defval: true },
  { id: "showSignal", type: "bool", title: "Show Signal Line", defval: true },
  { id: "showMomentum", type: "bool", title: "Show Momentum Histogram", defval: true },
  { id: "showExtremeZones", type: "bool", title: "Show Extreme Zone Background", defval: true },
  { id: "useATRNorm", type: "bool", title: "Normalize Momentum by ATR", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "Momentum (ADX-Weighted)", color: color.green, lineWidth: 2, style: "columns" },
  { id: "plot1", title: "FCO (Control)", color: color.white, lineWidth: 2 },
  { id: "plot2", title: "Signal Line", color: "#5b9cf6", lineWidth: 2 },
  { id: "plot3", title: "ADX (Scaled)", color: String(color.new(color.yellow, 50)), lineWidth: 2 },
  { id: "plot4", title: "CMF", color: String(color.new(color.blue, 70)), lineWidth: 1, display: "none" },
  { id: "plot5", title: "MFI Scaled", color: String(color.new(color.orange, 70)), lineWidth: 1, display: "none" },
  { id: "plot6", title: "ADX Raw", color: String(color.new(color.yellow, 70)), lineWidth: 1, display: "none" }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, title: "Zero", color: color.gray, linestyle: "solid", linewidth: 1 },
  { id: "hline_upper", price: 0.7, title: "Upper", color: String(color.new(color.gray, 70)), linestyle: "dashed" },
  { id: "hline_lower", price: -0.7, title: "Lower", color: String(color.new(color.gray, 70)), linestyle: "dashed" },
  { id: "hline_xhigh", price: 1, title: "Extreme High", color: String(color.new(color.red, 80)), linestyle: "dashed" },
  { id: "hline_xlow", price: -1, title: "Extreme Low", color: String(color.new(color.green, 80)), linestyle: "dashed" }
];
var metadata = {
  title: "Flow Control Oscillator (FCO)",
  shortTitle: "FCO",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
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
var ExactMfi = class {
  upper;
  lower;
  prev = NaN;
  pending = NaN;
  count = 0;
  stepped = false;
  constructor(length) {
    this.upper = new ExactSum(length);
    this.lower = new ExactSum(length);
  }
  step(value, volume) {
    this.stepped = true;
    this.pending = value;
    const change = this.count === 0 ? NaN : value - this.prev;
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
    if (this.stepped) {
      this.stepped = false;
      this.prev = this.pending;
      this.count++;
    }
    this.upper.commit();
    this.lower.commit();
  }
};
function smoother(type, len) {
  if (type === "EMA") {
    const m2 = taStep.ema(len);
    return { step: (v) => m2.step(v), commit: () => m2.commit() };
  }
  if (type === "WMA") {
    const m2 = taStep.wma();
    return { step: (v) => m2.step(v, len), commit: () => m2.commit() };
  }
  if (type === "RMA") {
    const m2 = taStep.rma(len);
    return { step: (v) => m2.step(v), commit: () => m2.commit() };
  }
  if (type === "TEMA") {
    const e1 = taStep.ema(len), e2 = taStep.ema(len), e3 = taStep.ema(len);
    return {
      step: (v) => {
        const a = e1.step(v);
        const b = e2.step(a);
        const c = e3.step(b);
        return 3 * a - 3 * b + c;
      },
      commit: () => {
        e1.commit();
        e2.commit();
        e3.commit();
      }
    };
  }
  if (type === "DEMA") {
    const e1 = taStep.ema(len), e2 = taStep.ema(len);
    return {
      step: (v) => {
        const a = e1.step(v);
        return 2 * a - e2.step(a);
      },
      commit: () => {
        e1.commit();
        e2.commit();
      }
    };
  }
  if (type === "VWMA") {
    const m2 = taStep.vwma(len);
    return { step: (v, vol) => m2.step(v, vol), commit: () => m2.commit() };
  }
  const m = new ExactSum(len);
  const l = Math.floor(len);
  return { step: (v) => m.step(v) / l, commit: () => m.commit() };
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const mfiWeight = cfg.weightMode === "MFI Heavy" ? 0.7 : cfg.weightMode === "CMF Heavy" ? 0.3 : cfg.weightMode === "Custom" ? cfg.customMFIWeight : 0.5;
  const cmfWeight = 1 - mfiWeight;
  const bullFaint = String(color.new(cfg.bullMomentumColor, 60));
  const bullFull = String(color.new(cfg.bullMomentumColor, 0));
  const bearFull = String(color.new(cfg.bearMomentumColor, 0));
  const bearFaint = String(color.new(cfg.bearMomentumColor, 60));
  const bull20 = String(color.new(cfg.bullMomentumColor, 20));
  const bear20 = String(color.new(cfg.bearMomentumColor, 20));
  const momentumColor = (m) => {
    if (cfg.useMomentumGradient) {
      return gt(m, 0) ? color.from_gradient(m, 0, 0.3, bullFaint, bullFull) : color.from_gradient(m, -0.3, 0, bearFull, bearFaint);
    }
    return gt(m, 0) ? bull20 : bear20;
  };
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const adxLineColor = String(color.new(cfg.adxColor, 50));
  const cmfColor = String(color.new(color.blue, 70));
  const mfiColor = String(color.new(color.orange, 70));
  const adxRawColor = String(color.new(color.yellow, 70));
  const extremeColor = String(color.new(color.gray, 95));
  const weakColor = String(color.new(color.orange, 97));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      let signal;
      if (cfg.signalType === "HMA") {
        if (Math.floor(cfg.signalLen / 2) < 1) {
          throw new Error("Invalid value of the 'length' argument (0.0) in the 'wma' function. It must be > 0.");
        }
        const m = taStep.hma(cfg.signalLen);
        signal = { step: (v) => m.step(v), commit: () => m.commit() };
      } else {
        signal = smoother(cfg.signalType, cfg.signalLen);
      }
      const s = {
        mfi: new ExactMfi(cfg.mfiLen),
        adSum: new ExactSum(cfg.cmfLen),
        volSum: new ExactSum(cfg.cmfLen),
        smooth: cfg.smoothLen > 1 ? smoother(cfg.smoothType, cfg.smoothLen) : null,
        signal,
        dmi: taStep.dmi(cfg.adxLen, cfg.adxSmooth),
        change: taStep.change(cfg.momentumLen),
        atr: taStep.atr(14),
        fco: [],
        signalArr: [],
        momentum: [],
        plots: [[], [], [], [], [], [], []],
        bgColors: [],
        flags: Array.from({ length: 14 }, () => []),
        times: Array.from({ length: 14 }, () => []),
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.mfi, s.adSum, s.volSum, ...s.smooth ? [s.smooth] : [], s.signal, s.dmi, s.change, s.atr];
      s.lists = [s.bgColors, ...s.times];
      s.series = [s.fco, s.signalArr, s.momentum, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const { high, low, close } = b;
      const volume = b.volume ?? NaN;
      const mfi = (s.mfi.step(value(b), volume) - 50) / 50;
      const ad = eq(high, low) ? 0 : (2 * close - high - low) / (high - low) * volume;
      const cmf = s.adSum.step(ad) / s.volSum.step(volume);
      const fcoRaw = cfg.weightMode === "Equal" ? cmf + mfi : (cmf * cmfWeight + mfi * mfiWeight) * 2;
      const fco = s.smooth ? s.smooth.step(fcoRaw, volume) : fcoRaw;
      const signal = s.signal.step(fco, volume);
      const adx = s.dmi.step(high, low, close)[2] / 100;
      const momentumBase = s.change.step(fco);
      const atrNorm = s.atr.step(high, low, close);
      const adjusted = cfg.useATRNorm ? momentumBase / atrNorm : momentumBase;
      const momentum = cfg.useADX ? adjusted * (0.3 + adx * 0.7) : adjusted;
      s.fco[i] = fco;
      s.signalArr[i] = signal;
      s.momentum[i] = momentum;
      const t = b.time;
      const p = s.plots;
      p[0][i] = { time: t, value: cfg.showMomentum ? fin(momentum) : NaN, color: momentumColor(momentum) };
      p[1][i] = { time: t, value: cfg.showFCO ? fin(fco) : NaN, color: cfg.FCOColor };
      p[2][i] = { time: t, value: cfg.showSignal ? fin(signal) : NaN, color: cfg.signalColor };
      p[3][i] = { time: t, value: cfg.showADX ? fin(adx * 2 - 1) : NaN, color: adxLineColor };
      p[4][i] = { time: t, value: fin(cmf), color: cmfColor };
      p[5][i] = { time: t, value: fin(mfi), color: mfiColor };
      p[6][i] = { time: t, value: fin(adx), color: adxRawColor };
      if (cfg.showExtremeZones && gt(Math.abs(fco), 1))
        s.bgColors.push({ time: t, color: extremeColor, id: "bgcolor0" });
      if (cfg.useADX && lt(adx, 0.2))
        s.bgColors.push({ time: t, color: weakColor, id: "bgcolor1" });
      const pm = i > 0 ? s.momentum[i - 1] : NaN;
      const pf = i > 0 ? s.fco[i - 1] : NaN;
      const ps = i > 0 ? s.signalArr[i - 1] : NaN;
      const bullMomentum = momentum > 0 && pm <= 0;
      const bearMomentum = momentum < 0 && pm >= 0;
      const extremeHigh = gt(fco, 1);
      const extremeLow = lt(fco, -1);
      const fcoBullCross = fco > 0 && pf <= 0;
      const fcoBearCross = fco < 0 && pf >= 0;
      const strongTrend = gt(adx, 0.25);
      const fcoCrossOverSignal = fco > signal && pf <= ps;
      const fcoCrossUnderSignal = fco < signal && pf >= ps;
      const absPrev = i > 0 ? Math.abs(pm) : NaN;
      const momentumWeakening = lt(Math.abs(momentum), absPrev);
      const momentumGrowing = gt(Math.abs(momentum), absPrev);
      const f = s.flags;
      f[0][i] = extremeLow && fcoCrossOverSignal && momentumWeakening;
      f[1][i] = extremeHigh && fcoCrossUnderSignal && momentumWeakening;
      f[2][i] = fcoBullCross && gt(momentum, 0) && momentumGrowing && strongTrend;
      f[3][i] = fcoBearCross && lt(momentum, 0) && momentumGrowing && strongTrend;
      f[4][i] = fcoCrossOverSignal;
      f[5][i] = fcoCrossUnderSignal;
      f[6][i] = fcoBullCross && gt(signal, ps);
      f[7][i] = fcoBearCross && lt(signal, ps);
      f[8][i] = fcoBullCross;
      f[9][i] = fcoBearCross;
      f[10][i] = extremeHigh;
      f[11][i] = extremeLow;
      f[12][i] = bullMomentum && strongTrend;
      f[13][i] = bearMomentum && strongTrend;
      for (let k = 0; k < 14; k++)
        if (f[k][i])
          s.times[k].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice(),
          plot5: p[5].slice(),
          plot6: p[6].slice()
        },
        hlines: hlineConfig.map((h) => ({
          value: h.price,
          options: { title: h.title, color: h.color, linestyle: h.linestyle, linewidth: h.linewidth }
        })),
        bgColors: s.bgColors.slice(),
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
  { id: "alert0", title: "Bullish Reversal Setup", message: "REVERSAL: FCO crossing up from extreme oversold with weakening momentum!" },
  { id: "alert1", title: "Bearish Reversal Setup", message: "REVERSAL: FCO crossing down from extreme overbought with weakening momentum!" },
  { id: "alert2", title: "Strong Bullish Trend", message: "TREND: Buyers taking control with growing momentum and strong ADX!" },
  { id: "alert3", title: "Strong Bearish Trend", message: "TREND: Sellers taking control with growing momentum and strong ADX!" },
  { id: "alert4", title: "FCO Crossed Above Signal", message: "FCO crossed above Signal line - bullish momentum shift" },
  { id: "alert5", title: "FCO Crossed Below Signal", message: "FCO crossed below Signal line - bearish momentum shift" },
  { id: "alert6", title: "Confirmed Bullish Signal", message: "FCO crossed zero UP and Signal confirms - strong buy signal!" },
  { id: "alert7", title: "Confirmed Bearish Signal", message: "FCO crossed zero DOWN and Signal confirms - strong sell signal!" },
  { id: "alert8", title: "Buyers Take Control", message: "Buyers Now in Control!" },
  { id: "alert9", title: "Sellers Take Control", message: "Sellers Now in Control!" },
  { id: "alert10", title: "Extreme Overbought", message: "Buyers Exhausted - Watch for reversal!" },
  { id: "alert11", title: "Extreme Oversold", message: "Sellers Exhausted - Watch for reversal!" },
  { id: "alert12", title: "Strong Bullish Momentum", message: "Strong Buyers Gaining Strength!" },
  { id: "alert13", title: "Strong Bearish Momentum", message: "Strong Sellers Gaining Strength!" }
];
var FlowControlOscillator = {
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
  FlowControlOscillator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
