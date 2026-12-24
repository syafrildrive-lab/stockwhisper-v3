import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/weierstrass-function.ts
var defaultInputs = {
  invert: true,
  amplitude: 0.5,
  frequency: 3,
  scaleFactor: 1e-4,
  terms: 20
};
var inputConfig = [
  { id: "invert", type: "bool", title: "Invert", defval: true },
  { id: "amplitude", type: "float", title: "Amplitude Factor", defval: 0.5, min: 0.01, max: 1, step: 0.05 },
  { id: "frequency", type: "int", title: "Frequency Factor", defval: 3, min: 1 },
  { id: "scaleFactor", type: "float", title: "Scale Factor", defval: 1e-4, min: 1e-4, max: 1, step: 1e-4 },
  { id: "terms", type: "int", title: "Number of Terms", defval: 20, min: 1, max: 50 }
];
var UP_COLOR = "#00c3ff";
var DOWN_COLOR = "#fbc02d";
var plotConfig = [
  { id: "plot0", title: "Fractal Oscillator", color: UP_COLOR, lineWidth: 2 }
];
var metadata = {
  title: "Weierstrass Function",
  shortTitle: "Fractal Cycles",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { amplitude: a, frequency: b, scaleFactor, terms } = cfg;
  const sign = cfg.invert ? -1 : 1;
  return {
    init() {
      const s = { osc: [], plot0: [], steps: [], vars: {}, lists: [], series: [] };
      s.series = [s.osc, s.plot0];
      return s;
    },
    bar(s, indx, bars) {
      let fractalOsc = 0;
      for (let n = 0; n <= terms - 1; n++) {
        fractalOsc += Math.pow(a, n) * Math.cos(Math.pow(b, n) * indx * Math.PI * scaleFactor);
      }
      const osc = fractalOsc * sign;
      s.osc[indx] = osc;
      s.plot0[indx] = {
        time: bars[indx].time,
        value: osc,
        color: indx > 0 && gt(osc - s.osc[indx - 1], 0) ? UP_COLOR : DOWN_COLOR
      };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() }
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
var WeierstrassFunction = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  WeierstrassFunction,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
