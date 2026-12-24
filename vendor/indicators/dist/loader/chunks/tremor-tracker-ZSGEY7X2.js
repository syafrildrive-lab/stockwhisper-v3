import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/tremor-tracker.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lowLimit: 1,
  highLimit: 2,
  volLength: 20,
  avgVolLookback: 200,
  maType: "SMA",
  showVolMA: true,
  showRawVol: true
};
var inputConfig = [
  { id: "lowLimit", type: "float", title: "Low Volatility Limit", defval: 1 },
  { id: "highLimit", type: "float", title: "High Volatility Limit", defval: 2 },
  { id: "volLength", type: "int", title: "Volatility MA Length", defval: 20, min: 1 },
  { id: "avgVolLookback", type: "int", title: "Average Volatility Lookback", defval: 200, min: 10 },
  { id: "maType", type: "string", title: "MA Type", defval: "SMA", options: ["SMA", "EMA", "WMA"] },
  { id: "showVolMA", type: "bool", title: "Show Volatility MA Line?", defval: true },
  { id: "showRawVol", type: "bool", title: "Show Raw Volatility Bars?", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Vol MA", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "Vol", color: color.lime, lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_base", price: 0, title: "Baseline (0)", color: color.gray, linestyle: "dashed" }
];
var metadata = {
  title: "Tremor Tracker [theUltimator5]",
  shortTitle: "Tremor Tracker [theUltimator5]",
  overlay: false
};
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      let volMA;
      if (cfg.maType === "EMA")
        volMA = taStep.ema(cfg.volLength);
      else if (cfg.maType === "WMA") {
        const m = taStep.wma();
        volMA = { step: (v) => m.step(v, cfg.volLength), commit: () => m.commit() };
      } else
        volMA = new WindowSma(cfg.volLength);
      const avgVol = new WindowSma(cfg.avgVolLookback);
      const s = { volMA, avgVol, plot0: [], plot1: [], steps: [volMA, avgVol], vars: {}, lists: [], series: [] };
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const volatility = (b.high / b.low - 1) * 100;
      const volMA = s.volMA.step(volatility);
      const avgVol = s.avgVol.step(volatility);
      s.plot0[i] = { time: b.time, value: cfg.showVolMA ? fin(volMA) : NaN, color: color.blue };
      const volRatio = volatility / avgVol;
      const c = lt(volRatio, cfg.lowLimit) ? color.lime : lt(volRatio, cfg.highLimit) ? color.yellow : color.fuchsia;
      s.plot1[i] = { time: b.time, value: cfg.showRawVol ? fin(volatility) : NaN, color: c };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: [{ value: 0, options: { title: "Baseline (0)", color: color.gray, linestyle: "dashed" } }]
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
var TremorTracker = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig
};
export {
  TremorTracker,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
