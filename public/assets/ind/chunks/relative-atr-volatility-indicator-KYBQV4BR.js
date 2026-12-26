import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/relative-atr-volatility-indicator.ts
import { taCore, taStep, color } from "oakscriptjs";
var defaultInputs = {
  atrLength: 14,
  windowLength: 100,
  topPercent: 80,
  bottomPercent: 20
};
var inputConfig = [
  { id: "atrLength", type: "int", title: "ATR Length", defval: 14 },
  { id: "windowLength", type: "int", title: "Rolling Window Length", defval: 100 },
  { id: "topPercent", type: "float", title: "Top Percentile", defval: 80 },
  { id: "bottomPercent", type: "float", title: "Bottom Percentile", defval: 20 }
];
var plotConfig = [
  { id: "plot0", title: "ATR", color: color.white, lineWidth: 1 },
  { id: "plot1", title: "Bottom X% Threshold", color: color.green, lineWidth: 1, display: "pane" },
  { id: "plot2", title: "Top X% Threshold", color: color.red, lineWidth: 1, display: "pane" },
  { id: "plot3", title: "Median ATR", color: color.gray, lineWidth: 1, display: "none" },
  { id: "plot4", title: "Top ATR Fill", color: "#2962FF", lineWidth: 1, display: "none" },
  { id: "plot5", title: "Bottom ATR Fill", color: "#2962FF", lineWidth: 1, display: "none" },
  { id: "plot6", title: "ATR Ratio (vs Upper Band)", color: color.red, lineWidth: 1, display: "status_line" },
  { id: "plot7", title: "ATR Ratio (vs Lower Band)", color: color.green, lineWidth: 1, display: "status_line" }
];
var metadata = {
  title: "Relative ATR Volatility",
  shortTitle: "Relative ATR Volatility",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var SortedWindow = class {
  constructor(length) {
    this.length = length;
  }
  values = [];
  bars = [];
  count = 0;
  /** The step of the current bar: its value, its insertion index, the post-insertion index of the value that leaves */
  v = NaN;
  k = 0;
  out = -1;
  stepped = false;
  step(v) {
    const values = this.values;
    let k = 0;
    while (k < values.length && !(values[k] >= v))
      k++;
    this.v = v;
    this.k = k;
    const i = this.count;
    if (i >= this.length) {
      const o = this.bars.indexOf(i - this.length);
      this.out = o < k ? o : o + 1;
    } else {
      this.out = -1;
    }
    this.stepped = true;
  }
  /** The value of rank `rank` (1-based) of the window with the value of the current bar */
  at(rank) {
    if (this.count < this.length - 1)
      return NaN;
    const r = rank - 1;
    const p = this.out >= 0 && r >= this.out ? r + 1 : r;
    if (p < this.k)
      return this.values[p];
    if (p === this.k)
      return this.v;
    return this.values[p - 1];
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    const i = this.count;
    this.values.splice(this.k, 0, this.v);
    this.bars.splice(this.k, 0, i);
    if (this.out >= 0) {
      this.values.splice(this.out, 1);
      this.bars.splice(this.out, 1);
    }
    this.count++;
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const length = cfg.windowLength;
  const rankOf = (percentage) => Math.min(length, Math.max(1, Math.ceil(percentage / 100 * length)));
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      taCore.percentile_nearest_rank([], length, 50);
      const atr = taStep.atr(cfg.atrLength);
      const window = new SortedWindow(length);
      const s = {
        atr,
        window,
        plots: Array.from({ length: 8 }, () => []),
        topColors: [],
        bottomColors: [],
        steps: [atr, window],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [...s.plots, s.topColors, s.bottomColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const atr = s.atr.step(b.high, b.low, b.close);
      s.window.step(atr);
      const bottom = s.window.at(rankOf(cfg.bottomPercent));
      const top = s.window.at(rankOf(cfg.topPercent));
      const center = s.window.at(rankOf(50));
      const isTop = ge(atr, top);
      const isBottom = le(atr, bottom);
      let topGradient = 0;
      let bottomGradient = 0;
      if (isTop && gt(top, 0))
        topGradient = (atr - top) / top;
      if (isBottom && gt(bottom, 0))
        bottomGradient = (bottom - atr) / bottom;
      topGradient = Math.min(topGradient, 1);
      bottomGradient = Math.min(bottomGradient, 1);
      s.topColors[i] = String(color.new(color.red, 90 - Math.trunc(topGradient * 80)));
      s.bottomColors[i] = String(color.new(color.green, 90 - Math.trunc(bottomGradient * 80)));
      const p = s.plots;
      p[0][i] = { time, value: fin(atr), color: color.white };
      p[1][i] = { time, value: fin(bottom), color: color.green };
      p[2][i] = { time, value: fin(top), color: color.red };
      p[3][i] = { time, value: fin(center), color: color.gray };
      p[4][i] = { time, value: fin(isTop ? atr : NaN) };
      p[5][i] = { time, value: fin(isBottom ? atr : NaN) };
      p[6][i] = { time, value: fin(atr / top), color: color.red };
      p[7][i] = { time, value: fin(atr / bottom), color: color.green };
    },
    result(s) {
      const plots = {};
      s.plots.forEach((pl, k) => {
        plots[`plot${k}`] = pl.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills: [
          // fill(topAtrFillPlot, topPlot, color.new(color.red, topTransparency))
          { plot1: "plot4", plot2: "plot2", colors: s.topColors.slice() },
          // fill(bottomAtrFillPlot, bottomPlot, color.new(color.green, bottomTransparency))
          { plot1: "plot5", plot2: "plot1", colors: s.bottomColors.slice() }
        ]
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
var RelativeAtrVolatility = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  createRun
};
export {
  RelativeAtrVolatility,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
