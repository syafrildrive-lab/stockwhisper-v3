import {
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/bb-percent-b.ts
var defaultInputs = {
  length: 20,
  src: "close",
  mult: 2
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 20, min: 1, tooltip: "The time period to be used in calculating the SMA which creates the base for the Upper and Lower Bands" },
  { id: "src", type: "source", title: "Source", defval: "close", tooltip: "The price of each bar used in the calculation." },
  { id: "mult", type: "float", title: "StdDev", defval: 2, min: 1e-3, max: 50, tooltip: "The number of Standard Deviations away from the SMA that the Upper and Lower Bands should be." }
];
var plotConfig = [
  { id: "plot0", title: "Bollinger Bands %b", color: "#2962FF", lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_top", price: 100, color: "transparent", linestyle: "solid", title: "" },
  { id: "hline_upper", price: 1, color: "#F2364580", linestyle: "dashed", title: "Overbought" },
  { id: "hline_mid", price: 0.5, color: "#2962FF80", linestyle: "solid", title: "Middle Band" },
  { id: "hline_lower", price: 0, color: "#08998180", linestyle: "dashed", title: "Oversold" },
  { id: "hline_bottom", price: -100, color: "transparent", linestyle: "solid", title: "" }
];
var fillConfig = [
  { id: "fill_ob", plot1: "hline_top", plot2: "hline_upper", color: "#F2364519" },
  { id: "fill_mid", plot1: "hline_upper", plot2: "hline_lower", color: "#2962FF19" },
  { id: "fill_os", plot1: "hline_lower", plot2: "hline_bottom", color: "#08998119" }
];
var metadata = {
  title: "Bollinger Bands %b",
  shortTitle: "BB %b",
  overlay: false
};
function study(inputs) {
  const { length, src, mult } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const basis = new WindowSma(length);
      const dev = new WindowStdev(length);
      const s = { basis, dev, plotData: [], steps: [basis, dev], vars: {}, lists: [], series: [] };
      s.series = [s.plotData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = value(b);
      const basis = s.basis.step(v);
      const dev = s.dev.step(v) * mult;
      const u = basis + dev;
      const l = basis - dev;
      s.plotData[i] = { time: b.time, value: u === l ? NaN : (v - l) / (u - l) };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.plotData.slice()
        }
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
var BBPercentB = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig
};
export {
  BBPercentB,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
