import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/quartile-for-loop.ts
import { color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Quartile For-Loop Postive Trend", message: "Quartile For-Loop Bullish Signal on: {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "Quartile For-Loop Negative Trend", message: "Quartile For-Loop Bearish Signal on: {{exchange}}:{{ticker}}" }
];
var defaultInputs = {
  qLength: 14,
  src: "close",
  typeSig: false,
  sl: 5,
  el: 55,
  thrUp: 35,
  thrDown: -5,
  paint: false,
  colScheme: "Default"
};
var inputConfig = [
  { id: "qLength", type: "int", title: "Quartile Length", defval: 14 },
  { id: "src", type: "source", title: "Calculation Source", defval: "close" },
  { id: "typeSig", type: "bool", title: "Use Alternate Signal?", defval: false },
  { id: "sl", type: "int", title: "Loop Start", defval: 5 },
  { id: "el", type: "int", title: "Loop End", defval: 55 },
  { id: "thrUp", type: "float", title: "Threshold Uptrend", defval: 35 },
  { id: "thrDown", type: "float", title: "Threshold Downtrend", defval: -5 },
  { id: "paint", type: "bool", title: "Colour Candles?", defval: false },
  { id: "colScheme", type: "string", title: "Color Scheme", defval: "Default", options: ["Default", "Modern", "Cool", "Alternate", "Bright"] }
];
var SCHEMES = {
  Default: ["#00ff73", "#ff0040", "#606060"],
  Modern: ["#23d7e4", "#e11179", "#707070"],
  Cool: ["#00ffcc", "#4e4f75", "#505050"],
  Alternate: ["#00ff80", "#ff6600", "#505050"],
  Bright: ["#e8ec00", "#f200fa", "#505050"]
};
var plotConfig = [
  { id: "plot0", title: "Score", color: "#606060", lineWidth: 3 },
  { id: "plot1", title: "Threshold Uptrend", color: String(color.new("#00ff73", 50)), lineWidth: 2 },
  { id: "plot2", title: "Threshold Downtrend", color: String(color.new("#ff0040", 50)), lineWidth: 2 },
  // Pine force_overlay = true: the SMA is drawn on the price pane
  { id: "plot3", title: "SMA", color: "#606060", lineWidth: 4, forceOverlay: true }
];
var metadata = {
  title: "Quartile For Loop [SeerQuant]",
  shortTitle: "QFL [SeerQuant]",
  overlay: false
};
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
var NearestRanks = class {
  constructor(length, percentages) {
    this.length = length;
    if (Math.trunc(length) <= 0) {
      throw new Error(`Invalid value of the 'length' argument (${Math.trunc(length).toFixed(1)}) in the 'percentile_nearest_rank' function. It must be > 0.`);
    }
    this.ranks = percentages.map((p) => Math.min(length, Math.max(1, Math.ceil(p / 100 * length))));
    this.out = percentages.map(() => NaN);
  }
  values = [];
  barIds = [];
  bar = 0;
  pending = NaN;
  stepped = false;
  ranks;
  out;
  /** The percentiles of the window with `v` (in `out`) */
  step(v) {
    this.stepped = true;
    this.pending = v;
    const i = this.bar;
    const values = this.values;
    if (i < this.length - 1) {
      this.out.fill(NaN);
      return this.out;
    }
    let k = 0;
    while (k < values.length && !(values[k] >= v))
      k++;
    let removed = -1;
    if (i >= this.length) {
      const p = this.barIds.indexOf(i - this.length);
      removed = p < 0 ? -1 : p < k ? p : p + 1;
    }
    const inserted = (m) => m < k ? values[m] : m === k ? v : values[m - 1];
    for (let r = 0; r < this.ranks.length; r++) {
      const j = this.ranks[r] - 1;
      this.out[r] = removed >= 0 && j >= removed ? inserted(j + 1) : inserted(j);
    }
    return this.out;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    const i = this.bar++;
    const v = this.pending;
    const values = this.values;
    let k = 0;
    while (k < values.length && !(values[k] >= v))
      k++;
    values.splice(k, 0, v);
    this.barIds.splice(k, 0, i);
    if (i >= this.length) {
      const old = this.barIds.indexOf(i - this.length);
      values.splice(old, 1);
      this.barIds.splice(old, 1);
    }
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const [bull, bear, neutral] = SCHEMES[cfg.colScheme] ?? SCHEMES.Default;
  const upCol = String(color.new(bull, 50));
  const downCol = String(color.new(bear, 50));
  const later = Math.min(cfg.sl, cfg.el) < 0;
  const scoreBar = (s, b, bars, n) => {
    const { aq } = s;
    const v = s.vars;
    const x = cfg.typeSig ? aq[b] : s.src[b];
    let sum = 0;
    const step = cfg.sl <= cfg.el ? 1 : -1;
    for (let i = cfg.sl; step > 0 ? i <= cfg.el : i >= cfg.el; i += step) {
      const past = b - i >= 0 && b - i < n ? aq[b - i] : NaN;
      sum += gt(x, past) ? 1 : -1;
    }
    const goLong = gt(sum, cfg.thrUp);
    const goShort = lt(sum, cfg.thrDown);
    if (goLong && !goShort)
      v.signal = 1;
    if (goShort)
      v.signal = -1;
    const signal = v.signal;
    const histColor = signal === 1 ? bull : signal === -1 ? bear : neutral;
    const current = gt(sum, cfg.thrUp) ? 1 : lt(sum, cfg.thrDown) ? -1 : 0;
    const bullishTransition = v.prevTrendState !== 1 && current === 1;
    const bearishTransition = v.prevTrendState !== -1 && current === -1;
    if (bullishTransition || bearishTransition)
      v.prevTrendState = current;
    const t = bars[b].time;
    const lo = aq[b] - aq[b] * 0.075;
    if (bullishTransition && !isNaN(lo)) {
      s.markers.push({
        time: t,
        position: "atPriceBottom",
        price: lo,
        shape: "labelUp",
        color: bull,
        text: "\u25B2",
        textColor: "#000000",
        size: "small",
        forceOverlay: true
      });
    }
    const hi = aq[b] + aq[b] * 0.075;
    if (bearishTransition && !isNaN(hi)) {
      s.markers.push({
        time: t,
        position: "atPriceTop",
        price: hi,
        shape: "labelDown",
        color: bear,
        text: "\u25BC",
        textColor: "#000000",
        size: "small",
        forceOverlay: true
      });
    }
    s.plots[0][b] = { time: t, value: sum, color: histColor };
    s.plots[3][b] = { time: t, value: s.smaArr[b], color: histColor };
    if (cfg.paint)
      s.barColors[b] = { time: t, color: histColor };
    [signal === 1, signal === -1].forEach((f, k) => {
      s.flags[k][b] = f;
      if (f)
        s.times[k].push(t);
    });
  };
  return {
    fullRunReason: () => !isBarSource(cfg.src) ? "source of another study" : later ? "negative loop bound (later bars)" : null,
    init() {
      const s = {
        ranks: new NearestRanks(cfg.qLength, [25, 50, 75]),
        sma: new WindowSma(14),
        src: [],
        aq: [],
        smaArr: [],
        plots: Array.from({ length: 4 }, () => []),
        barColors: [],
        flags: [[], []],
        times: [[], []],
        markers: [],
        steps: [],
        vars: { signal: 0, prevTrendState: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.ranks, s.sma];
      s.lists = [s.markers, ...s.times];
      s.series = [s.src, s.aq, s.smaArr, ...s.plots, s.barColors, ...s.flags];
      return s;
    },
    bar(s, b, bars) {
      const bar = bars[b];
      const src = value(bar);
      s.src[b] = src;
      const [q1, med, q3] = s.ranks.step(src);
      s.aq[b] = (q1 + 2 * med + q3) / 4;
      s.smaArr[b] = s.sma.step(bar.close);
      s.plots[1][b] = { time: bar.time, value: cfg.thrUp, color: upCol };
      s.plots[2][b] = { time: bar.time, value: cfg.thrDown, color: downCol };
      if (!later)
        scoreBar(s, b, bars, b + 1);
    },
    result(s, bars) {
      const n = bars.length;
      if (later)
        for (let b = 0; b < n; b++)
          scoreBar(s, b, bars, n);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice(), plot3: s.plots[3].slice() },
        markers: s.markers.slice(),
        barColors: cfg.paint ? s.barColors.slice() : [],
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
var QuartileForLoop = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  QuartileForLoop,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
