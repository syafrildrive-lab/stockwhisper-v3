import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/kerpd-noise-filter-kaufman-efficiency-ratio-and-price-density.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  threshold: 35,
  baseline: 0.35,
  calibration: 0.35
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 20 },
  { id: "threshold", type: "int", title: "Noise Threshold %", defval: 35 },
  { id: "baseline", type: "float", title: "Background Noise Baseline Decimal %", defval: 0.35, step: 0.025 },
  { id: "calibration", type: "float", title: "Background Noise Bouyancy Calibration Decimal %", defval: 0.35 }
];
var AQUA = String(color.new(color.aqua, 0));
var AQUA_NONE = String(color.new(color.aqua, 100));
var BLUE = String(color.new(color.blue, 0));
var BLUE_NONE = String(color.new(color.blue, 100));
var BASELINE_COL = String(color.new(color.white, 50));
var BUOYANCY_COL = String(color.new(color.teal, 90));
var plotConfig = [
  { id: "plot0", title: "KERPD Noise Filter Quiet", color: AQUA, lineWidth: 2 },
  { id: "plot1", title: "KERPD Noise Filter Loud", color: BLUE, lineWidth: 1 },
  { id: "plot2", title: "KERPD Background Noise Baseline %", color: BASELINE_COL, lineWidth: 1, style: "area" },
  { id: "plot3", title: "KERPD Background Noise Bouyancy %", color: BUOYANCY_COL, lineWidth: 1, style: "area" },
  { id: "plot4", title: "KERPD Tape Top Line", color: color.blue, lineWidth: 1, display: "none" },
  { id: "plot5", title: "KERPD Bottom Line", color: color.blue, lineWidth: 1, display: "none" }
];
var metadata = {
  title: "KERPD Noise Filter",
  shortTitle: "KERPD Noise Filter",
  overlay: false
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var lt = (a, b) => b - a > EPS;
var close = (bars, j) => j >= 0 ? bars[j].close : NaN;
var high = (bars, j) => j >= 0 ? bars[j].high : NaN;
var low = (bars, j) => j >= 0 ? bars[j].low : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length, threshold, baseline, calibration } = cfg;
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const hh = new WindowExtreme(false, length);
      const ll = new WindowExtreme(true, length);
      const s = { hh, ll, plots: [[], [], [], [], [], []], fillColors: [], steps: [hh, ll], vars: {}, lists: [], series: [] };
      s.series = [...s.plots, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const hh = s.hh.step(bar.high);
      const ll = s.ll.step(bar.low);
      const a = Math.abs(close(bars, i) - close(bars, i - length));
      let b = 0;
      for (let k = 0; k <= length - 1; k++)
        b = b + Math.abs(close(bars, i - k) - close(bars, i - k - 1));
      const er = a / b;
      const normKer = (er - 0) / (100 - 0) * 100 * 100;
      let numerPD = 0;
      for (let k = 0; k <= length - 1; k++)
        numerPD = numerPD + high(bars, i - k) - low(bars, i - k);
      const densoPD = hh - ll;
      const resultPD = numerPD / densoPD;
      const invertedPD = 1 / resultPD;
      const normPD = (invertedPD - 0) / (100 - 0) * 100 * 100;
      const merge = (normKer + normPD) / 2;
      const time = bar.time;
      const p = s.plots;
      p[0][i] = { time, value: fin(merge), color: le(threshold, merge) ? AQUA : AQUA_NONE };
      p[1][i] = { time, value: fin(merge), color: ge(threshold, merge) ? BLUE : BLUE_NONE };
      p[2][i] = { time, value: fin(normKer * baseline), color: BASELINE_COL };
      p[3][i] = { time, value: fin((100 - normKer) * calibration), color: BUOYANCY_COL };
      p[4][i] = { time, value: 0 };
      p[5][i] = { time, value: -3 };
      s.fillColors[i] = ge(merge, threshold) ? AQUA : lt(merge, threshold) ? BLUE : "transparent";
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice(),
          plot5: p[5].slice()
        },
        fills: [{ plot1: "plot4", plot2: "plot5", colors: s.fillColors.slice() }]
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
var KERPDNoiseFilter = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  KERPDNoiseFilter,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
