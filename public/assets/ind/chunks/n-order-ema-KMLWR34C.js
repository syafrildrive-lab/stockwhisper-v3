import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/n-order-ema.ts
import { math } from "oakscriptjs";
var defaultInputs = {
  source: "close",
  period: 9,
  order: 1,
  emaStyle: "ema",
  iirStyle: "Impulse Matched"
};
var inputConfig = [
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "period", type: "float", title: "Period", defval: 9, min: 1, step: 0.125 },
  { id: "order", type: "int", title: "Order", defval: 1, min: 1 },
  { id: "emaStyle", type: "string", title: "EMA Style", defval: "ema", options: ["ema", "dema", "hema", "tema"] },
  {
    id: "iirStyle",
    type: "string",
    title: "Discretization",
    defval: "Impulse Matched",
    options: ["All Pole", "Impulse Matched", "Matched Z-Transform", "Bilinear Transform"]
  }
];
var plotConfig = [
  { id: "plot0", title: "EMA", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "N Order EMA",
  shortTitle: "N Order EMA",
  overlay: true
};
var nz = (v, r = 0) => isNaN(v) ? r : v;
var Q = [75122.633153, 80916.6278952, 36308.2951477, 8687.24529705, 1168.92649479, 83.8676043424, 2.50662827511];
function gamma(x) {
  let g = NaN;
  if (x > 0) {
    let numerator = 0;
    let denominator = 1;
    const a = Math.pow(x + 5.5, x + 0.5) * Math.exp(-(x + 5.5));
    for (let n = 0; n <= 6; n++) {
      numerator += Q[n] * Math.pow(x, n);
      denominator *= x + n;
    }
    g = math.round(numerator / denominator * a, 8);
  }
  return g;
}
var factorial = (x) => gamma(x + 1);
var nChooseK = (n, k) => factorial(n) / (factorial(k) * factorial(n - k));
var clampOmega = (w) => Math.max(1e-6, Math.min(w, Math.PI - 1e-6));
function coefficients(style, period, order) {
  const a = [];
  const b = [];
  if (style === "Bilinear Transform") {
    const wc = clampOmega(2 / period);
    const K = Math.tan(wc * 0.5);
    const q = (K - 1) / (K + 1);
    for (let k = 1; k <= order; k++)
      a.push(nChooseK(order, k) * Math.pow(q, k));
    const g = Math.pow(K / (K + 1), order);
    for (let m = 0; m <= order; m++)
      b.push(nChooseK(order, m) * g);
    return { a, b };
  }
  const fc = 2 / (period + 1);
  const r = 1 - fc;
  for (let k = 1; k <= order; k++)
    a.push(nChooseK(order, k) * Math.pow(-r, k));
  if (style === "Impulse Matched") {
    let sum = 0;
    for (let m = 0; m <= order - 1; m++)
      sum += nChooseK(m + order - 1, order - 1) * Math.pow(r, m);
    const S = 1 / sum;
    for (let m = 0; m <= order - 1; m++) {
      b.push(Math.pow(fc, order) * nChooseK(m + order - 1, order - 1) * Math.pow(r, m) * S);
    }
  } else if (style === "All Pole") {
    b.push(Math.pow(fc, order));
    if (order > 1)
      for (let m = 1; m <= order - 1; m++)
        b.push(0);
  } else {
    const dcDenom = Math.pow(1 - r, order);
    let sum = 0;
    for (let m = 0; m <= order - 1; m++)
      sum += nChooseK(order - 1, m);
    const g = dcDenom / sum;
    for (let m = 0; m <= order - 1; m++)
      b.push(nChooseK(order - 1, m) * g);
  }
  return { a, b };
}
var IirSite = class _IirSite {
  /** `keep`: source values kept, at least the longest coefficient list */
  constructor(style, keep) {
    this.style = style;
    this.keep = keep;
  }
  y = [];
  a = [];
  b = [];
  filter = NaN;
  /** The last source values (the newest last; `histCount` values seen in all) */
  hist = [];
  histCount = 0;
  prevSize = NaN;
  prevPeriod = NaN;
  prevOrder = NaN;
  /** A copy with its own arrays (the coefficient arrays are replaced, never changed: shared) */
  clone() {
    const c = new _IirSite(this.style, this.keep);
    c.y = this.y.slice();
    c.a = this.a;
    c.b = this.b;
    c.filter = this.filter;
    c.hist = this.hist.slice();
    c.histCount = this.histCount;
    c.prevSize = this.prevSize;
    c.prevPeriod = this.prevPeriod;
    c.prevOrder = this.prevOrder;
    return c;
  }
  step(bar, source, period, order) {
    if (bar === 0 || period !== this.prevPeriod || order !== this.prevOrder) {
      ({ a: this.a, b: this.b } = coefficients(this.style, period, order));
    }
    this.prevPeriod = period;
    this.prevOrder = order;
    this.hist.push(source);
    this.histCount++;
    if (this.hist.length > this.keep * 2 + 1024)
      this.hist = this.hist.slice(-this.keep);
    const hist = this.hist;
    const count0 = this.histCount;
    const x = (n) => n < count0 ? hist[hist.length - 1 - n] : NaN;
    const size = this.a.length;
    if (!isNaN(this.prevSize) && size !== this.prevSize)
      this.y.length = 0;
    this.prevSize = size;
    while (this.y.length < size)
      this.y.push(nz(source));
    this.y.pop();
    this.y.unshift(nz(this.filter, nz(source)));
    this.filter = 0;
    let firstValue = nz(source);
    if (this.style === "Bilinear Transform") {
      for (let m = 0; m < this.b.length; m++) {
        const xm = x(m);
        if (!isNaN(xm))
          firstValue = xm;
        this.filter += nz(xm, firstValue) * this.b[m];
      }
      for (let k = 0; k < size; k++)
        this.filter -= nz(this.y[k]) * this.a[k];
    } else {
      const count = this.style === "Matched Z-Transform" ? this.b.length : this.y.length;
      for (let n = 0; n < count; n++) {
        const xn = x(n);
        if (!isNaN(xn))
          firstValue = xn;
        const f = nz(xn, firstValue) * this.b[n] - nz(this.y[n]) * this.a[n];
        this.filter += f;
      }
    }
    return this.filter;
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.source);
  const order = Math.trunc(cfg.order);
  const period = Math.max(Math.min(nz(cfg.period), 17976931348623157e292), 1);
  const style = cfg.iirStyle;
  const keep = Math.max(order, 0) + 2;
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const s = {
        plot0: [],
        steps: [],
        lists: [],
        series: [],
        vars: { s1: new IirSite(style, keep), s2: new IirSite(style, keep), s3: new IirSite(style, keep), lastSource: NaN }
      };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const vs = s.vars;
      const { s1, s2, s3 } = vs;
      const v = nz(value(bars[i]));
      vs.lastSource = isNaN(v) ? vs.lastSource : v;
      const x = vs.lastSource;
      let out;
      if (cfg.emaStyle === "dema") {
        const e1 = s1.step(i, x, period, order);
        const e2 = s2.step(i, e1, period, order);
        out = 2 * e1 - e2;
      } else if (cfg.emaStyle === "tema") {
        const e1 = s1.step(i, x, period, order);
        const e2 = s2.step(i, e1, period, order);
        const e3 = s3.step(i, e2, period, order);
        out = 3 * (e1 - e2) + e3;
      } else if (cfg.emaStyle === "hema") {
        const e1 = s1.step(i, x, period / 2, order);
        const e2 = s2.step(i, x, period, order);
        const delta = 2 * e1 - e2;
        out = s3.step(i, delta, Math.max(1, Math.sqrt(period)), order);
      } else {
        out = s1.step(i, x, period, order);
      }
      s.plot0[i] = { time: bars[i].time, value: Number.isFinite(out) ? out : NaN };
    },
    copyVars: (v) => ({ s1: v.s1.clone(), s2: v.s2.clone(), s3: v.s3.clone(), lastSource: v.lastSource }),
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() }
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
var NOrderEma = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  NOrderEma,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
