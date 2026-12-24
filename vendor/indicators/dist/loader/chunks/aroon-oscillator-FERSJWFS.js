import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/aroon-oscillator.ts
var defaultInputs = {
  length: 14
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 14, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Oscillator", color: "#4CAF50", lineWidth: 1 },
  { id: "plot1", title: "", color: "transparent", lineWidth: 1, display: "none" }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, color: "#787B86", linestyle: "dashed", title: "Center" },
  { id: "hline_upper", price: 90, color: "#787B86", linestyle: "dashed", title: "Upper level" },
  { id: "hline_lower", price: -90, color: "#787B86", linestyle: "dashed", title: "Lower level" }
];
var metadata = {
  title: "Aroon Oscillator",
  shortTitle: "Aroon Osc",
  overlay: false
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const { length } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = { plotData: [], zeroData: [], fillColors: [], steps: [], vars: {}, lists: [], series: [] };
      s.series = [s.plotData, s.zeroData, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      let value = NaN;
      if (i >= length) {
        let highestIdx = i;
        let lowestIdx = i;
        let highestVal = -Infinity;
        let lowestVal = Infinity;
        for (let j = i - length; j <= i; j++) {
          if (bars[j].high > highestVal) {
            highestVal = bars[j].high;
            highestIdx = j;
          }
          if (bars[j].low < lowestVal) {
            lowestVal = bars[j].low;
            lowestIdx = j;
          }
        }
        const aroonUp = 100 * (length - (i - highestIdx)) / length;
        const aroonDown = 100 * (length - (i - lowestIdx)) / length;
        value = aroonUp - aroonDown;
      }
      const time = bars[i].time;
      s.plotData[i] = { time, value, color: ge(value, 0) ? "#4CAF50" : "#FF5252" };
      s.zeroData[i] = { time, value: 0 };
      s.fillColors[i] = ge(value, 0) ? "#4CAF501A" : "#FF52521A";
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.plotData.slice(),
          "plot1": s.zeroData.slice()
        },
        fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "Oscillator fill" }, colors: s.fillColors.slice() }]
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
var AroonOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig
};
export {
  AroonOscillator,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
