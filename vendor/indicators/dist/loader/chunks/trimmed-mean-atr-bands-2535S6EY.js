import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trimmed-mean-atr-bands.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  displayColCandles: true,
  displayBands: true,
  tmSrc: "close",
  trimPct: 25,
  tmLen: 66,
  atrLen: 18
};
var inputConfig = [
  { id: "displayColCandles", type: "bool", title: "Color candles", defval: true, group: "\u2727 DISPLAY \u2727" },
  { id: "displayBands", type: "bool", title: "Show bands", defval: true, group: "\u2727 DISPLAY \u2727" },
  { id: "tmSrc", type: "source", title: "TM source", defval: "close", group: "\u2727 CALCULATION \u2727" },
  { id: "trimPct", type: "int", title: "Trim amount (%)", defval: 25, min: 0, max: 49, group: "\u2727 CALCULATION \u2727" },
  { id: "tmLen", type: "int", title: "TM length", defval: 66, min: 1, group: "\u2727 CALCULATION \u2727" },
  { id: "atrLen", type: "int", title: "ATR length", defval: 18, min: 1, group: "\u2727 CALCULATION \u2727" }
];
var UP_COL = "rgb(0, 136, 100)";
var DOWN_COL = "rgb(120, 0, 32)";
var plotConfig = [
  { id: "plot0", title: "Upper band", color: DOWN_COL, lineWidth: 2, style: "linebr" },
  { id: "plot1", title: "Lower band", color: UP_COL, lineWidth: 2, style: "linebr" }
];
var metadata = {
  title: "Trimmed Mean ATR Bands [NJ]",
  shortTitle: "TMAB",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ascending = (a, b) => isNaN(a) ? isNaN(b) ? 0 : 1 : isNaN(b) ? -1 : a - b;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.tmSrc);
  const { tmLen, trimPct } = cfg;
  const trimCount = Math.floor(tmLen * trimPct / 100);
  const last = tmLen - 1 - trimCount;
  const step = last >= trimCount ? 1 : -1;
  const trimmedMean = (src, j) => {
    const values = [];
    for (let i = 0; i <= tmLen - 1; i++)
      values.push(j - i >= 0 ? src[j - i] : NaN);
    values.sort(ascending);
    let sum = 0;
    let count = 0;
    for (let i = trimCount; step > 0 ? i <= last : i >= last; i += step) {
      if (i < 0 || i >= values.length) {
        throw new Error(`Index ${i} is out of bounds, array size is ${values.length}`);
      }
      sum += values[i];
      count += 1;
    }
    return sum / count;
  };
  return {
    fullRunReason: () => isBarSource(cfg.tmSrc) ? null : "source of another study",
    init() {
      const atr = taStep.atr(cfg.atrLen);
      const s = {
        atr,
        src: [],
        plot0: [],
        plot1: [],
        candles: [],
        steps: [atr],
        vars: { NJ: 0 },
        lists: [],
        series: []
      };
      s.series = [s.src, s.plot0, s.plot1, s.candles];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      s.src[i] = value(b) ?? NaN;
      const atr = s.atr.step(b.high, b.low, b.close) ?? NaN;
      const tm = trimmedMean(s.src, i);
      const upperBand = tm + atr;
      const lowerBand = tm - atr;
      let NJ = s.vars.NJ;
      if (gt(b.high, upperBand))
        NJ = 1;
      if (lt(b.low, lowerBand))
        NJ = -1;
      s.vars.NJ = NJ;
      const sigCol = NJ === 1 ? UP_COL : NJ === -1 ? DOWN_COL : "transparent";
      const c = cfg.displayColCandles ? sigCol : "transparent";
      s.candles[i] = { time: b.time, open: b.open, high: b.high, low: b.low, close: b.close, color: c, wickColor: c, borderColor: c };
      s.plot0[i] = { time: b.time, value: NJ === -1 && cfg.displayBands ? upperBand : NaN, color: DOWN_COL };
      s.plot1[i] = { time: b.time, value: NJ === 1 && cfg.displayBands ? lowerBand : NaN, color: UP_COL };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        plotCandles: { coloredCandles: s.candles.slice() }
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
var TrimmedMeanAtrBands = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TrimmedMeanAtrBands,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
