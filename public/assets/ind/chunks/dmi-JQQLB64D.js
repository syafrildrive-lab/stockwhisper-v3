import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/dmi.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  adxSmoothing: 14,
  diLength: 14
};
var inputConfig = [
  { id: "adxSmoothing", type: "int", title: "ADX Smoothing", defval: 14, min: 1, tooltip: "Smoothing period of the ADX line." },
  { id: "diLength", type: "int", title: "DI Length", defval: 14, min: 1, tooltip: "The time period to be used in calculating the DI (Directional Indicator)." }
];
var plotConfig = [
  { id: "plot0", title: "ADX", color: "#F50057", lineWidth: 1 },
  { id: "plot1", title: "+DI", color: "#2962FF", lineWidth: 1 },
  { id: "plot2", title: "-DI", color: "#FF6D00", lineWidth: 1 }
];
var metadata = {
  title: "Directional Movement Index",
  shortTitle: "DMI",
  overlay: false
};
function study(inputs) {
  const { adxSmoothing, diLength } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const dmi = taStep.dmi(diLength, adxSmoothing);
      const s = { dmi, adx: [], plus: [], minus: [], steps: [dmi], vars: {}, lists: [], series: [] };
      s.series = [s.adx, s.plus, s.minus];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const [plus, minus, adx] = s.dmi.step(b.high, b.low, b.close);
      s.adx[i] = { time: b.time, value: adx ?? NaN };
      s.plus[i] = { time: b.time, value: plus ?? NaN };
      s.minus[i] = { time: b.time, value: minus ?? NaN };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.adx.slice(),
          "plot1": s.plus.slice(),
          "plot2": s.minus.slice()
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
var DMI = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  DMI,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
