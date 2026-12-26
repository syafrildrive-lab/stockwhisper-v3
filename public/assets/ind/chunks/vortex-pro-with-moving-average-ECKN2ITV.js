import {
  WindowSma,
  WindowSum,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/vortex-pro-with-moving-average.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 14,
  maLength: 9,
  maType: "EMA"
};
var inputConfig = [
  { id: "length", type: "int", title: "Vortex Period", defval: 14, min: 2 },
  { id: "maLength", type: "int", title: "MA Period", defval: 9, min: 1 },
  { id: "maType", type: "string", title: "MA Type", defval: "EMA", options: ["EMA", "SMA", "HMA", "WMA"] }
];
var plotConfig = [
  { id: "plot0", title: "Vortex Pro", color: color.blue, lineWidth: 2 },
  { id: "plot1", title: "Vortex Pro MA", color: color.orange, lineWidth: 1 },
  { id: "plot2", title: "Zero Line", color: color.gray, lineWidth: 1 }
];
var metadata = {
  title: "Vortex Pro with Moving average [point algo]",
  shortTitle: "Vortex Pro with Moving average [point algo]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const green = String(color.new(color.green, 80));
  const red = String(color.new(color.red, 80));
  return {
    init(bars) {
      let ma;
      switch (cfg.maType) {
        case "EMA":
          ma = taStep.ema(cfg.maLength);
          break;
        case "SMA":
          ma = new WindowSma(cfg.maLength);
          break;
        case "HMA":
          if (Math.floor(cfg.maLength / 2) < 1 && bars.length > 0) {
            throw new Error("Error on bar 0: Invalid value of the 'length' argument (0.0) in the 'wma' function. It must be > 0.");
          }
          ma = taStep.hma(cfg.maLength);
          break;
        case "WMA": {
          const m = taStep.wma();
          ma = { step: (v) => m.step(v, cfg.maLength), commit: () => m.commit() };
          break;
        }
        default:
          ma = null;
      }
      const s = {
        tr: taStep.tr(false),
        sumPlus: new WindowSum(cfg.length),
        sumMinus: new WindowSum(cfg.length),
        sumTr: new WindowSum(cfg.length),
        ma,
        plot0: [],
        plot1: [],
        plot2: [],
        fill: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.tr, s.sumPlus, s.sumMinus, s.sumTr, ...ma ? [ma] : []];
      s.series = [s.plot0, s.plot1, s.plot2, s.fill];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const tr = s.tr.step(b.high, b.low, b.close);
      const vmPlus = i > 0 ? Math.abs(b.high - bars[i - 1].low) : NaN;
      const vmMinus = i > 0 ? Math.abs(b.low - bars[i - 1].high) : NaN;
      const sumPlus = s.sumPlus.step(vmPlus);
      const sumMinus = s.sumMinus.step(vmMinus);
      const sumTr = s.sumTr.step(tr);
      const vortexPro = (sumPlus / sumTr - sumMinus / sumTr) * 10;
      const ma = s.ma ? s.ma.step(vortexPro) : NaN;
      const time = b.time;
      s.plot0[i] = { time, value: fin(vortexPro), color: color.blue };
      s.plot1[i] = { time, value: fin(ma), color: color.orange };
      s.plot2[i] = { time, value: 0, color: color.gray };
      s.fill[i] = gt(vortexPro, 0) ? green : red;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        fills: [{ plot1: "plot0", plot2: "plot2", options: { title: "Vortex Zone Fill" }, colors: s.fill.slice() }]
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
var VortexProWithMovingAverage = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VortexProWithMovingAverage,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
