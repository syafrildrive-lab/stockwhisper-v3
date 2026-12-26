import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trend-predictor-ribbon.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  length: 10,
  multiplier: 2
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "length", type: "int", title: "Trend Length", defval: 10, min: 1 },
  { id: "multiplier", type: "float", title: "ATR Multiplier", defval: 2, min: 0.1 }
];
var BULL = String(color.new(color.green, 10));
var BEAR = String(color.new(color.red, 10));
var CLOUD_BULL = String(color.new(color.green, 85));
var CLOUD_BEAR = String(color.new(color.red, 85));
var FULLY_TRANSPARENT = String(color.new(color.blue, 100));
var plotConfig = [
  { id: "plot0", title: "Price Line", color: FULLY_TRANSPARENT, lineWidth: 1 },
  { id: "plot1", title: "Trend Line", color: BULL, lineWidth: 3 }
];
var metadata = {
  title: "Trend Predictor Ribbon Clone - Fixed",
  shortTitle: "Trend Predictor Ribbon Clone - Fixed",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var max = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
var min = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.min(a, b);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const atr = taStep.atr(cfg.length);
      const hma = taStep.hma(cfg.length);
      const s = {
        atr,
        hma,
        stop: [],
        pricePlot: [],
        stopPlot: [],
        fillColors: [],
        markers: [],
        steps: [atr, hma],
        vars: { trendStop: NaN, trendDir: 1 },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.stop, s.pricePlot, s.stopPlot, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const atr = s.atr.step(b.high, b.low, b.close);
      const hma = s.hma.step(value(b));
      const close = b.close;
      const longStop = hma - cfg.multiplier * atr;
      const shortStop = hma + cfg.multiplier * atr;
      let trendStop = v.trendStop;
      let trendDir = v.trendDir;
      if (isNaN(trendStop))
        trendStop = hma;
      if (trendDir === 1 && lt(close, trendStop)) {
        trendDir = -1;
        trendStop = shortStop;
      } else if (trendDir === -1 && gt(close, trendStop)) {
        trendDir = 1;
        trendStop = longStop;
      } else {
        trendStop = trendDir === 1 ? max(longStop, trendStop) : min(shortStop, trendStop);
      }
      v.trendStop = trendStop;
      v.trendDir = trendDir;
      s.stop[i] = trendStop;
      const t = b.time;
      s.pricePlot[i] = { time: t, value: close, color: FULLY_TRANSPARENT };
      s.stopPlot[i] = { time: t, value: trendStop, color: trendDir === 1 ? BULL : BEAR };
      s.fillColors[i] = trendDir === 1 ? CLOUD_BULL : CLOUD_BEAR;
      if (i < 1)
        return;
      const c1 = bars[i - 1].close;
      const stop1 = s.stop[i - 1];
      if (close > trendStop && c1 <= stop1) {
        s.markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: color.green, size: "small" });
      }
      if (close < trendStop && c1 >= stop1) {
        s.markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: color.red, size: "small" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.pricePlot.slice(), plot1: s.stopPlot.slice() },
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { title: "Trend Ribbon" }, colors: s.fillColors.slice() }
        ],
        markers: s.markers.slice()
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
var TrendPredictorRibbon = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TrendPredictorRibbon,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
