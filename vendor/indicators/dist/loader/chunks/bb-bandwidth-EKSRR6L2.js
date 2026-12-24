import {
  WindowExtreme,
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/bb-bandwidth.ts
var defaultInputs = {
  length: 20,
  src: "close",
  mult: 2,
  expansionLength: 125,
  contractionLength: 125
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 20, min: 1, tooltip: "The time period to be used in calculating the SMA which creates the base for the Upper and Lower Bands" },
  { id: "src", type: "source", title: "Source", defval: "close", tooltip: "The price of each bar used in the calculation." },
  { id: "mult", type: "float", title: "StdDev", defval: 2, min: 1e-3, max: 50, tooltip: "The number of Standard Deviations away from the SMA that the Upper and Lower Bands should be." },
  { id: "expansionLength", type: "int", title: "Highest Expansion Length", defval: 125, min: 1, tooltip: "Number of bars over which the Highest Expansion line takes the highest BBW.", display: "none" },
  { id: "contractionLength", type: "int", title: "Lowest Contraction Length", defval: 125, min: 1, tooltip: "Number of bars over which the Lowest Contraction line takes the lowest BBW.", display: "none" }
];
var plotConfig = [
  { id: "plot0", title: "Bollinger BandWidth", color: "#2962FF", lineWidth: 1 },
  { id: "plot1", title: "Highest Expansion", color: "#F2364580", lineWidth: 1 },
  { id: "plot2", title: "Lowest Contraction", color: "#08998180", lineWidth: 1 }
];
var metadata = {
  title: "Bollinger BandWidth",
  shortTitle: "BBW",
  overlay: false
};
var plotValue = (v) => v == null || !Number.isFinite(v) ? NaN : v;
function study(inputs) {
  const { length, src, mult, expansionLength, contractionLength } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const basis = new WindowSma(length);
      const dev = new WindowStdev(length);
      const high = new WindowExtreme(false, expansionLength);
      const low = new WindowExtreme(true, contractionLength);
      const s = {
        basis,
        dev,
        high,
        low,
        bbwData: [],
        highData: [],
        lowData: [],
        steps: [basis, dev, high, low],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.bbwData, s.highData, s.lowData];
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      const v = value(bars[i]);
      const b = s.basis.step(v);
      const d = s.dev.step(v) * mult;
      const u = b + d;
      const l = b - d;
      let bbw;
      if (u == null || l == null || b == null || isNaN(u) || isNaN(l) || isNaN(b)) {
        bbw = NaN;
      } else {
        const w = u - l;
        bbw = b === 0 ? w === 0 ? NaN : w > 0 ? Infinity : -Infinity : w / b * 100;
      }
      s.bbwData[i] = { time: t, value: plotValue(bbw) };
      s.highData[i] = { time: t, value: plotValue(s.high.step(bbw)) };
      s.lowData[i] = { time: t, value: plotValue(s.low.step(bbw)) };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.bbwData.slice(),
          "plot1": s.highData.slice(),
          "plot2": s.lowData.slice()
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
var BBBandWidth = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  BBBandWidth,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
