import {
  WindowSum,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cmo-for-loop-quantlapse.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 14,
  src: "close",
  LongThreshold: 25,
  ShortThreshold: -25
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 14 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "LongThreshold", type: "int", title: "Long Threshold", defval: 25 },
  { id: "ShortThreshold", type: "int", title: "Short Threshold", defval: -25 }
];
var LONG_COL = "#0dfb84";
var SHORT_COL = "#f8274a";
var FILL_COL = String(color.new(color.purple, 90));
var plotConfig = [
  { id: "plot0", title: "Overbought Level", color: color.white, lineWidth: 1 },
  { id: "plot1", title: "Oversold Level", color: color.white, lineWidth: 1 },
  { id: "plot2", title: "CMO For Loop", color: color.gray, lineWidth: 2, style: "histogram" }
];
var metadata = {
  title: "CMO For Loop | QuantLapse",
  shortTitle: "CMO For Loop \u2727\u02DA | QuantLapse",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length, LongThreshold, ShortThreshold } = cfg;
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const change = taStep.change();
      const sumUp = new WindowSum(length);
      const sumDown = new WindowSum(length);
      const s = {
        change,
        sumUp,
        sumDown,
        plot0: [],
        plot1: [],
        plot2: [],
        candles: [],
        markers: [],
        steps: [change, sumUp, sumDown],
        vars: { trendCMO: 0, prevSignalL: false, prevSignalS: false },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.plot0, s.plot1, s.plot2, s.candles];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const time = b.time;
      const m = s.change.step(value(b));
      const sumUp = s.sumUp.step(isNaN(m) ? NaN : Math.max(m, 0));
      const sumDown = s.sumDown.step(isNaN(m) ? NaN : -Math.min(m, 0));
      const cmo = 100 * (sumUp - sumDown) / (sumUp + sumDown);
      const longCondition1 = gt(cmo, LongThreshold);
      const shortCondition1 = lt(cmo, ShortThreshold);
      if (longCondition1 && !shortCondition1)
        v.trendCMO = 1;
      else if (shortCondition1)
        v.trendCMO = -1;
      const signalL = v.trendCMO === 1;
      const signalS = v.trendCMO === -1;
      const signalL1 = signalL && i > 0 && v.prevSignalS;
      const signalS1 = signalS && i > 0 && v.prevSignalL;
      v.prevSignalL = signalL;
      v.prevSignalS = signalS;
      const trendcolor = v.trendCMO === 1 ? LONG_COL : v.trendCMO === -1 ? SHORT_COL : color.gray;
      s.plot0[i] = { time, value: LongThreshold, color: color.white };
      s.plot1[i] = { time, value: ShortThreshold, color: color.white };
      s.plot2[i] = { time, value: Number.isFinite(cmo) ? cmo : NaN, color: trendcolor };
      if (signalL1)
        s.markers.push({ time, position: "belowBar", shape: "triangleUp", color: LONG_COL, size: "small", forceOverlay: true });
      if (signalS1)
        s.markers.push({ time, position: "aboveBar", shape: "triangleDown", color: SHORT_COL, size: "small", forceOverlay: true });
      s.candles[i] = {
        time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: trendcolor,
        wickColor: trendcolor,
        borderColor: trendcolor,
        forceOverlay: true
      };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        // hline(0, title = 'Zero Level', linestyle = hline.style_dotted): Pine default colour #787B86
        hlines: [{ value: 0, options: { title: "Zero Level", color: "#787B86", linestyle: "dotted" } }],
        // fill(plotLong, plotShort, color = color.new(color.purple, 90))
        fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "Plots Background", color: FILL_COL } }],
        markers: s.markers.slice(),
        plotCandles: { cmoCandles: s.candles.slice() }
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
var CmoForLoopQuantlapse = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  CmoForLoopQuantlapse,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
