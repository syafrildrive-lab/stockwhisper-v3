import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/obv-oscillator-lazybear.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 20
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 20 }
];
var V1 = (hex) => String(color.new(hex, 35));
var GREEN = V1("#008000");
var RED = V1("#FF0000");
var SILVER = String(color.new("#C0C0C0", 70));
var plotConfig = [
  { id: "plot0", title: "OBV-Points", color: GREEN, lineWidth: 2 },
  { id: "plot1", title: "OBV", color: SILVER, lineWidth: 1, style: "area" }
];
var hlineConfig = [
  { id: "hline_0", price: 0, color: "#787B86", linestyle: "dashed", linewidth: 1, title: "Level" }
];
var metadata = {
  title: "On Balance Volume Oscillator [LazyBear]",
  shortTitle: "OBVOSC_LB",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const cum = taStep.cum();
      const ema = taStep.ema(cfg.length);
      const s = { cum, ema, plot0: [], plot1: [], steps: [cum, ema], vars: {}, lists: [], series: [] };
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const change = i > 0 ? b.close - bars[i - 1].close : NaN;
      const volume = b.volume ?? NaN;
      const os = s.cum.step(gt(change, 0) ? volume : lt(change, 0) ? -volume : 0 * volume);
      const average = s.ema.step(os);
      const osc = (os ?? NaN) - (average ?? NaN);
      s.plot0[i] = { time: b.time, value: osc, color: gt(osc, 0) ? GREEN : RED };
      s.plot1[i] = { time: b.time, value: osc };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: [{ value: 0, options: { title: "Level", color: "#787B86", linestyle: "dashed", linewidth: 1 } }]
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
var ObvOscillatorLazybear = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, hlineConfig };
export {
  ObvOscillatorLazybear,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
