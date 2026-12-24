import {
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cct-bbo.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 21,
  lengthMA: 13,
  src: "close"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 21, min: 1 },
  { id: "lengthMA", type: "int", title: "EMA Length", defval: 13, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "CCTBBO", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "EMA", color: "#FF6D00", lineWidth: 2 }
];
var hlineConfig = [
  { id: "hline_upper", price: 100, color: "#787B86", linestyle: "solid" },
  { id: "hline_mid", price: 50, color: "#787B86", linestyle: "dashed" },
  { id: "hline_lower", price: 0, color: "#787B86", linestyle: "solid" }
];
var fillConfig = [
  { id: "fill0", plot1: "hline_upper", plot2: "hline_lower", color: "#2962FF20" }
];
var metadata = {
  title: "CCT Bollinger Band Oscillator",
  shortTitle: "CCTBBO",
  overlay: false
};
function study(inputs) {
  const { length, lengthMA, src } = { ...defaultInputs, ...inputs };
  const source = barSource(src);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const sd = new WindowStdev(length);
      const sma = new WindowSma(length);
      const ema = taStep.ema(lengthMA);
      const s = { sd, sma, ema, cctData: [], emaData: [], steps: [sd, sma, ema], vars: {}, lists: [], series: [] };
      s.series = [s.cctData, s.emaData];
      return s;
    },
    bar(s, i, bars) {
      const v = source(bars[i]);
      const sd = s.sd.step(v);
      const sma = s.sma.step(v);
      const cctbbo = (v + sd * 2 - sma) / (sd * 4) * 100;
      const e = s.ema.step(cctbbo);
      s.cctData[i] = { time: bars[i].time, value: cctbbo ?? NaN };
      s.emaData[i] = { time: bars[i].time, value: e ?? NaN };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.cctData.slice(), "plot1": s.emaData.slice() },
        hlines: [
          { value: 100, options: { color: "#787B86", linestyle: "solid", title: "Upper" } },
          { value: 50, options: { color: "#787B86", linestyle: "dashed", title: "Mid" } },
          { value: 0, options: { color: "#787B86", linestyle: "solid", title: "Lower" } }
        ],
        fills: [
          { plot1: "hline_upper", plot2: "hline_lower", options: { color: "rgba(41, 98, 255, 0.12)" } }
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
var CCTBBO = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, hlineConfig, fillConfig };
export {
  CCTBBO,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
