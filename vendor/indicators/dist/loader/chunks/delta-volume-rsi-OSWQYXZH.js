import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/delta-volume-rsi.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  period: 14
};
var inputConfig = [
  { id: "period", type: "int", title: "RSI Period", defval: 14 }
];
var plotConfig = [
  { id: "plot0", title: "Delta Volume RSI", color: color.green, lineWidth: 2 }
];
var metadata = {
  title: "Delta Volume RSI",
  shortTitle: "Delta Volume RSI",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const { period } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const gains = taStep.rma(period);
      const losses = taStep.rma(period);
      const s = { gains, losses, plot0: [], steps: [gains, losses], vars: {}, lists: [], series: [] };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const prev = i > 0 ? bars[i - 1].close : NaN;
      const v = b.volume ?? NaN;
      const d = gt(b.close, prev) ? v : lt(b.close, prev) ? -v : 0;
      const gains = s.gains.step(gt(d, 0) ? d : 0);
      const lossesRaw = s.losses.step(lt(d, 0) ? -d : 0);
      const losses = eq(lossesRaw, 0) ? 1e-4 : lossesRaw;
      const fr = gains / losses;
      const rsi = 100 - 100 / (1 + fr);
      s.plot0[i] = { time: b.time, value: Number.isFinite(rsi) ? rsi : NaN, color: ge(rsi, 50) ? color.green : color.red };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines: [
          { value: 70, options: { title: "Overbought", color: color.red, linestyle: "dashed" } },
          { value: 50, options: { title: "Middle", color: color.gray, linestyle: "dashed" } },
          { value: 30, options: { title: "Oversold", color: color.green, linestyle: "dashed" } }
        ]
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
var DeltaVolumeRsi = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  DeltaVolumeRsi,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
