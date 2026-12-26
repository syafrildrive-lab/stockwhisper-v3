import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/open-close-cross-alerts-norepaint-version-by.ts
import { taStep, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "OCC BothCond", message: "OCC BothCond" },
  { id: "alert1", title: "OCC LongCond", message: "OCC LongCond" },
  { id: "alert2", title: "OCC ShortCond", message: "OCC ShortCond" }
];
var defaultInputs = {
  useRes: true,
  intRes: 6,
  basisType: "ZEMA",
  basisLen: 8,
  showDivergence: false,
  multi: 0.5,
  showHidden: false,
  showRegular: false
};
var inputConfig = [
  { id: "useRes", type: "bool", title: "Use Alternate Resolution?", defval: true },
  { id: "intRes", type: "int", title: "Multiplier for Alernate Resolution", defval: 6, min: 1 },
  {
    id: "basisType",
    type: "string",
    title: "MA Type: ",
    defval: "ZEMA",
    options: ["SMA", "EMA", "DEMA", "TEMA", "WMA", "VWMA", "SMMA", "HullMA", "ZEMA", "SSMA", "TMA"]
  },
  { id: "basisLen", type: "int", title: "MA Period", defval: 8, min: 1 },
  { id: "showDivergence", type: "bool", title: "Show Divergence Channel", defval: false },
  { id: "multi", type: "float", title: "Divergence Channel Width Factor (Stddev)", defval: 0.5, min: 0, max: 3 },
  { id: "showHidden", type: "bool", title: "Show Hidden Divergence", defval: false },
  { id: "showRegular", type: "bool", title: "Show Regular Divergence", defval: false }
];
var GREEN = "#4CAF50";
var RED = "#FF5252";
var GRAY = "#787B86";
var MAROON = "#880E4F";
var WHITE = "#FFFFFF";
var plotConfig = [
  { id: "plot0", title: "OCC Difference Factor", color: String(color.new(GREEN, 80)), lineWidth: 1, style: "area" },
  { id: "plot1", title: "OCC Difference Factor", color: String(color.new(GREEN, 20)), lineWidth: 2 },
  { id: "plot2", title: "RSI High", color: GRAY, lineWidth: 1 },
  { id: "plot3", title: "RSI Low", color: GRAY, lineWidth: 1 },
  { id: "plot4", title: "RSI H F", color: RED, lineWidth: 1, offset: -2 },
  { id: "plot5", title: "RSI L F", color: GREEN, lineWidth: 1, offset: -2 },
  { id: "plot6", title: "RSI H D", color: GRAY, lineWidth: 3, style: "circles", offset: -2 },
  { id: "plot7", title: "RSI L D", color: GRAY, lineWidth: 3, style: "circles", offset: -2 }
];
var hlineConfig = [
  { id: "hline_0", price: 0, color: GRAY, linestyle: "dashed" }
];
var metadata = {
  title: "Open Close Cross Alerts NoRepaint Version by JustUncleL",
  shortTitle: "OCC Alerts NRP",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var truthy = (x) => !isNaN(x) && x !== 0;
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
var Variant = class {
  constructor(type, len, field) {
    this.type = type;
    this.len = len;
    this.field = field;
    const usesEma = type === "EMA" || type === "DEMA" || type === "TEMA" || type === "ZEMA";
    if (usesEma)
      this.ema1 = taStep.ema(len);
    if (type === "DEMA" || type === "TEMA")
      this.ema2 = taStep.ema(len);
    if (type === "TEMA")
      this.ema3 = taStep.ema(len);
    if (type === "VWMA")
      this.vwma = taStep.vwma(len);
    this.steps = [
      ...usesEma ? [this.ema1] : [],
      ...this.ema2 ? [this.ema2] : [],
      ...this.ema3 ? [this.ema3] : [],
      this.sma1,
      this.sma2,
      this.wma1,
      this.wma2,
      this.wma3,
      ...this.vwma ? [this.vwma] : []
    ];
  }
  ema1 = taStep.ema(1);
  ema2 = null;
  ema3 = null;
  sma1 = taStep.sma();
  sma2 = taStep.sma();
  wma1 = taStep.wma();
  wma2 = taStep.wma();
  wma3 = taStep.wma();
  vwma = null;
  steps;
  /** The variant's own values of the last two bars (SMMA, SSMA) */
  v1 = NaN;
  v2 = NaN;
  next = NaN;
  stepped = false;
  step(i, bars) {
    this.stepped = true;
    const len = this.len;
    const x = bars[i][this.field];
    let v;
    switch (this.type) {
      case "EMA":
        v = this.ema1.step(x);
        break;
      case "WMA":
        v = this.wma1.step(x, len);
        break;
      case "VWMA":
        v = this.vwma.step(x, bars[i].volume ?? NaN);
        break;
      case "SMMA": {
        const sma = this.sma1.step(x, len);
        const prev = this.v1;
        v = isNaN(prev) ? sma : (prev * (len - 1) + x) / len;
        break;
      }
      case "DEMA": {
        const e1 = this.ema1.step(x);
        v = 2 * e1 - this.ema2.step(e1);
        break;
      }
      case "TEMA": {
        const e1 = this.ema1.step(x);
        const e2 = this.ema2.step(e1);
        const e3 = this.ema3.step(e2);
        v = 3 * (e1 - e2) + e3;
        break;
      }
      case "HullMA": {
        const wma2 = this.wma1.step(x, len / 2);
        const wma3 = this.wma2.step(x, len);
        v = this.wma3.step(2 * wma2 - wma3, Math.round(Math.sqrt(len)));
        break;
      }
      case "SSMA": {
        const a1 = Math.exp(-1.414 * 3.14159 / len);
        const b1 = 2 * a1 * Math.cos(1.414 * 3.14159 / len);
        const c2 = b1;
        const c3 = -a1 * a1;
        const c1 = 1 - c2 - c3;
        const nz = (y) => isNaN(y) ? 0 : y;
        const s1 = i > 0 ? bars[i - 1][this.field] : NaN;
        const v1 = i > 0 ? this.v1 : NaN;
        const v2 = i > 1 ? this.v2 : NaN;
        v = c1 * (x + nz(s1)) / 2 + c2 * nz(v1) + c3 * nz(v2);
        break;
      }
      case "ZEMA": {
        const lag = Math.trunc((len - 1) / 2);
        v = this.ema1.step(i - lag >= 0 ? x + x - bars[i - lag][this.field] : NaN);
        break;
      }
      case "TMA":
        v = this.sma2.step(this.sma1.step(x, len), len);
        break;
      default:
        v = this.sma1.step(x, len);
    }
    this.next = v;
    return v;
  }
  commit() {
    for (const m of this.steps)
      m.commit();
    if (!this.stepped)
      return;
    this.stepped = false;
    this.v2 = this.v1;
    this.v1 = this.next;
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const intRes = cfg.useRes ? cfg.intRes : 1;
  const uDiv = cfg.showRegular || cfg.showHidden ? cfg.showDivergence : false;
  const uReg = cfg.showRegular;
  const uHid = cfg.showHidden;
  return {
    init() {
      const s = {
        closeSeries: new Variant(cfg.basisType, cfg.basisLen, "close"),
        openSeries: new Variant(cfg.basisType, cfg.basisLen, "open"),
        closeSeriesAlt: new Variant(cfg.basisType, cfg.basisLen * intRes, "close"),
        openSeriesAlt: new Variant(cfg.basisType, cfg.basisLen * intRes, "open"),
        xlong: taStep.crossover(),
        xshort: taStep.crossunder(),
        dev: new WindowStdev(20),
        pcd: [],
        plots: Array.from({ length: 8 }, () => []),
        markers: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: {
          topValPrev: NaN,
          topValLast: NaN,
          topHighPrev: NaN,
          topHighLast: NaN,
          botValPrev: NaN,
          botValLast: NaN,
          botLowPrev: NaN,
          botLowLast: NaN
        },
        lists: [],
        series: []
      };
      s.steps = [s.closeSeries, s.openSeries, s.closeSeriesAlt, s.openSeriesAlt, s.xlong, s.xshort, s.dev];
      s.lists = [s.markers, ...s.times];
      s.series = [s.pcd, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const v = s.vars;
      const closeSeries = s.closeSeries.step(i, bars);
      const openSeries = s.openSeries.step(i, bars);
      const closeOpenAvg = (closeSeries + openSeries) / 2;
      const closeSeriesAlt = s.closeSeriesAlt.step(i, bars);
      const openSeriesAlt = s.openSeriesAlt.step(i, bars);
      const xlong = s.xlong.step(closeSeriesAlt, openSeriesAlt);
      const xshort = s.xshort.step(closeSeriesAlt, openSeriesAlt);
      const pcd = 5e4 * (closeSeriesAlt - openSeriesAlt) / closeOpenAvg;
      s.pcd[i] = pcd;
      const trendColour = gt(closeSeriesAlt, openSeriesAlt) ? GREEN : RED;
      const offset = cfg.multi * s.dev.step(pcd);
      const at = (j) => j >= 0 ? s.pcd[j] : NaN;
      const topFractal = lt(at(i - 4), at(i - 2)) && lt(at(i - 3), at(i - 2)) && gt(at(i - 2), at(i - 1)) && gt(at(i - 2), at(i));
      const botFractal = gt(at(i - 4), at(i - 2)) && gt(at(i - 3), at(i - 2)) && lt(at(i - 2), at(i - 1)) && lt(at(i - 2), at(i));
      const f = topFractal ? 1 : botFractal ? -1 : 0;
      const fractalTop = f > 0 ? at(i - 2) : NaN;
      const fractalBot = f < 0 ? at(i - 2) : NaN;
      const high2 = i >= 2 ? bars[i - 2].high : NaN;
      const low2 = i >= 2 ? bars[i - 2].low : NaN;
      const ft = truthy(fractalTop);
      const fb = truthy(fractalBot);
      if (ft) {
        v.topValPrev = v.topValLast;
        v.topValLast = at(i - 2);
        v.topHighPrev = v.topHighLast;
        v.topHighLast = high2;
      }
      if (fb) {
        v.botValPrev = v.botValLast;
        v.botValLast = at(i - 2);
        v.botLowPrev = v.botLowLast;
        v.botLowLast = low2;
      }
      const highPrev = v.topValPrev;
      const highPrice = v.topHighPrev;
      const lowPrev = v.botValPrev;
      const lowPrice = v.botLowPrev;
      const regBear = ft && gt(high2, highPrice) && lt(at(i - 2), highPrev) && gt(pcd, 0);
      const hidBear = ft && lt(high2, highPrice) && gt(at(i - 2), highPrev) && gt(pcd, 0);
      const regBull = fb && lt(low2, lowPrice) && gt(at(i - 2), lowPrev) && lt(pcd, 0);
      const hidBull = fb && gt(low2, lowPrice) && lt(at(i - 2), lowPrev) && lt(pcd, 0);
      const p = s.plots;
      p[0][i] = { time, value: pcd, color: String(color.new(trendColour, 80)) };
      p[1][i] = { time, value: pcd, color: String(color.new(trendColour, 20)) };
      p[2][i] = { time, value: uDiv ? pcd : NaN, color: GRAY };
      p[3][i] = { time, value: uDiv ? pcd : NaN, color: GRAY };
      if (i >= 2) {
        const back2 = bars[i - 2].time;
        p[4][i - 2] = { time: back2, value: uDiv ? fractalTop + offset : NaN, color: RED };
        p[5][i - 2] = { time: back2, value: uDiv ? fractalBot - offset : NaN, color: GREEN };
        p[6][i - 2] = {
          time: back2,
          value: uDiv ? fractalTop + offset : NaN,
          color: regBear && uReg || hidBear && uHid ? MAROON : GRAY
        };
        p[7][i - 2] = {
          time: back2,
          value: uDiv ? fractalBot - offset : NaN,
          color: regBull && uReg || hidBull && uHid ? GREEN : GRAY
        };
      }
      if (xlong || xshort) {
        s.markers.push({ time, position: "bottom", shape: "circle", color: trendColour, size: "auto", id: "shape0" });
      }
      if (i >= 2) {
        const back2 = bars[i - 2].time;
        const label = (on, price, text, down, col, id) => {
          if (!on || isNaN(price))
            return;
          s.markers.push({
            time: back2,
            position: down ? "atPriceTop" : "atPriceBottom",
            price,
            shape: down ? "labelDown" : "labelUp",
            color: col,
            text,
            textColor: WHITE,
            id
          });
        };
        label(regBear && uReg, at(i - 2) + offset, "Regular", true, MAROON, "shape1");
        label(hidBear && uHid, at(i - 2) + offset, "hidden", true, MAROON, "shape2");
        label(regBull && uReg, at(i - 2) - offset, "Regular", false, GREEN, "shape3");
        label(hidBull && uHid, at(i - 2) - offset, "hidden", false, GREEN, "shape4");
      }
      const flags = [xlong || xshort, xlong, xshort];
      for (let k = 0; k < 3; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((pts, k) => {
        plots[`plot${k}`] = k >= 4 ? pts.slice(0, Math.max(0, n - 2)) : pts.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        hlines: [{ value: 0, options: { color: GRAY, linestyle: "dashed" } }],
        markers: s.markers.slice(),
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
var OpenCloseCrossAlertsNRP = {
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
  OpenCloseCrossAlertsNRP,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
