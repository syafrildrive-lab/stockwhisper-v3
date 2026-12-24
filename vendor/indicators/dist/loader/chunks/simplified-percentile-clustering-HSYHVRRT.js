import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/simplified-percentile-clustering.ts
import { taStep, color } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  useRsi: true,
  rsiLength: 14,
  rsiStandardize: true,
  useCci: true,
  cciLength: 20,
  cciStandardize: true,
  useFisher: true,
  fisherLength: 9,
  fisherStandardize: true,
  useDmi: true,
  dmiLength: 9,
  dmiStandardize: true,
  useZscore: true,
  zscoreLength: 20,
  useMar: true,
  marLength: 14,
  maType: "SMA",
  marStandardize: true,
  k: 2,
  lookback: 1e3,
  pLow: 5,
  pHigh: 95,
  mainPlot: "Clusters",
  plotClusterLine: false
};
var inputConfig = [
  { id: "useRsi", type: "bool", title: "Use RSI", defval: true },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14 },
  { id: "rsiStandardize", type: "bool", title: "Standardize RSI", defval: true },
  { id: "useCci", type: "bool", title: "Use CCI", defval: true },
  { id: "cciLength", type: "int", title: "CCI Length", defval: 20 },
  { id: "cciStandardize", type: "bool", title: "Standardize CCI", defval: true },
  { id: "useFisher", type: "bool", title: "Use Fisher", defval: true },
  { id: "fisherLength", type: "int", title: "Fisher Length", defval: 9 },
  { id: "fisherStandardize", type: "bool", title: "Standardize Fisher", defval: true },
  { id: "useDmi", type: "bool", title: "Use DMI", defval: true },
  { id: "dmiLength", type: "int", title: "DMI Length", defval: 9 },
  { id: "dmiStandardize", type: "bool", title: "Standardize DMI", defval: true },
  { id: "useZscore", type: "bool", title: "Use Z-Score", defval: true },
  { id: "zscoreLength", type: "int", title: "Z-Score Length", defval: 20 },
  { id: "useMar", type: "bool", title: "Use MAR", defval: true },
  { id: "marLength", type: "int", title: "MA Length", defval: 14 },
  { id: "maType", type: "string", title: "MA Type", defval: "SMA", options: ["SMA", "EMA"] },
  { id: "marStandardize", type: "bool", title: "Standardize MAR", defval: true },
  { id: "k", type: "int", title: "K Clusters", defval: 2, min: 2, max: 3 },
  { id: "lookback", type: "int", title: "Lookback", defval: 1e3 },
  { id: "pLow", type: "float", title: "Lower Percentile", defval: 5 },
  { id: "pHigh", type: "float", title: "Upper Percentile", defval: 95 },
  { id: "mainPlot", type: "string", title: "Main Plot", defval: "Clusters", options: ["Clusters", "RSI", "CCI", "Fisher", "DMI", "Z-Score", "MAR"] },
  { id: "plotClusterLine", type: "bool", title: "Plot Cluster Line", defval: false }
];
var RED20 = String(color.new(color.red, 20));
var GREEN20 = String(color.new(color.green, 20));
var ORANGE20 = String(color.new(color.orange, 20));
var GRAY80 = String(color.new(color.gray, 80));
var GUIDE = String(color.new(color.gray, 70));
var RED30 = String(color.new(color.red, 30));
var GREEN30 = String(color.new(color.green, 30));
var ORANGE30 = String(color.new(color.orange, 30));
var plotConfig = [
  { id: "plot0", title: "Guide Line 1", color: GUIDE, lineWidth: 1 },
  { id: "plot1", title: "Guide Line 2", color: GUIDE, lineWidth: 1 },
  { id: "plot2", title: "Clusers line", color: String(color.new(color.green, 50)), lineWidth: 1 },
  { id: "plot3", title: "Cluster Circles", color: GREEN20, lineWidth: 1, style: "circles" },
  { id: "plot4", title: "Cluster k0 Histogram", color: RED20, lineWidth: 1, style: "histogram", histbase: 0 },
  { id: "plot5", title: "Cluster k1 Histogram", color: GREEN20, lineWidth: 1, style: "histogram", histbase: 1 },
  { id: "plot6", title: "Cluster k2 Histogram", color: GREEN20, lineWidth: 1, style: "histogram", histbase: 2 },
  { id: "plot7", title: "k0 Cluster Center", color: RED30, lineWidth: 2, style: "stepline" },
  { id: "plot8", title: "k1 Cluster Center", color: GREEN30, lineWidth: 2, style: "stepline" },
  { id: "plot9", title: "k2 Cluster Center", color: GREEN30, lineWidth: 2, style: "stepline" }
];
var metadata = {
  title: "Simplified Percentile Clustering",
  shortTitle: "SPC",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var div = (x, y) => y === 0 ? NaN : x / y;
var fin = (v) => Number.isFinite(v) ? v : NaN;
function findSorted(sorted, v) {
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const m = lo + hi >> 1;
    if (sorted[m] < v)
      lo = m + 1;
    else
      hi = m;
  }
  return lo;
}
function centersStep(st, x, mid, lookback, pLow, pHigh, k, out) {
  const { window, sorted } = st;
  const find = (v) => findSorted(sorted, v);
  window.push(x);
  if (isNaN(x))
    st.naCount++;
  else
    sorted.splice(find(x), 0, x);
  if (window.length > lookback) {
    const old = window.shift();
    if (isNaN(old))
      st.naCount--;
    else
      sorted.splice(find(old), 1);
  }
  const size = window.length;
  const pct = (p) => {
    const idx = Math.floor((size - 1) * p / 100);
    return idx >= 0 && idx < sorted.length ? sorted[idx] : NaN;
  };
  const xHigh = pct(pHigh);
  const xLow = pct(pLow);
  const c0 = (xLow + mid) / 2;
  const c1 = (xHigh + mid) / 2;
  if (k === 2) {
    out[0] = c0;
    out[1] = c1;
  } else {
    out[0] = c0;
    out[1] = mid;
    out[2] = c1;
  }
}
function addExact(p, n, x) {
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
  p[i] = x;
  return i + 1;
}
function roundExact(p, count) {
  let n = count;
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
var Partials = class {
  p = new Float64Array(64);
  n = 0;
  q = new Float64Array(64);
  m = 0;
  /** The partials with `out` removed (unless NaN) and `x` added, from the committed state, rounded */
  step(out, x) {
    if (this.q.length < this.n + 3)
      this.q = new Float64Array(this.q.length * 2);
    this.q.set(this.p.subarray(0, this.n));
    let m = this.n;
    if (!Number.isNaN(out))
      m = addExact(this.q, m, -out);
    m = addExact(this.q, m, x);
    this.m = m;
    return roundExact(this.q, m);
  }
  commit() {
    const t = this.p;
    this.p = this.q;
    this.q = t;
    this.n = this.m;
  }
};
var WindowSums = class {
  constructor(len, withSquares) {
    this.len = len;
    this.squares = withSquares ? new Partials() : null;
  }
  values = [];
  sums = new Partials();
  squares;
  lastSum = NaN;
  lastSq = NaN;
  pendingSum = NaN;
  pendingSq = NaN;
  pending = NaN;
  stepped = false;
  sum = NaN;
  sq = NaN;
  step(x) {
    this.stepped = true;
    this.pending = x;
    if (!Number.isFinite(x)) {
      this.sum = this.pendingSum = this.lastSum;
      this.sq = this.pendingSq = this.lastSq;
      return;
    }
    const count = this.values.length;
    const out = count >= this.len ? this.values[count - this.len] : NaN;
    const ready = count + 1 >= this.len;
    const sum = this.sums.step(out, x);
    this.sum = this.pendingSum = ready ? sum : NaN;
    if (this.squares) {
      const sq = this.squares.step(Number.isNaN(out) ? NaN : out * out, x * x);
      this.sq = this.pendingSq = ready ? sq : NaN;
    }
  }
  /** ta.sma: the sum divided by the length */
  get mean() {
    return this.sum / this.len;
  }
  /** ta.stdev (biased): the square root of sumSq / n - mean * mean (0 when it is not positive) */
  get stdev() {
    const mean = this.sum / this.len;
    const v = this.sq / this.len - mean * mean;
    return Number.isNaN(v) ? NaN : v > 0 ? Math.sqrt(v) : 0;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.lastSum = this.pendingSum;
    this.lastSq = this.pendingSq;
    if (!Number.isFinite(this.pending))
      return;
    this.values.push(this.pending);
    this.sums.commit();
    this.squares?.commit();
  }
};
function zScore(m, x) {
  m.step(fin(x));
  return (x - m.mean) / m.stdev;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { lookback, k, mainPlot } = cfg;
  const uses = [cfg.useRsi, cfg.useCci, cfg.useFisher, cfg.useDmi, cfg.useZscore, cfg.useMar].map((u) => u ? 1 : 0);
  const useCount = uses.reduce((a, b) => a + b, 0);
  const single = { RSI: 0, CCI: 1, Fisher: 2, DMI: 3, "Z-Score": 4, MAR: 5 };
  const f = mainPlot === "Clusters" ? -1 : single[mainPlot];
  const clusters = mainPlot === "Clusters";
  const colorOf = (cluster) => k === 2 ? cluster === 0 ? RED20 : cluster === 1 ? GREEN20 : GRAY80 : cluster === 0 ? RED20 : cluster === 1 ? ORANGE20 : cluster === 2 ? GREEN20 : GRAY80;
  const round = (v) => gt(v, 0.99) ? 0.999 : lt(v, -0.99) ? -0.999 : v;
  const zLengths = [lookback, lookback, lookback, lookback, cfg.zscoreLength, lookback];
  const standardize = [cfg.rsiStandardize, cfg.cciStandardize, cfg.fisherStandardize, cfg.dmiStandardize, true, cfg.marStandardize];
  const feats = new Array(6).fill(NaN);
  const centers = Array.from({ length: 6 }, () => [NaN, NaN, NaN]);
  return {
    init() {
      const ma = cfg.maType === "EMA" ? (() => {
        const m = taStep.ema(cfg.marLength);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      })() : (() => {
        const m = taStep.sma();
        return { step: (v) => m.step(v, cfg.marLength), commit: () => m.commit() };
      })();
      const s = {
        rsi: taStep.rsi(cfg.rsiLength),
        cci: taStep.cci(cfg.cciLength),
        hi: taStep.highest(),
        lo: taStep.lowest(),
        tr: taStep.tr(false),
        trur: taStep.rma(cfg.dmiLength),
        plusR: taStep.rma(cfg.dmiLength),
        minusR: taStep.rma(cfg.dmiLength),
        ma,
        z: standardize.map((on, j) => on ? new WindowSums(zLengths[j], true) : null),
        mids: Array.from({ length: 6 }, () => new WindowSums(lookback, false)),
        clusterVal: [],
        plots: Array.from({ length: 10 }, () => []),
        barColors: [],
        alertCalls: [],
        steps: [],
        vars: {
          value: NaN,
          fish: NaN,
          plus: NaN,
          minus: NaN,
          centers: Array.from({ length: 6 }, () => ({ window: [], sorted: [], naCount: 0 }))
        },
        lists: [],
        series: []
      };
      s.steps = [
        s.rsi,
        s.cci,
        s.hi,
        s.lo,
        s.tr,
        s.trur,
        s.plusR,
        s.minusR,
        s.ma,
        ...s.z.filter((m) => m !== null),
        ...s.mids
      ];
      s.lists = [s.alertCalls];
      s.series = [s.clusterVal, ...s.plots, s.barColors];
      return s;
    },
    bar(s, t, bars) {
      const b = bars[t];
      const close = b.close;
      const v = s.vars;
      const feature = (j, x) => s.z[j] ? zScore(s.z[j], x) : x;
      feats[0] = feature(0, s.rsi.step(close) ?? NaN);
      feats[1] = feature(1, s.cci.step(close) ?? NaN);
      const hl2 = (b.high + b.low) / 2;
      const hi = s.hi.step(hl2, cfg.fisherLength) ?? NaN;
      const lo = s.lo.step(hl2, cfg.fisherLength) ?? NaN;
      v.value = round(0.66 * (div(hl2 - lo, hi - lo) - 0.5) + 0.67 * (isNaN(v.value) ? 0 : v.value));
      v.fish = 0.5 * Math.log((1 + v.value) / (1 - v.value)) + 0.5 * (isNaN(v.fish) ? 0 : v.fish);
      feats[2] = feature(2, v.fish);
      const up = t > 0 ? b.high - bars[t - 1].high : NaN;
      const down = t > 0 ? -(b.low - bars[t - 1].low) : NaN;
      const plusDM = isNaN(up) ? NaN : gt(up, down) && gt(up, 0) ? up : 0;
      const minusDM = isNaN(down) ? NaN : gt(down, up) && gt(down, 0) ? down : 0;
      const trur = s.trur.step(s.tr.step(b.high, b.low, close) ?? NaN) ?? NaN;
      const plusR = s.plusR.step(plusDM) ?? NaN;
      const minusR = s.minusR.step(minusDM) ?? NaN;
      const p = div(100 * plusR, trur);
      const m = div(100 * minusR, trur);
      if (!isNaN(p))
        v.plus = p;
      if (!isNaN(m))
        v.minus = m;
      feats[3] = feature(3, v.plus - v.minus);
      feats[4] = zScore(s.z[4], close);
      const ma = s.ma.step(close) ?? NaN;
      feats[5] = feature(5, close / ma);
      for (let j = 0; j < 6; j++) {
        s.mids[j].step(fin(feats[j]));
        const mid = s.mids[j].mean;
        centersStep(v.centers[j], feats[j], mid, lookback, cfg.pLow, cfg.pHigh, k, centers[j]);
      }
      let minDist = NaN;
      let secondMinDist = NaN;
      let curr = -1;
      let second = -1;
      for (let i = 0; i < k; i++) {
        let dist;
        if (f >= 0) {
          dist = Math.abs(feats[f] - centers[f][i]);
        } else {
          let sum = 0;
          for (let j = 0; j < 6; j++)
            sum += Math.abs(feats[j] - centers[j][i]) * uses[j];
          dist = div(sum, useCount);
        }
        if (!Number.isFinite(minDist) || lt(dist, minDist)) {
          secondMinDist = minDist;
          second = curr;
          minDist = dist;
          curr = i;
        } else if (!Number.isFinite(secondMinDist) || lt(dist, secondMinDist)) {
          secondMinDist = dist;
          second = i;
        }
      }
      const cluster = curr;
      const relPos = !isNaN(secondMinDist) && Math.abs(secondMinDist) <= EPS ? 0 : div(minDist, minDist + secondMinDist);
      const secondVal = second === 0 ? 0 : second === 1 ? 1 : 2;
      const realClust = cluster + (secondVal - cluster) * relPos;
      const pv = f >= 0 ? feats[f] : realClust;
      s.clusterVal[t] = cluster;
      if (t === 0 || s.clusterVal[t - 1] !== cluster) {
        s.alertCalls.push({ time: b.time, message: "SPC: Market regime shifted \u2192 Now in cluster k" + cluster, freq: "once_per_bar_close" });
      }
      const cur = !Number.isFinite(pv) ? GRAY80 : colorOf(cluster);
      const kc0 = f >= 0 ? centers[f][0] : 0;
      const kc1 = f >= 0 ? centers[f][1] : 1;
      const kc2 = f >= 0 ? k > 2 ? centers[f][2] : NaN : k > 2 ? 2 : 0;
      const time = b.time;
      const has = Number.isFinite(pv);
      const P = s.plots;
      const put = (n, value, col) => {
        P[n][t] = { time, value: fin(value), color: col };
      };
      put(0, has && clusters ? 0.5 : NaN, GUIDE);
      put(1, has && clusters && k === 3 ? 1.5 : NaN, GUIDE);
      put(2, clusters ? cfg.plotClusterLine ? pv : NaN : pv, String(color.new(cur, 50)));
      put(3, pv, cur);
      put(4, clusters && cluster === 0 ? pv : NaN, cur);
      put(5, clusters && cluster === 1 ? pv : NaN, cur);
      put(6, clusters && cluster === 2 ? pv : NaN, cur);
      put(7, has && k >= 1 ? kc0 : NaN, RED30);
      put(8, has && k >= 2 ? kc1 : NaN, k <= 2 ? GREEN30 : ORANGE30);
      put(9, has && k === 3 ? kc2 : NaN, GREEN30);
      s.barColors[t] = { time, color: cur };
    },
    copyVars: (v) => ({
      ...v,
      centers: v.centers.map((c) => ({ window: c.window.slice(), sorted: c.sorted.slice(), naCount: c.naCount }))
    }),
    result(s) {
      const plots = {};
      s.plots.forEach((p, n) => {
        plots[`plot${n}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        barColors: s.barColors.slice(),
        alertCalls: s.alertCalls.slice()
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
var SimplifiedPercentileClustering = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  SimplifiedPercentileClustering,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
