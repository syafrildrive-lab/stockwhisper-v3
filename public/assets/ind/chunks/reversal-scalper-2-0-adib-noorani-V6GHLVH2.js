import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/reversal-scalper-2-0-adib-noorani.ts
import { taStep, taCore, color } from "oakscriptjs";
var defaultInputs = {
  kLength: 8,
  kSmoothing: 5,
  revStrengthColor: "rgba(17, 14, 209, 0.96)",
  amp: 3,
  devFactor: 3,
  buyCol: "rgba(76, 175, 80, 0.15)",
  sellCol: "rgba(255, 82, 82, 0.15)"
};
var inputConfig = [
  { id: "kLength", type: "int", title: "Stochastic K Length", defval: 8, group: "Oscillator Settings" },
  { id: "kSmoothing", type: "int", title: "Stochastic Smoothing SMA", defval: 5, group: "Oscillator Settings" },
  { id: "revStrengthColor", type: "color", title: "Reversal Strength Meter Color", defval: "rgba(17, 14, 209, 0.96)", group: "Visual Settings" },
  { id: "amp", type: "int", title: "Amplitude (Highest/Lowest Bars)", defval: 3, group: "Trend Ribbon Settings" },
  { id: "devFactor", type: "float", title: "ATR Deviation Factor", defval: 3, group: "Trend Ribbon Settings" },
  { id: "buyCol", type: "color", title: "Buy Ribbon Color", defval: "rgba(76, 175, 80, 0.15)", group: "Visual Settings" },
  { id: "sellCol", type: "color", title: "Sell Ribbon Color", defval: "rgba(255, 82, 82, 0.15)", group: "Visual Settings" }
];
var DEFAULT_PLOT_COL = "#2962FF";
var plotConfig = [
  { id: "plot0", title: "Reversal Strength Meter", color: "rgba(17, 14, 209, 0.96)", lineWidth: 2 },
  { id: "plot1", title: "Potential Supply Zone", color: color.black, lineWidth: 2 },
  { id: "plot2", title: "Potential Demand Zone", color: color.black, lineWidth: 2 },
  { id: "plot3", title: "High Band (Internal)", color: "rgba(255, 82, 82, 0.15)", lineWidth: 1, style: "circles", display: "none", forceOverlay: true },
  { id: "plot4", title: "Low Band (Internal)", color: "rgba(76, 175, 80, 0.15)", lineWidth: 1, style: "circles", display: "none", forceOverlay: true },
  { id: "plot5", title: "Center Baseline (Internal)", color: DEFAULT_PLOT_COL, lineWidth: 1, display: "none", forceOverlay: true }
];
var metadata = {
  title: "Reversal Scalper 2.0- Adib Noorani",
  shortTitle: "RevScalper",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var max = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
var min = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.min(a, b);
var ExtremeBarStep = class {
  constructor(lowest, length) {
    this.lowest = lowest;
    this.len = Math.trunc(length);
  }
  vals = [];
  bars = [];
  ids = [];
  head = 0;
  /** Non-na values committed */
  kept = 0;
  pendingValue = NaN;
  pendingBar = -1;
  len;
  /** `a` is the extreme over the newer `b`: strictly better (the newest of equal values wins) */
  better(a, b) {
    return this.lowest ? a < b : a > b;
  }
  step(bar, value) {
    const own = Number.isFinite(value);
    this.pendingValue = value;
    this.pendingBar = own ? bar : -1;
    const total = this.kept + (own ? 1 : 0);
    if (bar < this.len - 1 || total === 0)
      return -1;
    const first = total - this.len;
    let h = this.head;
    while (h < this.ids.length && this.ids[h] < first)
      h++;
    if (h < this.ids.length && (!own || this.better(this.vals[h], value)))
      return this.bars[h];
    return own ? bar : -1;
  }
  commit() {
    if (this.pendingBar < 0)
      return;
    const v = this.pendingValue;
    const id = this.kept++;
    while (this.vals.length > this.head && !this.better(this.vals[this.vals.length - 1], v)) {
      this.vals.pop();
      this.bars.pop();
      this.ids.pop();
    }
    this.vals.push(v);
    this.bars.push(this.pendingBar);
    this.ids.push(id);
    this.pendingBar = -1;
    while (this.head < this.ids.length && this.ids[this.head] < this.kept - this.len)
      this.head++;
    if (this.head > 1024 && this.head * 2 > this.ids.length) {
      this.vals = this.vals.slice(this.head);
      this.bars = this.bars.slice(this.head);
      this.ids = this.ids.slice(this.head);
      this.head = 0;
    }
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const colors = [cfg.revStrengthColor, color.black, color.black, cfg.sellCol, cfg.buyCol, DEFAULT_PLOT_COL];
  return {
    init() {
      taStep.stoch(cfg.kLength);
      taCore.highestbars([], cfg.amp);
      taCore.lowestbars([], cfg.amp);
      const lo = new WindowExtreme(true, cfg.kLength);
      const hi = new WindowExtreme(false, cfg.kLength);
      const kSma = new WindowSma(cfg.kSmoothing);
      const atr = taStep.atr(100);
      const hb = new ExtremeBarStep(false, cfg.amp);
      const lb = new ExtremeBarStep(true, cfg.amp);
      const hAvg = new WindowSma(cfg.amp);
      const lAvg = new WindowSma(cfg.amp);
      const s = {
        lo,
        hi,
        kSma,
        atr,
        hb,
        lb,
        hAvg,
        lAvg,
        plots: colors.map(() => []),
        barColors: [],
        steps: [lo, hi, kSma, atr, hb, lb, hAvg, lAvg],
        vars: { t: 0, nt: 0, maxLow: NaN, minHigh: NaN, u: 0, d: 0, stoch: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const sl = s.lo.step(b.low);
      const st = 100 * (b.close - sl) / (s.hi.step(b.high) - sl);
      if (!Number.isNaN(st))
        v.stoch = st;
      const reversalStrength = s.kSma.step(v.stoch);
      const halfATR = s.atr.step(b.high, b.low, b.close) / 2;
      const hBar = s.hb.step(i, b.high);
      const lBar = s.lb.step(i, b.low);
      const hAvg = s.hAvg.step(b.high);
      const lAvg = s.lAvg.step(b.low);
      if (i === 0) {
        v.maxLow = b.low;
        v.minHigh = b.high;
      }
      const dev = cfg.devFactor * halfATR;
      const hPrice = bars[hBar < 0 ? i : hBar].high;
      const lPrice = bars[lBar < 0 ? i : lBar].low;
      const prevLow = i > 0 ? bars[i - 1].low : NaN;
      const prevHigh = i > 0 ? bars[i - 1].high : NaN;
      const tPrev = i > 0 ? v.t : NaN;
      const uPrev = i > 0 ? v.u : NaN;
      const dPrev = i > 0 ? v.d : NaN;
      if (v.nt === 1) {
        v.maxLow = max(lPrice, v.maxLow);
        if (lt(hAvg, v.maxLow) && lt(b.close, prevLow)) {
          v.t = 1;
          v.nt = 0;
          v.minHigh = hPrice;
        }
      } else {
        v.minHigh = min(hPrice, v.minHigh);
        if (gt(lAvg, v.minHigh) && gt(b.close, prevHigh)) {
          v.t = 0;
          v.nt = 1;
          v.maxLow = lPrice;
        }
      }
      let hi;
      let lo;
      if (v.t === 0) {
        v.u = !isNaN(tPrev) && tPrev !== 0 ? isNaN(dPrev) ? v.d : dPrev : isNaN(uPrev) ? v.maxLow : max(v.maxLow, uPrev);
        hi = v.u + dev;
        lo = v.u - dev;
      } else {
        v.d = !isNaN(tPrev) && tPrev !== 1 ? isNaN(uPrev) ? v.u : uPrev : isNaN(dPrev) ? v.minHigh : min(v.minHigh, dPrev);
        hi = v.d + dev;
        lo = v.d - dev;
      }
      const center = v.t === 0 ? v.u : v.d;
      if (lt(b.close, lo))
        s.barColors.push({ time: b.time, color: color.black });
      else if (gt(b.close, hi))
        s.barColors.push({ time: b.time, color: color.white });
      const time = b.time;
      s.plots[0][i] = { time, value: reversalStrength, color: colors[0] };
      s.plots[1][i] = { time, value: 80, color: colors[1] };
      s.plots[2][i] = { time, value: 20, color: colors[2] };
      s.plots[3][i] = { time, value: hi, color: colors[3] };
      s.plots[4][i] = { time, value: lo, color: colors[4] };
      s.plots[5][i] = { time, value: center, color: colors[5] };
    },
    result(s, bars) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice(),
          plot4: s.plots[4].slice(),
          plot5: s.plots[5].slice()
        },
        fills: [
          // fill(supplyZone, demandZone, color = color.new(#0fc5dd, 90), title = 'Zone Fill')
          { plot1: "plot1", plot2: "plot2", options: { color: String(color.new("#0fc5dd", 90)), title: "Zone Fill" } },
          // fill(centerPlot, hiBandPlot, title = 'High Ribbon Fill', color = sellCol)
          { plot1: "plot5", plot2: "plot3", options: { color: cfg.sellCol, title: "High Ribbon Fill" }, colors: bars.map(() => cfg.sellCol) },
          // fill(centerPlot, loBandPlot, title = 'Low Ribbon Fill', color = buyCol)
          { plot1: "plot5", plot2: "plot4", options: { color: cfg.buyCol, title: "Low Ribbon Fill" }, colors: bars.map(() => cfg.buyCol) }
        ],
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
var ReversalScalper20AdibNoorani = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ReversalScalper20AdibNoorani,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
