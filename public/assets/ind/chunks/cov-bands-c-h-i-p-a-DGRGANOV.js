import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cov-bands-c-h-i-p-a.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 46,
  upperBandMulti: 1.2,
  lowerBandMulti: 0.3,
  stddev: 31
};
var inputConfig = [
  { id: "length", type: "int", title: "Period Length", defval: 46, group: "Indicator Inputs" },
  { id: "upperBandMulti", type: "float", title: "Upper Band Multiplier", defval: 1.2, step: 0.02, group: "Indicator Inputs" },
  { id: "lowerBandMulti", type: "float", title: "Lower Band Multiplier", defval: 0.3, step: 0.02, group: "Indicator Inputs" },
  { id: "stddev", type: "int", title: "Standard Deviation", defval: 31, group: "Indicator Inputs" }
];
var GRAY = String(color.rgb(150, 150, 160));
var GRAY_FADE = String(color.new(color.rgb(150, 150, 160), 70));
var LONG_COL = String(color.rgb(0, 180, 255));
var SHORT_COL = String(color.rgb(255, 80, 60));
var SHOW_LAST = 1e4;
var plotConfig = [
  { id: "plot0", title: "Upper Band", color: GRAY, lineWidth: 1 },
  { id: "plot1", title: "Lower Band", color: GRAY, lineWidth: 1 }
];
var metadata = {
  title: "COV Bands ~ C H I P A",
  shortTitle: "COV Bands ~ C H I P A",
  overlay: false
};
var gt = (a, b) => a - b > 1e-10;
var fin = (v) => Number.isFinite(v) ? v : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const mean = new WindowSma(cfg.length);
      const dev = new WindowStdev(cfg.stddev);
      const s = {
        mean,
        dev,
        plot0: [],
        plot1: [],
        candles: [],
        steps: [mean, dev],
        vars: { cb: 0, coloring: "transparent" },
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1, s.candles];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const c = b.close;
      const mean = s.mean.step(c);
      const stdDev = s.dev.step(c);
      const cov = stdDev / mean;
      const upper = mean + mean * cov * cfg.upperBandMulti;
      const lower = mean - mean * cov * cfg.lowerBandMulti;
      if (gt(c, upper))
        v.cb = 1;
      if (gt(lower, c))
        v.cb = -1;
      if (v.cb === 1)
        v.coloring = LONG_COL;
      else if (v.cb === -1)
        v.coloring = SHORT_COL;
      const coloring = v.coloring;
      s.candles[i] = {
        time: b.time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: coloring,
        wickColor: coloring,
        borderColor: coloring
      };
      s.plot0[i] = { time: b.time, value: fin(upper), color: GRAY };
      s.plot1[i] = { time: b.time, value: fin(lower), color: GRAY };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plot0.slice(),
          plot1: s.plot1.slice()
        },
        // fill(upper_plot, lower_plot, grayfade)
        fills: [{ plot1: "plot0", plot2: "plot1", options: { color: GRAY_FADE } }],
        plotCandles: { candleColoring: s.candles.slice(Math.max(0, n - SHOW_LAST)) }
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
var CovBands = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  CovBands,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
