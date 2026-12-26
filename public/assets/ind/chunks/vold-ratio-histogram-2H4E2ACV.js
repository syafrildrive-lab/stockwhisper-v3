import {
  WindowSum,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/vold-ratio-histogram.ts
import { math, color } from "oakscriptjs";
var defaultInputs = {
  length: 30,
  epsilon: 1
};
var inputConfig = [
  { id: "length", type: "int", title: "P\xE9riode de calcul (somme)", defval: 30, min: 1 },
  { id: "epsilon", type: "float", title: "Epsilon anti-division par z\xE9ro", defval: 1, min: 1e-6 }
];
var plotConfig = [
  { id: "plot0", title: "VOLD Log Ratio Histogram", color: color.green, lineWidth: 2, style: "histogram" }
];
var metadata = {
  title: "VOLD Ratio Histogram V2 - [Th16rry] ",
  shortTitle: "VOLD Ratio Histogram V2 - [Th16rry] ",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      math.sum([], cfg.length);
      const up = new WindowSum(cfg.length);
      const down = new WindowSum(cfg.length);
      const s = { up, down, plot0: [], steps: [up, down], vars: {}, lists: [], series: [] };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const sumUp = s.up.step(gt(b.close, b.open) ? b.volume ?? NaN : 0);
      const sumDown = s.down.step(gt(b.open, b.close) ? b.volume ?? NaN : 0);
      const v = Math.log((sumUp + cfg.epsilon) / (sumDown + cfg.epsilon));
      s.plot0[i] = { time: b.time, value: Number.isFinite(v) ? v : NaN, color: ge(v, 0) ? color.green : color.red };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines: [{ value: 0, options: { title: "\xC9quilibre", color: color.gray, linestyle: "dashed" } }]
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
var VoldRatioHistogram = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VoldRatioHistogram,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
