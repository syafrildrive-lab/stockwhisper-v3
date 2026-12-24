import {
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/interpolated-median-volatility-lsma-otto.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  lsmalen: 30,
  sdlen: 20,
  prclen: 30,
  mult: 1.4
};
var inputConfig = [
  { id: "src", type: "source", title: "source", defval: "close" },
  { id: "lsmalen", type: "int", title: "lsma length", defval: 30 },
  { id: "sdlen", type: "int", title: "sd length", defval: 20 },
  { id: "prclen", type: "int", title: "percentile length", defval: 30 },
  { id: "mult", type: "float", title: "multiplier", defval: 1.4, step: 0.1 }
];
var UP = color.green;
var DOWN = color.purple;
var plotConfig = [
  { id: "plot0", title: "plot lsma", color: UP, lineWidth: 2 },
  { id: "plot1", title: "plot upperband", color: UP, lineWidth: 1 },
  { id: "plot2", title: "plot lowerband", color: UP, lineWidth: 1 }
];
var fillConfig = [
  { id: "fill0", plot1: "plot1", plot2: "plot0", color: String(color.new(UP, 75)) },
  { id: "fill1", plot1: "plot2", plot2: "plot0", color: String(color.new(UP, 75)) }
];
var metadata = {
  title: "Interpolated Median Volatility LSMA | Oquant",
  shortTitle: "Interpolated Median Volatility LSMA | Oquant",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var PercentileLinearStep = class {
  constructor(length, percentage) {
    this.length = length;
    this.percentage = percentage;
  }
  values = [];
  ids = [];
  bars = 0;
  stepped = false;
  pending = NaN;
  /** Insertion place of the pending value, place of the leaving value in the kept window (-1: none) */
  at = 0;
  leaving = -1;
  /** Value `p` of the window after the insertion and the removal */
  get(p) {
    const k = this.at;
    const r = this.leaving < 0 ? -1 : this.leaving < k ? this.leaving : this.leaving + 1;
    const q = r >= 0 && p >= r ? p + 1 : p;
    return q < k ? this.values[q] : q === k ? this.pending : this.values[q - 1];
  }
  step(v) {
    this.stepped = true;
    this.pending = v;
    const i = this.bars;
    const length = this.length;
    const values = this.values;
    let k = 0;
    while (k < values.length && !(values[k] >= v))
      k++;
    this.at = k;
    this.leaving = i >= length ? this.ids.indexOf(i - length) : -1;
    if (i < length - 1)
      return NaN;
    const pos = this.percentage / 100 * length - 0.5;
    if (pos <= 0)
      return this.get(0);
    if (pos >= length - 1)
      return this.get(length - 1);
    const lo = Math.floor(pos);
    const a = this.get(lo);
    return a + (pos - lo) * (this.get(lo + 1) - a);
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    const i = this.bars++;
    this.values.splice(this.at, 0, this.pending);
    this.ids.splice(this.at, 0, i);
    if (i >= this.length) {
      const old = this.ids.indexOf(i - this.length);
      this.values.splice(old, 1);
      this.ids.splice(old, 1);
    }
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        linreg: taStep.linreg(cfg.lsmalen, 0),
        stdev: new WindowStdev(cfg.sdlen),
        lsmaMedian: new PercentileLinearStep(cfg.prclen, 50),
        sdMedian: new PercentileLinearStep(cfg.prclen, 50),
        plot0: [],
        plot1: [],
        plot2: [],
        fillColors: [],
        candles: [],
        barColors: [],
        signals: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { signal: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.linreg, s.stdev, s.lsmaMedian, s.sdMedian];
      s.lists = [s.barColors, ...s.times];
      s.series = [s.plot0, s.plot1, s.plot2, s.fillColors, s.candles, s.signals, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const x = value(b);
      const lsmaraw = s.linreg.step(x);
      const sdraw = s.stdev.step(x);
      const lsma = s.lsmaMedian.step(lsmaraw);
      const sd = s.sdMedian.step(sdraw);
      const upper = lsma + sd * cfg.mult;
      const lower = lsma - sd * cfg.mult;
      const long = gt(b.close, upper);
      const short = lt(b.close, lower);
      if (long && !short)
        s.vars.signal = 1;
      if (short)
        s.vars.signal = -1;
      const signal = s.vars.signal;
      s.signals[i] = signal;
      const c = signal === 1 ? UP : signal === -1 ? DOWN : null;
      const t = b.time;
      const plotColor = c ?? "transparent";
      s.fillColors[i] = String(color.new(c ?? "#000000", 75));
      s.candles[i] = {
        time: b.time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: plotColor,
        borderColor: plotColor,
        wickColor: plotColor
      };
      if (c !== null)
        s.barColors.push({ time: t, color: c });
      s.plot0[i] = { time: t, value: lsma, color: plotColor };
      s.plot1[i] = { time: t, value: upper, color: plotColor };
      s.plot2[i] = { time: t, value: lower, color: plotColor };
      const prev = i > 0 ? s.signals[i - 1] : NaN;
      const over = signal > 0 && prev <= 0;
      const under = signal < 0 && prev >= 0;
      s.flags[0][i] = over;
      s.flags[1][i] = under;
      if (over)
        s.times[0].push(t);
      if (under)
        s.times[1].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      const fillColors = s.fillColors.slice();
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        fills: [
          { plot1: "plot1", plot2: "plot0", colors: fillColors },
          { plot1: "plot2", plot2: "plot0", colors: fillColors }
        ],
        // plotcandle(open, high, low, close, "bar color", colors, colors, colors, force_overlay = true)
        plotCandles: { barColorCandles: s.candles.slice() },
        barColors: s.barColors.slice(),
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
  { id: "alert0", title: "IMVL long", message: "IMVL long {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "IMVL short", message: "IMVL short {{exchange}}:{{ticker}}" }
];
var InterpolatedMedianVolatilityLSMAOtto = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig,
  alertConditions
};
export {
  InterpolatedMedianVolatilityLSMAOtto,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig
};
