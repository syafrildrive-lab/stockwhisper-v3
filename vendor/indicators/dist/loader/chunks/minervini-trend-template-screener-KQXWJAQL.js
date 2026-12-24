import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/minervini-trend-template-screener.ts
import { taStep, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "BUY", message: "BUY: conditions met" }
];
var defaultInputs = {
  useTT: true,
  len50: 50,
  len150: 150,
  len200: 200,
  lookback52w: 252,
  minAboveLowPct: 30,
  maxOffHighPct: 25,
  slopeLookback: 20,
  useMidMomentum: true,
  midLen: 126,
  midMinPct: 20,
  useShortMomentum: true,
  shortLen: 21,
  shortMinPct: 5,
  useVolumeSpike: false,
  volLen: 50,
  volMult: 1.5,
  useVCP: true,
  atrLen: 14,
  atrShort: 10,
  atrLong: 50,
  atrRatio: 0.9
};
var inputConfig = [
  { id: "useTT", type: "bool", title: "Use Trend Template", defval: true },
  { id: "len50", type: "int", title: "SMA 50", defval: 50, min: 1 },
  { id: "len150", type: "int", title: "SMA 150", defval: 150, min: 1 },
  { id: "len200", type: "int", title: "SMA 200", defval: 200, min: 1 },
  { id: "lookback52w", type: "int", title: "Lookback 52w days", defval: 252, min: 50 },
  { id: "minAboveLowPct", type: "float", title: "Min pct above 52w low", defval: 30, step: 0.5 },
  { id: "maxOffHighPct", type: "float", title: "Max pct off 52w high", defval: 25, step: 0.5 },
  { id: "slopeLookback", type: "int", title: "SMA200 slope lookback", defval: 20, min: 1 },
  { id: "useMidMomentum", type: "bool", title: "Use mid term momentum", defval: true },
  { id: "midLen", type: "int", title: "Mid lookback days", defval: 126, min: 1 },
  { id: "midMinPct", type: "float", title: "Min mid return pct", defval: 20, step: 0.5 },
  { id: "useShortMomentum", type: "bool", title: "Use short term momentum", defval: true },
  { id: "shortLen", type: "int", title: "Short lookback days", defval: 21, min: 1 },
  { id: "shortMinPct", type: "float", title: "Min short return pct", defval: 5, step: 0.5 },
  { id: "useVolumeSpike", type: "bool", title: "Use volume spike", defval: false },
  { id: "volLen", type: "int", title: "Volume MA length", defval: 50, min: 1 },
  { id: "volMult", type: "float", title: "Volume spike mult", defval: 1.5, min: 1, step: 0.1 },
  { id: "useVCP", type: "bool", title: "Use VCP ATR contraction", defval: true },
  { id: "atrLen", type: "int", title: "ATR length", defval: 14, min: 1 },
  { id: "atrShort", type: "int", title: "ATRpct short MA", defval: 10, min: 1 },
  { id: "atrLong", type: "int", title: "ATRpct long MA", defval: 50, min: 1 },
  { id: "atrRatio", type: "float", title: "Contraction ratio", defval: 0.9, min: 0.5, max: 1, step: 0.01 }
];
var plotConfig = [];
var metadata = {
  title: "SelfContained Momentum Screener (TT+Momentum+Vol+VCP) w/BUY",
  shortTitle: "SelfContained Momentum Screener (TT+Momentum+Vol+VCP) w/BUY",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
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
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const bg = String(color.new(color.green, 85));
  const sma = (sum, x, len) => sum.step(x) / Math.floor(len);
  return {
    init() {
      const sum50 = new WindowSum(Math.floor(cfg.len50));
      const sum150 = new WindowSum(Math.floor(cfg.len150));
      const sum200 = new WindowSum(Math.floor(cfg.len200));
      const hi52 = new WindowExtreme(Math.trunc(cfg.lookback52w), false);
      const lo52 = new WindowExtreme(Math.trunc(cfg.lookback52w), true);
      const sumVol = new WindowSum(Math.floor(cfg.volLen));
      const atr = taStep.atr(cfg.atrLen);
      const sumAtrShort = new WindowSum(Math.floor(cfg.atrShort));
      const sumAtrLong = new WindowSum(Math.floor(cfg.atrLong));
      const s = {
        sum50,
        sum150,
        sum200,
        hi52,
        lo52,
        sumVol,
        atr,
        sumAtrShort,
        sumAtrLong,
        sma200: [],
        markers: [],
        bgColors: [],
        flags: [[]],
        times: [[]],
        steps: [sum50, sum150, sum200, hi52, lo52, sumVol, atr, sumAtrShort, sumAtrLong],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.bgColors, ...s.times];
      s.series = [s.sma200, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const c = b.close;
      const sma50 = sma(s.sum50, c, cfg.len50);
      const sma150 = sma(s.sum150, c, cfg.len150);
      const sma200 = sma(s.sum200, c, cfg.len200);
      s.sma200[i] = sma200;
      const hi52 = s.hi52.step(b.high);
      const lo52 = s.lo52.step(b.low);
      const volume = b.volume ?? NaN;
      const volMA = sma(s.sumVol, volume, cfg.volLen);
      const atr = s.atr.step(b.high, b.low, b.close);
      const atrPct = atr / b.close * 100;
      const atrShortMA = sma(s.sumAtrShort, atrPct, cfg.atrShort);
      const atrLongMA = sma(s.sumAtrLong, atrPct, cfg.atrLong);
      const sma200Back = i - cfg.slopeLookback >= 0 ? s.sma200[i - cfg.slopeLookback] : NaN;
      const tt1 = gt(c, sma150) && gt(c, sma200);
      const tt2 = gt(sma150, sma200);
      const tt3 = gt(sma200, sma200Back);
      const tt4 = gt(sma50, sma150) && gt(sma50, sma200);
      const tt5 = gt(c, sma50);
      const tt6 = ge(c, lo52 * (1 + cfg.minAboveLowPct / 100));
      const tt7 = ge(c, hi52 * (1 - cfg.maxOffHighPct / 100));
      const ttPass = tt1 && tt2 && tt3 && tt4 && tt5 && tt6 && tt7;
      const midBack = i - cfg.midLen >= 0 ? bars[i - cfg.midLen].close : NaN;
      const midClose = isNaN(midBack) ? c : midBack;
      const midMomentumPct = (c / midClose - 1) * 100;
      const midPass = ge(midMomentumPct, cfg.midMinPct);
      const shortBack = i - cfg.shortLen >= 0 ? bars[i - cfg.shortLen].close : NaN;
      const shortClose = isNaN(shortBack) ? c : shortBack;
      const shortMomentumPct = (c / shortClose - 1) * 100;
      const shortPass = ge(shortMomentumPct, cfg.shortMinPct);
      const volSpike = ge(volume, volMA * cfg.volMult);
      const vcpPass = lt(atrShortMA, atrLongMA * cfg.atrRatio);
      const p1 = !cfg.useTT || ttPass;
      const p2 = !cfg.useMidMomentum || midPass;
      const p3 = !cfg.useShortMomentum || shortPass;
      const p4 = !cfg.useVolumeSpike || volSpike;
      const p5 = !cfg.useVCP || vcpPass;
      const buy = p1 && p2 && p3 && p4 && p5;
      s.flags[0][i] = buy;
      if (buy) {
        s.times[0].push(b.time);
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "labelUp",
          color: color.blue,
          text: "BUY",
          textColor: color.blue,
          size: "tiny"
        });
        s.bgColors.push({ time: b.time, color: bg });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
        // alertcondition(buy, title = "BUY")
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
var MinerviniTrendTemplateScreener = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  MinerviniTrendTemplateScreener,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
