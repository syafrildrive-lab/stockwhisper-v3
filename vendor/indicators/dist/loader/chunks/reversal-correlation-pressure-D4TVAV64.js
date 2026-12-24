import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/reversal-correlation-pressure.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 21
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 21 }
];
var plotConfig = [
  { id: "plot0", title: "Pressure", color: "#2962FF", lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "Reversal Correlation Pressure [OmegaTools]",
  shortTitle: "Reversal Correlation Pressure [OmegaTools]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
var UP = "#2962ff";
var DOWN = "#e91e63";
var X = 10;
var MAX_SIZE = 250;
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
var WindowStdev = class {
  sums;
  squares;
  len;
  constructor(length) {
    this.len = Math.floor(length);
    this.sums = new WindowSum(length);
    this.squares = new WindowSum(length);
  }
  /** The biased variance */
  variance(value) {
    const sum = this.sums.step(value);
    const sq = this.squares.step(value === void 0 || value === null || !Number.isFinite(value) ? NaN : value * value);
    if (this.len <= 0)
      return NaN;
    const mean = sum / this.len;
    return sq / this.len - mean * mean;
  }
  step(value) {
    const v = this.variance(value);
    return Number.isNaN(v) ? NaN : v > 0 ? Math.sqrt(v) : 0;
  }
  commit() {
    this.sums.commit();
    this.squares.commit();
  }
};
var WindowCorrelation = class {
  meanXY;
  meanX;
  meanY;
  varX;
  varY;
  constructor(length) {
    this.meanXY = new WindowSma(length);
    this.meanX = new WindowSma(length);
    this.meanY = new WindowSma(length);
    this.varX = new WindowStdev(length);
    this.varY = new WindowStdev(length);
  }
  step(a, b) {
    const product = a === null || a === void 0 || b === null || b === void 0 ? NaN : a * b;
    const mxy = this.meanXY.step(product);
    const cov = mxy - this.meanX.step(a) * this.meanY.step(b);
    const vx = this.varX.variance(a);
    const vy = this.varY.variance(b);
    if (Number.isNaN(cov))
      return NaN;
    if (Math.abs(cov) <= 1e-10)
      return 0;
    const denominator = Math.sqrt(vx * vy);
    return denominator === 0 ? NaN : cov / denominator;
  }
  commit() {
    this.meanXY.commit();
    this.meanX.commit();
    this.meanY.commit();
    this.varX.commit();
    this.varY.commit();
  }
};
function backtester(bt, close, i, long, short, cond1, cond2) {
  const j = i - X;
  const push1 = (v) => {
    bt.c1.push(v);
    bt.s1 += v;
  };
  const push2 = (v) => {
    bt.c2.push(v);
    bt.s2 += v;
  };
  if (j >= 0 && long[j]) {
    if (cond1[j])
      push1(gt(close[i], close[j]) ? 1 : 0);
    if (cond2[j])
      push2(gt(close[i], close[j]) ? 1 : 0);
  }
  if (j >= 0 && short[j]) {
    if (cond1[j])
      push1(lt(close[i], close[j]) ? 1 : 0);
    if (cond2[j])
      push2(lt(close[i], close[j]) ? 1 : 0);
  }
  if (bt.c1.length > MAX_SIZE)
    bt.s1 -= bt.c1.shift();
  if (bt.c2.length > MAX_SIZE)
    bt.s2 -= bt.c2.shift();
  const wr1 = bt.s1 / bt.c1.length * 100;
  const wr2 = bt.s2 / bt.c2.length * 100;
  let output = 0;
  if (gt(wr1, wr2) && cond1[i] || gt(wr2, wr1) && cond2[i]) {
    if (long[i])
      output = 1;
    if (short[i])
      output = -1;
  }
  return output;
}
var copyBacktest = (b) => ({ c1: b.c1.slice(), c2: b.c2.slice(), s1: b.s1, s2: b.s2 });
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lnt = cfg.length;
  const grey = String(color.new(color.gray, 50));
  const bottom = String(color.new("#1100fc", 30));
  const top = String(color.new("#ee00ff", 0));
  return {
    init() {
      const s = {
        corr: new WindowCorrelation(lnt),
        corrMean: new WindowSma(lnt * 5),
        corrDev: new WindowStdev(lnt * 5),
        mean: new WindowSma(lnt),
        dev: new WindowStdev(lnt),
        close: [],
        long: [],
        short: [],
        zAbove1: [],
        zBelow1: [],
        zLe0: [],
        plot0: [],
        arrows: [],
        barColors: [],
        steps: [],
        vars: { mr: { c1: [], c2: [], s1: 0, s2: 0 }, tf: { c1: [], c2: [], s1: 0, s2: 0 } },
        lists: [],
        series: []
      };
      s.steps = [s.corr, s.corrMean, s.corrDev, s.mean, s.dev];
      s.lists = [s.arrows, s.barColors];
      s.series = [s.close, s.long, s.short, s.zAbove1, s.zBelow1, s.zLe0, s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const c = b.close;
      s.close[i] = c;
      const corr = s.corr.step(b.high, b.low);
      const corrMean = s.corrMean.step(corr);
      const corrDev = s.corrDev.step(corr);
      const z = Math.min(Math.max((corr - corrMean) / corrDev, -0), 2);
      const zscore = (c - s.mean.step(c)) / s.dev.step(c);
      s.long[i] = lt(zscore, -2);
      s.short[i] = gt(zscore, 2);
      const zAbove1 = gt(z, 1);
      s.zAbove1[i] = zAbove1;
      s.zBelow1[i] = lt(z, 1);
      s.zLe0[i] = le(z, 0);
      const signalmr = backtester(s.vars.mr, s.close, i, s.long, s.short, s.zAbove1, s.zBelow1);
      const signaltf = backtester(s.vars.tf, s.close, i, s.short, s.long, s.zAbove1, s.zLe0);
      const zcol = zAbove1 ? String(color.from_gradient(z, 1, 2, bottom, top)) : grey;
      s.plot0[i] = { time: t, value: ne(z, 0) ? z : NaN, color: zcol };
      const signal = signalmr + signaltf;
      if (signal > 0) {
        s.arrows.push({ time: t, id: "arrow0", value: signal, color: UP });
        s.barColors.push({ time: t, color: UP });
      } else if (signal < 0) {
        s.arrows.push({ time: t, id: "arrow0", value: signal, color: DOWN });
        s.barColors.push({ time: t, color: DOWN });
      }
    },
    copyVars: (v) => ({ mr: copyBacktest(v.mr), tf: copyBacktest(v.tf) }),
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        arrows: s.arrows.slice(),
        barColors: s.barColors.slice()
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
var ReversalCorrelationPressure = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ReversalCorrelationPressure,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
