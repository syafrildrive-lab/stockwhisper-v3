import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/neighboring-price-bands.ts
import { taStep, array, color } from "oakscriptjs";
var defaultInputs = {
  bufferSize: 200,
  k: 50,
  percentile: 90,
  smooth: 5
};
var inputConfig = [
  {
    id: "bufferSize",
    type: "int",
    title: "Historical Buffer (Bars)",
    defval: 200,
    min: 100,
    max: 2e4,
    tooltip: "Number of historical bars to keep in the price distribution."
  },
  {
    id: "k",
    type: "int",
    title: "Neighboring Range (K)",
    defval: 50,
    min: 5,
    tooltip: "Number of neighbors to check on each side of the current price position in the sorted distribution."
  },
  {
    id: "percentile",
    type: "float",
    title: "Percentile",
    defval: 90,
    min: 1,
    max: 99,
    tooltip: "Percentile rank used for the bands. 50 is the median. Higher values make the lower band lower and the upper band higher."
  },
  { id: "smooth", type: "int", title: "Smoothing", defval: 5, min: 1, tooltip: "SMA smoothing applied to the band averages." }
];
var BULL_COLOR = "#089981";
var BEAR_COLOR = "#f23645";
var plotConfig = [
  { id: "plot0", title: "Price", color: color.blue, lineWidth: 1, display: "none" },
  { id: "plot1", title: "Bullish Band", color: BULL_COLOR, lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "Bearish Band", color: BEAR_COLOR, lineWidth: 1, style: "linebr" },
  { id: "plot3", title: "Band Average", color: color.gray, lineWidth: 1, style: "linebr", display: "none" }
];
var metadata = {
  title: "Neighboring Price Bands [LuxAlgo]",
  shortTitle: "LuxAlgo - Neighboring Price Bands",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function getPercentile(arr, p) {
  const size = array.size(arr);
  if (size === 0)
    return NaN;
  const idx = (size - 1) * p / 100;
  const i1 = Math.floor(idx);
  const i2 = Math.ceil(idx);
  if (i1 === i2)
    return array.get(arr, i1);
  const v1 = array.get(arr, i1);
  const v2 = array.get(arr, i2);
  return v1 + (v2 - v1) * (idx - i1);
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { bufferSize, k, percentile, smooth } = cfg;
  const bullBg = String(color.new(BULL_COLOR, 85));
  const bearBg = String(color.new(BEAR_COLOR, 85));
  const bullTop = String(color.new(BULL_COLOR, 80));
  const bullBottom = String(color.new(BULL_COLOR, 100));
  const bearTop = String(color.new(BEAR_COLOR, 80));
  const bearBottom = String(color.new(BEAR_COLOR, 100));
  const removeValue = (sortedArray, val) => {
    if (!isNaN(val) && array.size(sortedArray) > 0) {
      const idx = array.binary_search_leftmost(sortedArray, val);
      if (idx < array.size(sortedArray) && eq(array.get(sortedArray, idx), val))
        array.remove(sortedArray, idx);
    }
  };
  const addValue = (sortedArray, val) => {
    if (!isNaN(val)) {
      let idx = 0;
      if (array.size(sortedArray) > 0) {
        idx = array.binary_search_leftmost(sortedArray, val);
        if (gt(val, array.get(sortedArray, idx)))
          idx += 1;
      }
      array.insert(sortedArray, idx, val);
    }
  };
  return {
    init() {
      const s = {
        smaBull: taStep.sma(),
        smaBear: taStep.sma(),
        finalBull: [],
        finalBear: [],
        finalAvg: [],
        plots: [[], [], [], []],
        bgColors: [],
        steps: [],
        vars: { priceArray: [], sortedArray: [] },
        lists: [],
        series: []
      };
      s.steps = [s.smaBull, s.smaBear];
      s.lists = [s.bgColors];
      s.series = [s.finalBull, s.finalBear, s.finalAvg, ...s.plots];
      return s;
    },
    copyVars: (v) => ({ priceArray: v.priceArray.slice(), sortedArray: v.sortedArray.slice() }),
    bar(s, i, bars) {
      const { priceArray, sortedArray } = s.vars;
      const time = bars[i].time;
      const close = bars[i].close;
      let bullVal = NaN;
      let bearVal = NaN;
      if (array.size(sortedArray) > 0) {
        const idx = array.binary_search_leftmost(sortedArray, close);
        const size = array.size(sortedArray);
        const bearStart = Math.max(0, idx - k);
        if (idx > bearStart)
          bearVal = getPercentile(array.slice(sortedArray, bearStart, idx), 100 - percentile);
        const bullEnd = Math.min(size - 1, idx + k);
        if (bullEnd > idx)
          bullVal = getPercentile(array.slice(sortedArray, idx, bullEnd + 1), percentile);
      }
      if (array.size(priceArray) >= bufferSize)
        removeValue(sortedArray, array.shift(priceArray));
      array.push(priceArray, close);
      addValue(sortedArray, close);
      const smoothedBull = s.smaBull.step(bullVal, smooth);
      const smoothedBear = s.smaBear.step(bearVal, smooth);
      const finalBull = !isNaN(bullVal) ? smoothedBull : NaN;
      const finalBear = !isNaN(bearVal) ? smoothedBear : NaN;
      const finalAvg = (finalBull + finalBear) / 2;
      s.finalBull[i] = finalBull;
      s.finalBear[i] = finalBear;
      s.finalAvg[i] = finalAvg;
      const p = s.plots;
      p[0][i] = { time, value: close };
      p[1][i] = { time, value: finalBull };
      p[2][i] = { time, value: finalBear };
      p[3][i] = { time, value: finalAvg };
      if (isNaN(bullVal))
        s.bgColors.push({ time, color: bullBg });
      if (isNaN(bearVal))
        s.bgColors.push({ time, color: bearBg });
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      const fills = [
        { plot1: "plot1", plot2: "plot3", gradient: {
          topValue: s.finalBull.slice(),
          bottomValue: s.finalAvg.slice(),
          topColor: new Array(n).fill(bullTop),
          bottomColor: new Array(n).fill(bullBottom)
        } },
        { plot1: "plot2", plot2: "plot3", gradient: {
          topValue: s.finalBear.slice(),
          bottomValue: s.finalAvg.slice(),
          topColor: new Array(n).fill(bearTop),
          bottomColor: new Array(n).fill(bearBottom)
        } }
      ];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice() },
        fills,
        bgColors: s.bgColors.slice()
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
var NeighboringPriceBands = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  NeighboringPriceBands,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
