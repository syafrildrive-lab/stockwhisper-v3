import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-candle-coloring-v5.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  volLength: 20,
  lowMult: 0.7,
  midMult: 1.5,
  highMult: 2.5,
  ultraMult: 4
};
var inputConfig = [
  { id: "volLength", type: "int", title: "P\xE9riode moyenne volume", defval: 20 },
  { id: "lowMult", type: "float", title: "Volume faible", defval: 0.7 },
  { id: "midMult", type: "float", title: "Volume fort", defval: 1.5 },
  { id: "highMult", type: "float", title: "Volume extr\xEAme", defval: 2.5 },
  { id: "ultraMult", type: "float", title: "Volume ULTRA", defval: 4 }
];
var plotConfig = [
  { id: "plot0", title: "Plot", color: "#2962FF", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Volume Candle Coloring v5 (BARCOLOR STABLE)",
  shortTitle: "Volume Candle Coloring v5 (BARCOLOR STABLE)",
  overlay: true
};
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const bullCols = [color.aqua, color.lime, color.green, String(color.new(color.green, 40)), String(color.new(color.green, 70))];
  const bearCols = [color.fuchsia, color.orange, color.red, String(color.new(color.red, 40)), String(color.new(color.red, 70))];
  return {
    init() {
      const sma = new WindowSma(cfg.volLength);
      const s = { sma, plot0: [], barColors: [], steps: [sma], vars: {}, lists: [], series: [] };
      s.series = [s.plot0, s.barColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = b.volume ?? NaN;
      const ma = s.sma.step(v);
      const volLow = lt(v, ma * cfg.lowMult);
      const volNormal = ge(v, ma * cfg.lowMult) && lt(v, ma * cfg.midMult);
      const volHigh = ge(v, ma * cfg.midMult) && lt(v, ma * cfg.highMult);
      const volExtreme = ge(v, ma * cfg.highMult) && lt(v, ma * cfg.ultraMult);
      const volUltra = ge(v, ma * cfg.ultraMult);
      const bull = ge(b.close, b.open);
      const bear = lt(b.close, b.open);
      const level = [volUltra, volExtreme, volHigh, volNormal, volLow].indexOf(true);
      const c = level >= 0 && bull ? bullCols[level] : level >= 0 && bear ? bearCols[level] : color.gray;
      s.barColors[i] = { time: b.time, color: c };
      s.plot0[i] = { time: b.time, value: v };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plot0.slice()
        },
        barColors: s.barColors.slice()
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
var VolumeCandleColoringV5 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolumeCandleColoringV5,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
