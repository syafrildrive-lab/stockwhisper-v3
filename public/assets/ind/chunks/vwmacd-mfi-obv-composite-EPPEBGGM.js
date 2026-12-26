import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/vwmacd-mfi-obv-composite.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastLength: 12,
  slowLength: 26,
  signalLength: 9,
  smaSignal: false,
  mfiLength: 14,
  mfiOb: 80,
  mfiOs: 20
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "MACD Fast Length", defval: 12, min: 1 },
  { id: "slowLength", type: "int", title: "MACD Slow Length", defval: 26, min: 1 },
  { id: "signalLength", type: "int", title: "MACD Signal Smoothing", defval: 9, min: 1 },
  { id: "smaSignal", type: "bool", title: "Simple MA (Signal Line)", defval: false },
  { id: "mfiLength", type: "int", title: "MFI Length", defval: 14, min: 1 },
  { id: "mfiOb", type: "int", title: "MFI Overbought", defval: 80, min: 50, max: 100 },
  { id: "mfiOs", type: "int", title: "MFI Oversold", defval: 20, min: 0, max: 50 }
];
var plotConfig = [
  { id: "plot0", title: "MFI", color: color.purple, lineWidth: 2 },
  { id: "plot1", title: "Combined", color: color.yellow, lineWidth: 2 },
  { id: "plot2", title: "OBV", color: color.white, lineWidth: 1 }
];
var metadata = {
  title: "MACD with MFI & OBV",
  shortTitle: "MACD-MFI-OBV",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var finite = (x) => Number.isFinite(x) ? x : NaN;
var WindowExtreme = class {
  constructor(length, lowest) {
    this.length = length;
    this.lowest = lowest;
  }
  vals = [];
  idx = [];
  head = 0;
  /** Finite values committed */
  count = 0;
  /** Bars committed */
  bars = 0;
  pending = NaN;
  stepped = false;
  /** `a` beats or replaces `b` at the back of the queue */
  beats(a, b) {
    if (this.lowest)
      return a < b || a === b && !(Object.is(b, -0) && Object.is(a, 0));
    return a > b || a === b && !(Object.is(b, 0) && Object.is(a, -0));
  }
  step(value) {
    this.stepped = true;
    this.pending = value;
    const own = Number.isFinite(value);
    if (this.bars < this.length - 1)
      return NaN;
    const first = this.count + (own ? 1 : 0) - this.length;
    let k = this.head;
    while (k < this.idx.length && this.idx[k] < first)
      k++;
    const kept = k < this.idx.length ? this.vals[k] : NaN;
    if (!own)
      return kept;
    if (Number.isNaN(kept))
      return value;
    return this.lowest ? Math.min(kept, value) : Math.max(kept, value);
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.bars++;
    const v = this.pending;
    if (!Number.isFinite(v))
      return;
    while (this.idx.length > this.head && this.beats(v, this.vals[this.vals.length - 1])) {
      this.vals.pop();
      this.idx.pop();
    }
    this.vals.push(v);
    this.idx.push(this.count);
    this.count++;
    while (this.idx[this.head] < this.count - this.length)
      this.head++;
    if (this.head > 1024) {
      this.vals = this.vals.slice(this.head);
      this.idx = this.idx.slice(this.head);
      this.head = 0;
    }
  }
};
var Partials = class {
  p = new Float64Array(32);
  n = 0;
  copyFrom(o) {
    if (this.p.length < o.p.length)
      this.p = new Float64Array(o.p.length);
    this.p.set(o.p.subarray(0, o.n));
    this.n = o.n;
  }
  add(x) {
    const p = this.p;
    const n = this.n;
    let i = 0;
    for (let j = 0; j < n; j++) {
      let y = p[j];
      if (Math.abs(x) < Math.abs(y)) {
        const t = x;
        x = y;
        y = t;
      }
      const hi = x + y;
      const lo = y - (hi - x);
      if (lo !== 0)
        p[i++] = lo;
      x = hi;
    }
    if (i === p.length) {
      const grown = new Float64Array(p.length * 2);
      grown.set(p);
      this.p = grown;
    }
    this.p[i] = x;
    this.n = i + 1;
  }
  /** The exact sum rounded once (round half to even) */
  round() {
    const p = this.p;
    let n = this.n;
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
};
var WindowSum = class {
  constructor(length) {
    this.length = length;
  }
  values = [];
  kept = new Partials();
  next = new Partials();
  last = NaN;
  pendingX = NaN;
  pendingSum = NaN;
  stepped = false;
  step(x) {
    this.stepped = true;
    this.pendingX = x;
    if (!Number.isFinite(x))
      return this.pendingSum = this.last;
    const q = this.next;
    q.copyFrom(this.kept);
    const count = this.values.length;
    if (count >= this.length)
      q.add(-this.values[count - this.length]);
    q.add(x);
    return this.pendingSum = count + 1 >= this.length ? q.round() : NaN;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.last = this.pendingSum;
    if (!Number.isFinite(this.pendingX))
      return;
    const k = this.kept;
    this.kept = this.next;
    this.next = k;
    this.values.push(this.pendingX);
    if (this.values.length > this.length + 4096)
      this.values = this.values.slice(-this.length);
  }
};
var VwmaSum = class {
  constructor(length) {
    this.length = length;
    this.num = new WindowSum(length);
    this.den = new WindowSum(length);
  }
  num;
  den;
  step(value, volume) {
    const num = this.num.step(value * volume) / this.length;
    const den = this.den.step(volume) / this.length;
    return den === 0 || Number.isNaN(den) ? NaN : num / den;
  }
  commit() {
    this.num.commit();
    this.den.commit();
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const bullBg = String(color.new(color.green, 90));
  const bearBg = String(color.new(color.red, 90));
  let fastMa;
  let slowMa;
  let sig;
  let mfiS;
  let obvS;
  let loObv;
  let hiObv;
  let loMacd;
  let hiMacd;
  return {
    init() {
      fastMa = new VwmaSum(Math.floor(cfg.fastLength));
      slowMa = new VwmaSum(Math.floor(cfg.slowLength));
      if (cfg.smaSignal) {
        const m = taStep.sma();
        sig = { step: (v) => m.step(v, cfg.signalLength), commit: () => m.commit() };
      } else {
        sig = taStep.ema(cfg.signalLength);
      }
      mfiS = taStep.mfi(cfg.mfiLength);
      obvS = taStep.obv();
      loObv = new WindowExtreme(100, true);
      hiObv = new WindowExtreme(100, false);
      loMacd = new WindowExtreme(100, true);
      hiMacd = new WindowExtreme(100, false);
      const s = {
        plot0: [],
        plot1: [],
        plot2: [],
        bgColors: [],
        steps: [fastMa, slowMa, sig, mfiS, obvS, loObv, hiObv, loMacd, hiMacd],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.bgColors];
      s.series = [s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const volume = b.volume ?? NaN;
      const macd = fastMa.step(b.close, volume) - slowMa.step(b.close, volume);
      const signal = sig.step(macd);
      const mfi = mfiS.step((b.high + b.low + b.close) / 3, volume);
      const obv = obvS.step(b.close, volume);
      const loO = loObv.step(obv);
      const normObv = 100 * (obv - loO) / (hiObv.step(obv) - loO);
      const loM = loMacd.step(macd);
      const normMacd = 100 * (macd - loM) / (hiMacd.step(macd) - loM);
      const combined = (normMacd + mfi + normObv) / 3;
      s.plot0[i] = { time, value: finite(mfi), color: color.purple };
      s.plot1[i] = { time, value: finite(combined), color: color.yellow };
      s.plot2[i] = { time, value: finite(normObv), color: color.white };
      s.bgColors.push({ time, color: gt(macd, signal) ? bullBg : bearBg });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines: [
          { value: 0, options: { title: "Zero Line", color: String(color.new("#787B86", 50)), linestyle: "dashed" } },
          { value: cfg.mfiOb, options: { title: "Overbought", color: String(color.new(color.red, 50)), linestyle: "dashed" } },
          { value: cfg.mfiOs, options: { title: "Oversold", color: String(color.new(color.green, 50)), linestyle: "dashed" } },
          { value: 20, options: { title: "MFI Oversold Line", color: String(color.new(color.green, 50)), linestyle: "dotted" } },
          { value: 80, options: { title: "MFI Overbought Line", color: String(color.new(color.red, 50)), linestyle: "dotted" } },
          { value: 50, options: { title: "MFI Midpoint", color: String(color.new(color.gray, 70)), linestyle: "dotted" } }
        ],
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
var VwmacdMfiObvComposite = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VwmacdMfiObvComposite,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
