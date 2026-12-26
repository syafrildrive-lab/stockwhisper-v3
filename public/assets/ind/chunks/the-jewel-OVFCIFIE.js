import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/the-jewel.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  useEMAFilter: true,
  emaLength: 200,
  emaNormLookback: 100,
  rsiPeriod: 14,
  rsiBuyLevel: 55,
  rsiSellLevel: 45,
  stochKLength: 14,
  stochDLength: 3,
  stochSmoothK: 3,
  stochSmoothD: 3,
  useADXFilter: true,
  adxPeriod: 14,
  adxThreshold: 20,
  useCaution: true,
  rsiCautionHigh: 70,
  rsiCautionLow: 30,
  stochCautionHigh: 80,
  stochCautionLow: 20,
  buyColor: String(color.new(color.green, 65)),
  sellColor: String(color.new(color.red, 65)),
  cautionColor: String(color.new(color.yellow, 65)),
  plotStochKColor: color.aqua,
  plotStochDColor: color.blue,
  plotDIPlusColor: color.green,
  plotDIMinusColor: color.red,
  plotADXColor: color.white
};
var inputConfig = [
  { id: "useEMAFilter", type: "bool", title: "Use EMA Trend Filter?", defval: true },
  { id: "emaLength", type: "int", title: "EMA Trend Length", defval: 200 },
  { id: "emaNormLookback", type: "int", title: "EMA Normalization Lookback", defval: 100 },
  { id: "rsiPeriod", type: "int", title: "RSI Period", defval: 14 },
  { id: "rsiBuyLevel", type: "float", title: "RSI Buy Level", defval: 55 },
  { id: "rsiSellLevel", type: "float", title: "RSI Sell Level", defval: 45 },
  { id: "stochKLength", type: "int", title: "Stoch K Length", defval: 14 },
  { id: "stochDLength", type: "int", title: "Stoch D Length", defval: 3 },
  { id: "stochSmoothK", type: "int", title: "Stoch K Smoothing", defval: 3 },
  { id: "stochSmoothD", type: "int", title: "Stoch D Smoothing", defval: 3 },
  { id: "useADXFilter", type: "bool", title: "Use ADX Filter?", defval: true },
  { id: "adxPeriod", type: "int", title: "ADX Period", defval: 14 },
  { id: "adxThreshold", type: "int", title: "ADX Threshold", defval: 20 },
  { id: "useCaution", type: "bool", title: "Enable Caution Signals?", defval: true },
  { id: "rsiCautionHigh", type: "float", title: "RSI Overbought Level", defval: 70 },
  { id: "rsiCautionLow", type: "float", title: "RSI Oversold Level", defval: 30 },
  { id: "stochCautionHigh", type: "float", title: "Stoch Overbought Level", defval: 80 },
  { id: "stochCautionLow", type: "float", title: "Stoch Oversold Level", defval: 20 },
  { id: "buyColor", type: "color", title: "Buy BG Color", defval: String(color.new(color.green, 65)) },
  { id: "sellColor", type: "color", title: "Sell BG Color", defval: String(color.new(color.red, 65)) },
  { id: "cautionColor", type: "color", title: "Caution BG Color", defval: String(color.new(color.yellow, 65)) },
  { id: "plotStochKColor", type: "color", title: "StochK Plot Color", defval: color.aqua },
  { id: "plotStochDColor", type: "color", title: "StochD Plot Color", defval: color.blue },
  { id: "plotDIPlusColor", type: "color", title: "DI+ Plot Color", defval: color.green },
  { id: "plotDIMinusColor", type: "color", title: "DI- Plot Color", defval: color.red },
  { id: "plotADXColor", type: "color", title: "ADX Plot Color", defval: color.white }
];
var plotConfig = [
  { id: "plot0", title: "EMA Filter (Normalized 0\u2013100)", color: color.yellow, lineWidth: 2 },
  { id: "plot1", title: "StochK", color: color.aqua, lineWidth: 2 },
  { id: "plot2", title: "StochD", color: color.blue, lineWidth: 1 },
  { id: "plot3", title: "DI+", color: color.green, lineWidth: 1 },
  { id: "plot4", title: "DI-", color: color.red, lineWidth: 1 },
  { id: "plot5", title: "ADX", color: color.white, lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, title: "Zero Line", color: color.gray, linestyle: "dashed" },
  { id: "hline_max", price: 100, title: "Max Line", color: color.gray, linestyle: "dashed" }
];
var metadata = {
  title: "The Jewel",
  shortTitle: "The Jewel",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var WindowExtreme = class {
  constructor(lowest, length) {
    this.lowest = lowest;
    this.len = Math.trunc(length);
  }
  vals = [];
  ids = [];
  head = 0;
  /** Non-na values committed */
  kept = 0;
  bars = 0;
  pending = NaN;
  stepped = false;
  len;
  /** `b` (newer) replaces `a` in the queue: it is as extreme (the preferred zero is kept) */
  replaces(a, b) {
    if (this.lowest)
      return a > b || a === b && !(Object.is(a, -0) && Object.is(b, 0));
    return a < b || a === b && !(Object.is(a, 0) && Object.is(b, -0));
  }
  step(value) {
    this.stepped = true;
    this.pending = value;
    const own = Number.isFinite(value);
    const total = this.kept + (own ? 1 : 0);
    if (this.bars < this.len - 1 || total === 0)
      return NaN;
    const from = total - this.len;
    let h = this.head;
    while (h < this.ids.length && this.ids[h] < from)
      h++;
    if (h >= this.ids.length)
      return value;
    const q = this.vals[h];
    if (!own)
      return q;
    return this.lowest ? Math.min(q, value) : Math.max(q, value);
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.bars++;
    const v = this.pending;
    if (!Number.isFinite(v))
      return;
    const id = this.kept++;
    while (this.vals.length > this.head && this.replaces(this.vals[this.vals.length - 1], v)) {
      this.vals.pop();
      this.ids.pop();
    }
    this.vals.push(v);
    this.ids.push(id);
    while (this.ids[this.head] < this.kept - this.len)
      this.head++;
    if (this.head > 1024 && this.head * 2 > this.ids.length) {
      this.vals = this.vals.slice(this.head);
      this.ids = this.ids.slice(this.head);
      this.head = 0;
    }
  }
};
var WindowSum = class {
  values = [];
  p = new Float64Array(16);
  n = 0;
  q = new Float64Array(16);
  qn = 0;
  last = NaN;
  next = NaN;
  pending = NaN;
  stepped = false;
  len;
  constructor(length) {
    this.len = Math.floor(length);
  }
  /** Adds `x` to the partials of `q` exactly (Shewchuk) */
  add(x) {
    let q = this.q;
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
      this.q = q = grown;
    }
    q[i] = x;
    this.qn = i + 1;
  }
  /** The exact sum of the partials of `q` rounded once (round half to even) */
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
  step(value) {
    this.stepped = true;
    if (!(this.len >= 1)) {
      this.pending = NaN;
      this.next = NaN;
      return NaN;
    }
    if (value === void 0 || value === null || !Number.isFinite(value)) {
      this.pending = NaN;
      this.next = this.last;
      return this.last;
    }
    if (this.q.length < this.p.length)
      this.q = new Float64Array(this.p.length);
    this.q.set(this.p.subarray(0, this.n));
    this.qn = this.n;
    const count = this.values.length;
    if (count >= this.len)
      this.add(-this.values[count - this.len]);
    this.add(value);
    this.pending = value;
    this.next = count + 1 >= this.len ? this.round() : NaN;
    return this.next;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.last = this.next;
    if (Number.isNaN(this.pending))
      return;
    const p = this.p;
    this.p = this.q;
    this.n = this.qn;
    this.q = p;
    this.values.push(this.pending);
    if (this.values.length > this.len * 2 + 1024)
      this.values = this.values.slice(-this.len);
  }
};
var WindowSma = class extends WindowSum {
  div;
  constructor(length) {
    super(length);
    this.div = Math.floor(length);
  }
  step(value) {
    return super.step(value) / this.div;
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const s = {
        ema: taStep.ema(cfg.emaLength),
        emaMin: new WindowExtreme(true, cfg.emaNormLookback),
        emaMax: new WindowExtreme(false, cfg.emaNormLookback),
        rsi: taStep.rsi(cfg.rsiPeriod),
        stoch: taStep.stoch(cfg.stochKLength),
        stochDRaw: new WindowSma(cfg.stochDLength),
        stochKSmooth: new WindowSma(cfg.stochSmoothK),
        stochDSmooth: new WindowSma(cfg.stochSmoothD),
        stochKMin: new WindowExtreme(true, 50),
        stochKMax: new WindowExtreme(false, 50),
        stochDMin: new WindowExtreme(true, 50),
        stochDMax: new WindowExtreme(false, 50),
        smthTR: new WindowSma(cfg.adxPeriod),
        smthPlusDM: new WindowSma(cfg.adxPeriod),
        smthMinusDM: new WindowSma(cfg.adxPeriod),
        adx: new WindowSma(cfg.adxPeriod),
        crossUp: taStep.crossover(),
        crossDown: taStep.crossunder(),
        plots: Array.from({ length: 6 }, () => []),
        bgColors: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [
        s.ema,
        s.emaMin,
        s.emaMax,
        s.rsi,
        s.stoch,
        s.stochDRaw,
        s.stochKSmooth,
        s.stochDSmooth,
        s.stochKMin,
        s.stochKMax,
        s.stochDMin,
        s.stochDMax,
        s.smthTR,
        s.smthPlusDM,
        s.smthMinusDM,
        s.adx,
        s.crossUp,
        s.crossDown
      ];
      s.lists = [s.bgColors, ...s.times];
      s.series = [...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const c = b.close;
      const emaVal = s.ema.step(c);
      const emaMin = s.emaMin.step(emaVal);
      const emaMax = s.emaMax.step(emaVal);
      let emaRange = emaMax - emaMin;
      if (eq(emaRange, 0))
        emaRange = NaN;
      const emaNorm = 100 * (emaVal - emaMin) / emaRange;
      const rsiVal = s.rsi.step(c);
      const stochKRaw = s.stoch.step(c, b.high, b.low);
      const stochDRaw = s.stochDRaw.step(stochKRaw);
      const stochKSmooth = s.stochKSmooth.step(stochKRaw);
      const stochDSmooth = s.stochDSmooth.step(stochDRaw);
      const stochKMin = s.stochKMin.step(stochKSmooth);
      const stochKMax = s.stochKMax.step(stochKSmooth);
      const stochDMin = s.stochDMin.step(stochDSmooth);
      const stochDMax = s.stochDMax.step(stochDSmooth);
      const stochK = 100 * (stochKSmooth - stochKMin) / Math.max(stochKMax - stochKMin, 1);
      const stochD = 100 * (stochDSmooth - stochDMin) / Math.max(stochDMax - stochDMin, 1);
      const p = i > 0 ? bars[i - 1] : void 0;
      const upMove = p ? b.high - p.high : NaN;
      const downMove = p ? p.low - b.low : NaN;
      const plusDM = gt(upMove, downMove) && gt(upMove, 0) ? upMove : 0;
      const minusDM = gt(downMove, upMove) && gt(downMove, 0) ? downMove : 0;
      const trueRange = p ? Math.max(Math.max(b.high - b.low, Math.abs(b.high - p.close)), Math.abs(b.low - p.close)) : NaN;
      const smthTR = s.smthTR.step(trueRange);
      const smthPlusDM = s.smthPlusDM.step(plusDM);
      const smthMinusDM = s.smthMinusDM.step(minusDM);
      const diPlus = 100 * (smthPlusDM / smthTR);
      const diMinus = 100 * (smthMinusDM / smthTR);
      const dx = 100 * Math.abs(diPlus - diMinus) / Math.max(diPlus + diMinus, 1);
      const adxVal = s.adx.step(dx);
      const stochCrossUp = s.crossUp.step(stochK, stochD);
      const stochCrossDown = s.crossDown.step(stochK, stochD);
      const buySignalBasic = stochCrossUp && gt(rsiVal, cfg.rsiBuyLevel);
      const sellSignalBasic = stochCrossDown && lt(rsiVal, cfg.rsiSellLevel);
      const adxCondition = !cfg.useADXFilter || gt(adxVal, cfg.adxThreshold);
      const trendConditionBuy = !cfg.useEMAFilter || gt(c, emaVal);
      const trendConditionSell = !cfg.useEMAFilter || lt(c, emaVal);
      const finalBuySignal = buySignalBasic && adxCondition && trendConditionBuy;
      const finalSellSignal = sellSignalBasic && adxCondition && trendConditionSell;
      const cautionSignal = cfg.useCaution && (gt(rsiVal, cfg.rsiCautionHigh) && gt(stochK, cfg.stochCautionHigh) || lt(rsiVal, cfg.rsiCautionLow) && lt(stochK, cfg.stochCautionLow));
      const bg = finalBuySignal ? cfg.buyColor : finalSellSignal ? cfg.sellColor : cautionSignal ? cfg.cautionColor : null;
      if (bg !== null)
        s.bgColors.push({ time, color: bg });
      s.flags[0][i] = finalBuySignal;
      s.flags[1][i] = finalSellSignal;
      s.flags[2][i] = cautionSignal;
      if (finalBuySignal)
        s.times[0].push(time);
      if (finalSellSignal)
        s.times[1].push(time);
      if (cautionSignal)
        s.times[2].push(time);
      s.plots[0][i] = { time, value: fin(cfg.useEMAFilter ? emaNorm : NaN), color: color.yellow };
      s.plots[1][i] = { time, value: fin(stochK), color: cfg.plotStochKColor };
      s.plots[2][i] = { time, value: fin(stochD), color: cfg.plotStochDColor };
      s.plots[3][i] = { time, value: fin(diPlus), color: cfg.plotDIPlusColor };
      s.plots[4][i] = { time, value: fin(diMinus), color: cfg.plotDIMinusColor };
      s.plots[5][i] = { time, value: fin(adxVal), color: cfg.plotADXColor };
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        hlines: [
          { value: 0, options: { title: "Zero Line", color: color.gray, linestyle: "dashed" } },
          { value: 100, options: { title: "Max Line", color: color.gray, linestyle: "dashed" } }
        ],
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
  { id: "alert0", title: "Buy Signal", message: "Buy: Stoch cross up + RSI > level + (Optional ADX/EMA confirm)" },
  { id: "alert1", title: "Sell Signal", message: "Sell: Stoch cross down + RSI < level + (Optional ADX/EMA confirm)" },
  { id: "alert2", title: "Caution Signal", message: "Caution: RSI & Stoch both at extreme levels" }
];
var TheJewel = {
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
  TheJewel,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
