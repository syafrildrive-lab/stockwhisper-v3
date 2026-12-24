import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/percentile-based-bb-trend-mattes.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 36,
  mult: 0.15,
  source: "close",
  smoothLength: 9
};
var inputConfig = [
  { id: "length", type: "int", title: "Lookback Length", defval: 36, min: 1 },
  { id: "mult", type: "float", title: "MAD Multiplier", defval: 0.15, min: 0.05, step: 0.05 },
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "smoothLength", type: "int", title: "EMA Smoothing Length for Trend Line", defval: 9, min: 1 }
];
var BULL = String(color.rgb(45, 162, 252));
var BEAR = String(color.rgb(113, 59, 249));
var plotConfig = [
  { id: "plot0", title: "pb_trend", color: "#4caf50", lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "Percentile-Based BB% Trend - Mattes",
  shortTitle: "PBB% Trend",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var div = (x, y) => y === 0 ? NaN : x / y;
var SortedWindow = class {
  constructor(length) {
    this.length = length;
  }
  values = [];
  bars = [];
  i = -1;
  v = NaN;
  k = 0;
  removedW = -1;
  stepped = false;
  step(i, v) {
    const values = this.values;
    let k = 0;
    while (k < values.length && !(values[k] >= v))
      k++;
    this.i = i;
    this.v = v;
    this.k = k;
    const removed = i >= this.length ? this.bars.indexOf(i - this.length) : -1;
    this.removedW = removed < 0 ? -1 : removed < k ? removed : removed + 1;
    this.stepped = true;
  }
  at(j) {
    const w = this.removedW >= 0 && j >= this.removedW ? j + 1 : j;
    return w < this.k ? this.values[w] : w === this.k ? this.v : this.values[w - 1];
  }
  /** percentile_linear_interpolation of the window of the stepped bar (na for the first `length - 1` bars) */
  percentile(percentage) {
    const length = this.length;
    if (this.i < length - 1)
      return NaN;
    const pos = percentage / 100 * length - 0.5;
    if (pos <= 0)
      return this.at(0);
    if (pos >= length - 1)
      return this.at(length - 1);
    const lo = Math.floor(pos);
    return this.at(lo) + (pos - lo) * (this.at(lo + 1) - this.at(lo));
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.values.splice(this.k, 0, this.v);
    this.bars.splice(this.k, 0, this.i);
    if (this.i >= this.length) {
      const old = this.bars.indexOf(this.i - this.length);
      this.values.splice(old, 1);
      this.bars.splice(old, 1);
    }
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.source);
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const s = {
        // p25 / p75: ta.percentile_linear_interpolation(source, length, 25 / 75), the same sorted window
        window: new SortedWindow(cfg.length),
        med: taStep.median(cfg.length),
        mad: taStep.median(cfg.length),
        ema: taStep.ema(cfg.smoothLength),
        pbTrend: [],
        plot0: [],
        candles: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { col: "#4caf50" },
        lists: [],
        series: []
      };
      s.steps = [s.window, s.med, s.mad, s.ema];
      s.lists = s.times;
      s.series = [s.pbTrend, s.plot0, s.candles, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const src = value(b);
      s.window.step(i, src);
      const p25 = s.window.percentile(25);
      const p75 = s.window.percentile(75);
      const med = s.med.step(src);
      const mad = s.mad.step(Math.abs(src - med));
      const basis = (p25 + p75) / 2;
      const dev = cfg.mult * mad;
      const upper = basis + dev;
      const lower = basis - dev;
      const pb = div(src - lower, upper - lower);
      const v = s.ema.step(pb);
      s.pbTrend[i] = v;
      const prev = i > 0 ? s.pbTrend[i - 1] : NaN;
      const positiveChange = gt(v, prev);
      const negativeChange = lt(v, prev);
      let col = s.vars.col;
      if (gt(v, 0) && positiveChange)
        col = BULL;
      if (gt(v, 0) && negativeChange)
        col = "#1095fa";
      if (lt(v, 0) && negativeChange)
        col = BEAR;
      if (lt(v, 0) && positiveChange)
        col = "#5418eb";
      s.vars.col = col;
      s.plot0[i] = { time: b.time, value: v, color: col };
      const syscol = gt(v, 0) ? BULL : BEAR;
      s.candles[i] = {
        time: b.time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: syscol,
        wickColor: syscol,
        borderColor: syscol,
        forceOverlay: true
      };
      const up = v > 0 && prev <= 0;
      const down = v < 0 && prev >= 0;
      s.flags[0][i] = up;
      s.flags[1][i] = down;
      if (up)
        s.times[0].push(b.time);
      if (down)
        s.times[1].push(b.time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines: [
          { value: 0, options: { title: "Midline", color: String(color.new(color.white, 60)), linestyle: "dotted" } }
        ],
        plotCandles: { BarColor: s.candles.slice() },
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
  { id: "alert0", title: "Bullish Trend Shift", message: "PBB% Trend crossing above midline" },
  { id: "alert1", title: "Bearish Trend Shift", message: "PBB% Trend crossing below midline" }
];
var PercentileBasedBbTrendMattes = {
  alertConditions,
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PercentileBasedBbTrendMattes,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
