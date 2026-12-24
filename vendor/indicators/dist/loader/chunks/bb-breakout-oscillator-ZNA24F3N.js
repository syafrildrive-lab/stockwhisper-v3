import {
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/bb-breakout-oscillator.ts
var defaultInputs = {
  length: 14,
  mult: 1,
  src: "close"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 14, min: 1 },
  { id: "mult", type: "float", title: "StdDev Mult", defval: 1, min: 0.01, step: 0.1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "Bull", color: "#26A69A", lineWidth: 2 },
  { id: "plot1", title: "Bear", color: "#EF5350", lineWidth: 2 },
  { id: "plot2", title: "Zero", color: "transparent", lineWidth: 0 }
];
var hlineConfig = [
  { value: 50, options: { color: "#787B86", linestyle: "dashed", title: "Midline" } }
];
var metadata = {
  title: "BB Breakout Oscillator",
  shortTitle: "BBBO",
  overlay: false
};
function study(inputs) {
  const { length, mult, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const sma = new WindowSma(length);
      const stdev = new WindowStdev(length);
      const s = {
        sma,
        stdev,
        aboveUpper: [],
        belowLower: [],
        bullPlot: [],
        bearPlot: [],
        zeroPlot: [],
        steps: [sma, stdev],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.aboveUpper, s.belowLower, s.bullPlot, s.bearPlot, s.zeroPlot];
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      const src0 = value(bars[i]);
      const m = s.sma.step(src0);
      const d = s.stdev.step(src0);
      const v = src0 ?? 0;
      if (m == null || d == null) {
        s.aboveUpper[i] = 0;
        s.belowLower[i] = 0;
      } else {
        s.aboveUpper[i] = v > m + d * mult ? 1 : 0;
        s.belowLower[i] = v < m - d * mult ? 1 : 0;
      }
      const warmup = length;
      let bull = NaN;
      let bear = NaN;
      if (!(i < warmup)) {
        let bullCount = 0;
        let bearCount = 0;
        for (let j = i - length + 1; j <= i; j++) {
          bullCount += s.aboveUpper[j];
          bearCount += s.belowLower[j];
        }
        bull = bullCount / length * 100;
        bear = bearCount / length * 100;
      }
      s.bullPlot[i] = { time: t, value: bull };
      s.bearPlot[i] = { time: t, value: bear };
      s.zeroPlot[i] = { time: t, value: 0 };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.bullPlot.slice(), "plot1": s.bearPlot.slice(), "plot2": s.zeroPlot.slice() },
        hlines: hlineConfig.map((h) => ({ value: h.value, options: h.options })),
        fills: [
          { plot1: "plot0", plot2: "plot2", options: { color: "rgba(38,166,154,0.15)" } },
          { plot1: "plot1", plot2: "plot2", options: { color: "rgba(239,83,80,0.15)" } }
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
var BBBreakoutOscillator = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  BBBreakoutOscillator,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
