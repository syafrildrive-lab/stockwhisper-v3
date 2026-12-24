import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/stockbee-combobull.ts
var defaultInputs = {};
var inputConfig = [];
var DEFAULT_COLOR = "#2962FF";
var plotConfig = [
  { id: "plot0", title: "ComboBull", color: DEFAULT_COLOR, lineWidth: 1, style: "histogram" }
];
var metadata = {
  title: "ComboBull",
  shortTitle: "ComboBull",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study() {
  return {
    init() {
      const s = { plot0: [], steps: [], vars: {}, lists: [], series: [] };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      s.plot0[i] = comboBull(bars, i);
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
function comboBull(bars, i) {
  const b = bars[i];
  const p1 = i >= 1 ? bars[i - 1] : void 0;
  const close1 = p1 ? p1.close : NaN;
  const open1 = p1 ? p1.open : NaN;
  const volume1 = p1 ? p1.volume ?? NaN : NaN;
  const close2 = i >= 2 ? bars[i - 2].close : NaN;
  const volume = b.volume ?? NaN;
  const common = gt(volume, 1e5) && le(close1 / close2, 1.02);
  const dollarBO = ge(b.close - b.open, 0.9) && lt(close1 - open1, b.close - b.open) && common;
  const fourPerBO = ge(b.close / close1, 1.04) && gt(volume, volume1) && common;
  const cond = (dollarBO || fourPerBO) && gt(b.close, 3) && ge((b.close - b.low) / (b.high - b.low), 0.7);
  return { time: b.time, value: cond ? 1 : 0, color: DEFAULT_COLOR };
}
var StockbeeComboBull = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  StockbeeComboBull,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
