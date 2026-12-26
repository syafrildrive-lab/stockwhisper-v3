import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/indicator-hawkeye-volume-indicator.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 200,
  divisor: 3.6
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 200 },
  { id: "divisor", type: "float", title: "divisor", defval: 3.6 }
];
var V1 = (hex) => String(color.new(hex, 35));
var GRAY = V1("#808080");
var GREEN = V1("#008000");
var RED = V1("#FF0000");
var BLUE = V1("#0000FF");
var plotConfig = [
  { id: "plot0", title: "Plot", color: GRAY, lineWidth: 5, style: "histogram", palette: [GRAY, GREEN, RED, BLUE] }
];
var metadata = {
  title: "HawkEye Volume Indicator [LazyBear]",
  shortTitle: "HVI_LB",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const { length, divisor } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const rangeSma = new WindowSma(length);
      const volSma = new WindowSma(length);
      const s = { rangeSma, volSma, plot0: [], steps: [rangeSma, volSma], vars: {}, lists: [], series: [] };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const r = b.high - b.low;
      const v = b.volume ?? NaN;
      const ra = s.rangeSma.step(r);
      const va = s.volSma.step(v);
      const p = i > 0 ? bars[i - 1] : void 0;
      const high1 = p ? p.high : NaN;
      const low1 = p ? p.low : NaN;
      const mid1 = p ? (p.high + p.low) / 2 : NaN;
      const u1 = mid1 + (high1 - low1) / divisor;
      const d1 = mid1 - (high1 - low1) / divisor;
      const c = b.close;
      const rEnabled = gt(r, ra) && lt(c, d1) && gt(v, va) || lt(c, mid1);
      const gEnabled = gt(c, mid1) || gt(r, ra) && gt(c, u1) && gt(v, va) || gt(b.high, high1) && lt(r, ra / 1.5) && lt(v, va) || lt(b.low, low1) && lt(r, ra / 1.5) && gt(v, va);
      const grEnabled = gt(r, ra) && gt(c, d1) && lt(c, u1) && gt(v, va) && lt(v, va * 1.5) && gt(v, p ? p.volume ?? NaN : NaN) || lt(r, ra / 1.5) && lt(v, va / 1.5) || gt(c, d1) && lt(c, u1);
      const vColor = grEnabled ? GRAY : gEnabled ? GREEN : rEnabled ? RED : BLUE;
      s.plot0[i] = { time: b.time, value: v, color: vColor };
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
var IndicatorHawkeyeVolumeIndicator = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  IndicatorHawkeyeVolumeIndicator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
