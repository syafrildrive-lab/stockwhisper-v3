import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/stochastic-heat-map.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  maType: "EMA",
  increment: 10,
  smooth: 2,
  smoothSlow: 21,
  plotNumber: 28,
  paintBars: true
};
var inputConfig = [
  { id: "maType", type: "string", title: "MA Type", defval: "EMA", options: ["EMA", "SMA", "WMA"] },
  { id: "increment", type: "int", title: "Increment", defval: 10, min: 1 },
  { id: "smooth", type: "int", title: "Smooth", defval: 2, min: 1 },
  { id: "smoothSlow", type: "int", title: "Slow Smooth", defval: 21, min: 1 },
  { id: "plotNumber", type: "int", title: "Plot Number", defval: 28, min: 1, max: 28 },
  { id: "paintBars", type: "bool", title: "Paint Bars", defval: true }
];
var plotConfig = [
  { id: "fast", title: "Fast", color: "#FFFFFF", lineWidth: 1 },
  { id: "slow", title: "Slow", color: "#FF9800", lineWidth: 1 },
  { id: "avg", title: "Avg Stochastic", color: "#2196F3", lineWidth: 2, style: "histogram" }
];
var metadata = {
  title: "Stochastic Heat Map",
  shortTitle: "SHM",
  overlay: false
};
function heatColor(v) {
  if (v >= 90)
    return "#cf0000";
  if (v >= 80)
    return "#f25811";
  if (v >= 70)
    return "#f29811";
  if (v >= 60)
    return "#eef211";
  if (v >= 50)
    return "#3af211";
  if (v >= 40)
    return "#11e7f2";
  if (v >= 30)
    return "#0093c9";
  if (v >= 20)
    return "#1176f2";
  if (v >= 10)
    return "#0f44f5";
  return "#02269e";
}
var WindowExtreme = class {
  constructor(lowest, length) {
    this.lowest = lowest;
    this.len = Math.trunc(length);
    this.zero = lowest ? -0 : 0;
  }
  vals = [];
  ids = [];
  head = 0;
  /** Non-na values committed */
  kept = 0;
  bars = 0;
  /** Preferred zeros in the queue */
  zeros = 0;
  pending = NaN;
  stepped = false;
  len;
  zero;
  beats(a, b) {
    return this.lowest ? a < b : a > b;
  }
  step(value) {
    this.stepped = true;
    this.pending = value;
    const own = Number.isFinite(value);
    const total = this.kept + (own ? 1 : 0);
    if (this.bars < this.len - 1 || total === 0)
      return NaN;
    let h = this.head;
    let z = this.zeros;
    if (h < this.ids.length && this.ids[h] < total - this.len) {
      if (Object.is(this.vals[h], this.zero))
        z--;
      h++;
    }
    const has = h < this.ids.length;
    let best;
    if (own) {
      best = has && !this.beats(value, this.vals[h]) ? this.vals[h] : value;
      if (Object.is(value, this.zero))
        z++;
    } else {
      best = this.vals[h];
    }
    return best === 0 && z > 0 ? this.zero : best;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.bars++;
    const v = this.pending;
    if (!Number.isFinite(v))
      return;
    while (this.ids.length > this.head && this.beats(v, this.vals[this.vals.length - 1])) {
      if (Object.is(this.vals.pop(), this.zero))
        this.zeros--;
      this.ids.pop();
    }
    this.vals.push(v);
    this.ids.push(this.kept);
    if (Object.is(v, this.zero))
      this.zeros++;
    this.kept++;
    while (this.head < this.ids.length && this.ids[this.head] < this.kept - this.len) {
      if (Object.is(this.vals[this.head], this.zero))
        this.zeros--;
      this.head++;
    }
    if (this.head > 1024 && this.head * 2 > this.ids.length) {
      this.vals.splice(0, this.head);
      this.ids.splice(0, this.head);
      this.head = 0;
    }
  }
};
var StochQueue = class {
  highest;
  lowest;
  previous = NaN;
  next = NaN;
  stepped = false;
  constructor(length) {
    this.highest = new WindowExtreme(false, length);
    this.lowest = new WindowExtreme(true, length);
  }
  step(source, high, low) {
    this.stepped = true;
    const lo = this.lowest.step(low);
    const k = 100 * (source - lo) / (this.highest.step(high) - lo);
    this.next = Number.isNaN(k) ? this.previous : k;
    return this.next;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.previous = this.next;
    this.highest.commit();
    this.lowest.commit();
  }
};
function maStep(length, maType) {
  switch (maType) {
    case "SMA": {
      const m = taStep.sma();
      return { step: (v) => m.step(v, length), commit: () => m.commit() };
    }
    case "WMA": {
      const m = taStep.wma();
      return { step: (v) => m.step(v, length), commit: () => m.commit() };
    }
    case "EMA":
    default:
      return taStep.ema(length);
  }
}
function study(inputs) {
  const { maType, increment, smooth, smoothSlow, plotNumber, paintBars } = { ...defaultInputs, ...inputs };
  const numLines = Math.min(plotNumber, 28);
  const warmup = numLines * increment;
  return {
    init() {
      const stochs = [];
      const smooths = [];
      for (let line = 1; line <= numLines; line++) {
        const period = line * increment;
        stochs.push(new StochQueue(period));
        smooths.push(maStep(smooth, maType));
      }
      const slow = maStep(smoothSlow, maType);
      const s = {
        stochs,
        smooths,
        slow,
        fastPlot: [],
        slowPlot: [],
        avgPlot: [],
        barColors: [],
        steps: [...stochs, ...smooths, slow],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = [s.fastPlot, s.slowPlot, s.avgPlot];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      let sum = 0;
      let count = 0;
      for (let line = 0; line < numLines; line++) {
        const v = s.smooths[line].step(s.stochs[line].step(b.close, b.high, b.low));
        if (!isNaN(v)) {
          sum += v;
          count++;
        }
      }
      const avg = count > 0 ? sum / count : NaN;
      const fast = isNaN(avg) ? NaN : avg / 100 * numLines;
      const slow = s.slow.step(fast);
      const t = b.time;
      s.fastPlot[i] = { time: t, value: i < warmup || isNaN(fast) ? NaN : fast };
      s.slowPlot[i] = { time: t, value: i < warmup || isNaN(slow) ? NaN : slow };
      s.avgPlot[i] = { time: t, value: i < warmup || isNaN(avg) ? NaN : avg, color: isNaN(avg) ? "#787B86" : heatColor(avg) };
      if (paintBars && i >= warmup && !isNaN(avg))
        s.barColors.push({ time: t, color: heatColor(avg) });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { fast: s.fastPlot.slice(), slow: s.slowPlot.slice(), avg: s.avgPlot.slice() },
        hlines: [
          { value: 50, options: { color: "#787B86", linestyle: "dashed", title: "Mid" } }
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
var StochasticHeatMap = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  StochasticHeatMap,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
