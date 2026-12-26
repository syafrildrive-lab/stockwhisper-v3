import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/elliott-wave-oscillator-lazybear.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var V1 = (hex) => String(color.new(hex, 35));
var RED = V1("#FF0000");
var LIME = V1("#00FF00");
var plotConfig = [
  { id: "plot0", title: "EWO", color: LIME, lineWidth: 2, style: "histogram" }
];
var metadata = {
  title: "Elliot Wave Oscillator [LazyBear]",
  shortTitle: "EWO_LB",
  overlay: false
};
function study() {
  return {
    init() {
      const fast = taStep.ema(5);
      const slow = taStep.ema(35);
      const s = { fast, slow, plot0: [], steps: [fast, slow], vars: {}, lists: [], series: [] };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const s2 = (s.fast.step(b.close) ?? NaN) - (s.slow.step(b.close) ?? NaN);
      s.plot0[i] = { time: b.time, value: s2, color: !isNaN(s2) && !(s2 > 1e-10) ? RED : LIME };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() }
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}) {
  return fullResult(createRun(_inputs).update(bars));
}
var ElliottWaveOscillatorLazybear = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  ElliottWaveOscillatorLazybear,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
