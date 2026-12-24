import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/macd-dema.ts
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
  { id: "plot0", title: "MACD", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "Signal", color: "#FF6D00", lineWidth: 2 },
  { id: "plot2", title: "Histogram", color: "#26A69A", lineWidth: 4, style: "histogram" }
];
var metadata = {
  title: "MACD DEMA",
  shortTitle: "MACDDEMA",
  overlay: false
};
function study(inputs) {
  const { fastLength, slowLength, signalLength, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const warmup = slowLength * 2;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const emas = [fastLength, fastLength, slowLength, slowLength, signalLength, signalLength].map((l) => taStep.ema(l));
      const s = { emas, hist: [], macdData: [], sigData: [], histData: [], steps: emas, vars: {}, lists: [], series: [] };
      s.series = [s.hist, s.macdData, s.sigData, s.histData];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const [e1, e2, e3, e4, e5, e6] = s.emas;
      const v = value(bars[i]);
      const emaFast = e1.step(v);
      const demaFast = emaFast * 2 - e2.step(emaFast);
      const emaSlow = e3.step(v);
      const demaSlow = emaSlow * 2 - e4.step(emaSlow);
      const macd = demaFast - demaSlow;
      const sigEma1 = e5.step(macd);
      const signal = sigEma1 * 2 - e6.step(sigEma1);
      const h = macd - signal;
      s.hist[i] = h;
      const out = i < warmup;
      s.macdData[i] = { time, value: out ? NaN : macd };
      s.sigData[i] = { time, value: out ? NaN : signal };
      if (out) {
        s.histData[i] = { time, value: NaN };
      } else {
        const prev = i > 0 ? s.hist[i - 1] : NaN;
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
        hlines: [{ value: 0, options: { color: "#787B86", linestyle: "dashed", title: "Zero" } }],
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { color: "rgba(33,150,243,0.15)" } }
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
var MACDDEMA = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MACDDEMA,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
