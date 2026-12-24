import {
  WindowVwma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/vw-macd-v2.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  fastLength: 12,
  slowLength: 26,
  signalLength: 9,
  src: "close"
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "Fast Length", defval: 12, min: 1 },
  { id: "slowLength", type: "int", title: "Slow Length", defval: 26, min: 1 },
  { id: "signalLength", type: "int", title: "Signal Length", defval: 9, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "VWMACD", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "Signal", color: "#FF6D00", lineWidth: 2 },
  { id: "plot2", title: "Histogram", color: "#26A69A", lineWidth: 4, style: "histogram" }
];
var metadata = {
  title: "Volume Weighted MACD V2",
  shortTitle: "VWMACDV2",
  overlay: false
};
function study(inputs) {
  const { fastLength, slowLength, signalLength, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const warmup = slowLength;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const fast = new WindowVwma(fastLength);
      const slow = new WindowVwma(slowLength);
      const sig = taStep.ema(signalLength);
      const s = {
        fast,
        slow,
        sig,
        hist: [],
        macdData: [],
        sigData: [],
        histData: [],
        steps: [fast, slow, sig],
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
      const v = value(b);
      const vol = b.volume ?? 0;
      const macd = s.fast.step(v, vol) - s.slow.step(v, vol);
      const signal = s.sig.step(macd);
      const h = macd - signal;
      s.hist[i] = h;
      s.macdData[i] = { time, value: i < warmup || macd == null ? NaN : macd };
      s.sigData[i] = { time, value: i < warmup || signal == null ? NaN : signal };
      if (i < warmup || h == null) {
        s.histData[i] = { time, value: NaN };
      } else {
        const prev = i > 0 ? s.hist[i - 1] ?? NaN : NaN;
        let color;
        if (h >= 0) {
          color = h > prev ? "#00E676" : "#26A69A";
        } else {
          color = h < prev ? "#FF5252" : "#EF5350";
        }
        s.histData[i] = { time, value: h, color };
      }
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
var VWMACDV2 = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  VWMACDV2,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
