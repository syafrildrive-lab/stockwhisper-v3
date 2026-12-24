import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ma-adx.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  maLength: 34,
  adxLength: 14,
  adxThreshold: 18,
  src: "close"
};
var inputConfig = [
  { id: "maLength", type: "int", title: "MA Length", defval: 34, min: 1 },
  { id: "adxLength", type: "int", title: "ADX Length", defval: 14, min: 1 },
  { id: "adxThreshold", type: "int", title: "ADX MA Active", defval: 18, min: 0 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "MA", color: "#2962FF", lineWidth: 2 }
];
var metadata = {
  title: "Moving Average ADX",
  shortTitle: "MAADX",
  overlay: true
};
function study(inputs) {
  const { maLength, adxLength, adxThreshold, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const warmup = Math.max(maLength, 2 * adxLength);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const wma = taStep.wma();
      const s = {
        wma,
        plot: [],
        steps: [wma],
        vars: { smoothTR: 0, smoothPlusDM: 0, smoothMinusDM: 0, adx: 0 },
        lists: [],
        series: []
      };
      s.series = [s.plot];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const wma = s.wma.step(value(bars[i]), maLength);
      const high = bars[i].high;
      const low = bars[i].low;
      const prevHigh = i > 0 ? bars[i - 1].high : high;
      const prevLow = i > 0 ? bars[i - 1].low : low;
      const prevClose = i > 0 ? bars[i - 1].close : bars[i].close;
      const tr = Math.max(high - low, Math.abs(high - prevClose), Math.abs(low - prevClose));
      const plusDM = high - prevHigh > prevLow - low ? Math.max(high - prevHigh, 0) : 0;
      const minusDM = prevLow - low > high - prevHigh ? Math.max(prevLow - low, 0) : 0;
      if (i <= adxLength) {
        v.smoothTR += tr;
        v.smoothPlusDM += plusDM;
        v.smoothMinusDM += minusDM;
      } else {
        v.smoothTR = v.smoothTR - v.smoothTR / adxLength + tr;
        v.smoothPlusDM = v.smoothPlusDM - v.smoothPlusDM / adxLength + plusDM;
        v.smoothMinusDM = v.smoothMinusDM - v.smoothMinusDM / adxLength + minusDM;
      }
      const diPlus = v.smoothTR !== 0 ? v.smoothPlusDM / v.smoothTR * 100 : 0;
      const diMinus = v.smoothTR !== 0 ? v.smoothMinusDM / v.smoothTR * 100 : 0;
      const diSum = diPlus + diMinus;
      const dx = diSum !== 0 ? Math.abs(diPlus - diMinus) / diSum * 100 : 0;
      if (i === 2 * adxLength - 1) {
        v.adx = dx;
      } else if (i >= 2 * adxLength) {
        v.adx = (v.adx * (adxLength - 1) + dx) / adxLength;
      }
      const adx = v.adx;
      const t = bars[i].time;
      if (i < warmup) {
        s.plot[i] = { time: t, value: NaN };
        return;
      }
      let color = "#000000";
      if (adx > adxThreshold && diPlus > diMinus) {
        color = "#00FF00";
      } else if (adx > adxThreshold && diPlus < diMinus) {
        color = "#FF0000";
      }
      s.plot[i] = { time: t, value: wma, color };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot.slice() }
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
var MAADX = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MAADX,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
