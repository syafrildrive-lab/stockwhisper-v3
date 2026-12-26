import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/indicators-volume-weighted-macd-histogram.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  slow: 12,
  fast: 26,
  signal: 9
};
var inputConfig = [
  { id: "slow", type: "int", title: "Short period", defval: 12 },
  { id: "fast", type: "int", title: "Long period", defval: 26 },
  { id: "signal", type: "int", title: "Smoothing period", defval: 9 }
];
var GREEN = "#008000";
var ORANGE = "#FF7F00";
var RED = "#FF0000";
var plotConfig = [
  { id: "plot0", title: "Plot", color: GREEN, lineWidth: 3, style: "histogram" }
];
var metadata = {
  title: "Volume Weighted MACD [LazyBear]",
  shortTitle: "VWMACD_LB",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const fastNum = taStep.ema(cfg.fast);
      const fastDen = taStep.ema(cfg.fast);
      const slowNum = taStep.ema(cfg.slow);
      const slowDen = taStep.ema(cfg.slow);
      const sig = taStep.ema(cfg.signal);
      const s = {
        fastNum,
        fastDen,
        slowNum,
        slowDen,
        sig,
        dm: [],
        plot0: [],
        steps: [fastNum, fastDen, slowNum, slowDen, sig],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.dm, s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const volume = b.volume ?? NaN;
      const volClose = (b.volume ?? NaN) * b.close;
      const maFast = s.fastNum.step(volClose) / s.fastDen.step(volume);
      const maSlow = s.slowNum.step(volClose) / s.slowDen.step(volume);
      const d = maSlow - maFast;
      const maSignal = s.sig.step(d);
      const dm = d - maSignal;
      s.dm[i] = dm;
      const prev = i > 0 ? s.dm[i - 1] : NaN;
      const c = ge(dm, 0) ? gt(dm, prev) ? GREEN : ORANGE : lt(dm, prev) ? RED : ORANGE;
      s.plot0[i] = { time: b.time, value: Number.isFinite(dm) ? dm : NaN, color: c };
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
var IndicatorsVolumeWeightedMacdHistogram = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  IndicatorsVolumeWeightedMacdHistogram,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
