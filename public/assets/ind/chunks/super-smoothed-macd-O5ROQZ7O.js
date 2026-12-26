import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/super-smoothed-macd.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  fastLength: 12,
  slowLength: 26,
  signalLength: 9,
  smoothLength: 5,
  src: "close"
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "Fast Length", defval: 12, min: 1 },
  { id: "slowLength", type: "int", title: "Slow Length", defval: 26, min: 1 },
  { id: "signalLength", type: "int", title: "Signal Length", defval: 9, min: 1 },
  { id: "smoothLength", type: "int", title: "Smooth Length", defval: 5, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "Smoothed MACD", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "Signal", color: "#FF6D00", lineWidth: 2 },
  { id: "plot2", title: "Histogram", color: "#26A69A", lineWidth: 4, style: "histogram" }
];
var metadata = {
  title: "Super Smoothed MACD",
  shortTitle: "SSMACD",
  overlay: false
};
function study(inputs) {
  const { fastLength, slowLength, signalLength, smoothLength, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const warmup = slowLength + smoothLength;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const fast = taStep.ema(fastLength);
      const slow = taStep.ema(slowLength);
      const smooth = taStep.ema(smoothLength);
      const signal = taStep.ema(signalLength);
      const s = {
        fast,
        slow,
        smooth,
        signal,
        hist: [],
        macdData: [],
        sigData: [],
        histData: [],
        steps: [fast, slow, smooth, signal],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.hist, s.macdData, s.sigData, s.histData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v0 = value(b);
      const rawMacd = s.fast.step(v0) - s.slow.step(v0);
      const smoothedMacd = s.smooth.step(rawMacd);
      const signalLine = s.signal.step(smoothedMacd);
      const v = smoothedMacd - signalLine;
      s.hist[i] = v;
      s.macdData[i] = { time, value: i < warmup ? NaN : smoothedMacd };
      s.sigData[i] = { time, value: i < warmup ? NaN : signalLine };
      if (i < warmup) {
        s.histData[i] = { time, value: NaN };
        return;
      }
      const prev = i > 0 ? s.hist[i - 1] : NaN;
      let color;
      if (v >= 0) {
        color = v > prev ? "#00E676" : "#26A69A";
      } else {
        color = v < prev ? "#FF5252" : "#EF5350";
      }
      s.histData[i] = { time, value: v, color };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.macdData.slice(), "plot1": s.sigData.slice(), "plot2": s.histData.slice() },
        hlines: [{ value: 0, options: { color: "#787B86", linestyle: "dashed", title: "Zero" } }]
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
var SuperSmoothedMACD = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  SuperSmoothedMACD,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
