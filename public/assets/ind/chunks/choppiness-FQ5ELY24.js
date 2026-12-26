import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/choppiness.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 14,
  offset: 0
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 14, min: 1 },
  { id: "offset", type: "int", title: "Offset", defval: 0, min: -500, max: 500 }
];
var plotConfig = [
  { id: "plot0", title: "CHOP", color: "#2962FF", lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_upper", price: 61.8, color: "#787B86", linestyle: "dashed", title: "Upper Band" },
  { id: "hline_mid", price: 50, color: "#787B8680", linestyle: "solid", title: "Middle Band" },
  { id: "hline_lower", price: 38.2, color: "#787B86", linestyle: "dashed", title: "Lower Band" }
];
var fillConfig = [
  { id: "fill_band", plot1: "hline_upper", plot2: "hline_lower", color: "#2962FF1A" }
];
var metadata = {
  title: "Choppiness Index",
  shortTitle: "CHOP",
  overlay: false
};
function study(inputs) {
  const { length, offset } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const atr1 = taStep.atr(1);
      const highest = new WindowExtreme(false, length);
      const lowest = new WindowExtreme(true, length);
      const s = { atr1, highest, lowest, atr1Arr: [], chop: [], steps: [atr1, highest, lowest], vars: {}, lists: [], series: [] };
      s.series = [s.atr1Arr, s.chop];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      s.atr1Arr[i] = s.atr1.step(b.high, b.low, b.close);
      const h = s.highest.step(b.high);
      const l = s.lowest.step(b.low);
      if (i < length - 1) {
        s.chop[i] = NaN;
        return;
      }
      const atr1Arr = s.atr1Arr;
      let sumATR = 0;
      for (let j = i - length + 1; j <= i; j++) {
        const atrVal = atr1Arr[j];
        if (atrVal != null && !isNaN(atrVal)) {
          sumATR += atrVal;
        }
      }
      if (h == null || l == null || h === l) {
        s.chop[i] = NaN;
      } else {
        const range = h - l;
        s.chop[i] = 100 * Math.log10(sumATR / range) / Math.log10(length);
      }
    },
    result(s, bars) {
      const chop = s.chop;
      const interval = barInterval(bars);
      const plotData = [];
      for (let i = 0; i < bars.length; i++) {
        if (i + offset < 0)
          continue;
        plotData.push({ time: barTime(bars, i + offset, interval), value: chop[i] });
      }
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": plotData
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
var Choppiness = {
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
  Choppiness,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
