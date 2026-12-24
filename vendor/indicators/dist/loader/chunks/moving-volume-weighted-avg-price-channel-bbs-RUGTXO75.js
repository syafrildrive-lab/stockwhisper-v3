import {
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/moving-volume-weighted-avg-price-channel-bbs.ts
import {
  color
} from "oakscriptjs";
var defaultInputs = {
  priceSource: "ohlc4",
  windowLen: 23,
  showBand1: true,
  percentBandMult1: 2,
  showBand2: false,
  stdDevBandMult1: 2.25,
  stdDevLen: 17
};
var inputConfig = [
  { id: "priceSource", type: "source", title: "Source", defval: "ohlc4", group: "CVWAP settings" },
  { id: "windowLen", type: "int", title: "VWAP Window Length (bars)", defval: 23, min: 1, max: 5e3, group: "CVWAP settings" },
  { id: "showBand1", type: "bool", title: "Show Percentage Bands", defval: true, group: "Bands settings" },
  { id: "percentBandMult1", type: "float", title: "Percentage Points", defval: 2, min: 0, step: 0.25, group: "Bands settings" },
  { id: "showBand2", type: "bool", title: "Show StdDev Bands", defval: false, group: "Bands settings" },
  { id: "stdDevBandMult1", type: "float", title: "StdDev Multiplier", defval: 2.25, min: 0, step: 0.25, group: "Bands settings" },
  { id: "stdDevLen", type: "int", title: "StdDev Length", defval: 17, min: 1, max: 999, step: 1, group: "Bands settings" }
];
var UPPER_PCT_COL = String(color.new(color.green, 50));
var LOWER_PCT_COL = String(color.new(color.red, 50));
var PCT_FILL_COL = String(color.new(color.green, 95));
var STD_COL = String(color.rgb(0, 64, 255, 60));
var STD_FILL_COL = String(color.rgb(0, 255, 255, 96));
var plotConfig = [
  { id: "plot0", title: "VWAP", color: color.yellow, lineWidth: 1 },
  { id: "plot1", title: "Upper Percentage Band", color: UPPER_PCT_COL, lineWidth: 1 },
  { id: "plot2", title: "Lower Percentage Band", color: LOWER_PCT_COL, lineWidth: 1 },
  { id: "plot3", title: "Upper StdDev Band", color: STD_COL, lineWidth: 1 },
  { id: "plot4", title: "Lower StdDev Band", color: STD_COL, lineWidth: 1 }
];
var fillConfig = [
  { id: "fill_pct", plot1: "plot1", plot2: "plot2", color: PCT_FILL_COL, title: "Percentage Band Fill" },
  { id: "fill_std", plot1: "plot3", plot2: "plot4", color: STD_FILL_COL, title: "StdDev Band Fill" }
];
var metadata = {
  title: "Moving Volume-Weighted Avg Price, % Channel, BBs v4.0.1",
  shortTitle: "MVWAP+",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const source = barSource(cfg.priceSource);
  const pct = cfg.percentBandMult1 / 100;
  return {
    fullRunReason: () => isBarSource(cfg.priceSource) ? null : "source of another study",
    init() {
      const dev = new WindowStdev(cfg.stdDevLen);
      const s = {
        dev,
        price: [],
        volume: [],
        plots: [[], [], [], [], []],
        pctFill: [],
        stdFill: [],
        steps: [dev],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.price, s.volume, ...s.plots, s.pctFill, s.stdFill];
      return s;
    },
    bar(s, k, bars) {
      const price = s.price;
      const volume = s.volume;
      price[k] = source(bars[k]);
      volume[k] = bars[k].volume ?? NaN;
      let sumPriceVolume = 0;
      let sumVol = 0;
      const last = Math.min(cfg.windowLen - 1, k);
      for (let i = 0; i <= last; i++) {
        const p = price[k - i];
        const v = volume[k - i];
        if (!isNaN(p) && !isNaN(v)) {
          sumPriceVolume += p * v;
          sumVol += v;
        }
      }
      const vwap = gt(sumVol, 0) ? sumPriceVolume / sumVol : NaN;
      const stdDev = s.dev.step(price[k]);
      const time = bars[k].time;
      const [p0, p1, p2, p3, p4] = s.plots;
      p0[k] = { time, value: vwap, color: color.yellow };
      p1[k] = { time, value: cfg.showBand1 ? vwap + vwap * pct : NaN, color: UPPER_PCT_COL };
      p2[k] = { time, value: cfg.showBand1 ? vwap - vwap * pct : NaN, color: LOWER_PCT_COL };
      p3[k] = { time, value: cfg.showBand2 ? vwap + stdDev * cfg.stdDevBandMult1 : NaN, color: STD_COL };
      p4[k] = { time, value: cfg.showBand2 ? vwap - stdDev * cfg.stdDevBandMult1 : NaN, color: STD_COL };
      s.pctFill[k] = PCT_FILL_COL;
      s.stdFill[k] = STD_FILL_COL;
    },
    result(s) {
      const [plot0, plot1, plot2, plot3, plot4] = s.plots.map((p) => p.slice());
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0, plot1, plot2, plot3, plot4 },
        fills: [
          { plot1: "plot1", plot2: "plot2", options: { title: "Percentage Band Fill" }, colors: s.pctFill.slice() },
          { plot1: "plot3", plot2: "plot4", options: { title: "StdDev Band Fill" }, colors: s.stdFill.slice() }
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
var MovingVolumeWeightedAvgPriceChannelBbs = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig
};
export {
  MovingVolumeWeightedAvgPriceChannelBbs,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig
};
