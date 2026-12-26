import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-with-ema-and-coloring-rules.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  emaLength: 500
};
var inputConfig = [
  { id: "emaLength", type: "int", title: "EMA Length", defval: 500, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Volume", color: color.blue, lineWidth: 3, style: "histogram" },
  { id: "plot1", title: "Volume EMA", color: color.red, lineWidth: 2 }
];
var metadata = {
  title: "Volume with EMA and Coloring Rules",
  shortTitle: "VolEMA",
  overlay: false,
  format: "volume"
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ema = taStep.ema(cfg.emaLength);
      const s = { ema, plot0: [], plot1: [], steps: [ema], vars: {}, lists: [], series: [] };
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const volume = b.volume ?? NaN;
      const volEMA = s.ema.step(volume);
      s.plot0[i] = { time: b.time, value: volume, color: gt(volume, volEMA) ? color.blue : color.white };
      s.plot1[i] = { time: b.time, value: volEMA, color: color.red };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, format: metadata.format },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() }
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
var VolumeWithEmaAndColoringRules = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolumeWithEmaAndColoringRules,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
