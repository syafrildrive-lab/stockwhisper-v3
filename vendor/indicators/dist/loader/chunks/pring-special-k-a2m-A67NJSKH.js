import {
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/pring-special-k-a2m.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  maType: "SMA",
  maLength: 20,
  bbMult: 2
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  {
    id: "maType",
    type: "string",
    title: "Type",
    defval: "SMA",
    group: "Smoothing",
    options: ["None", "SMA", "SMA + Bollinger Bands", "EMA", "SMMA (RMA)", "WMA", "VWMA"]
  },
  { id: "maLength", type: "int", title: "Length", defval: 20, group: "Smoothing" },
  { id: "bbMult", type: "float", title: "BB StdDev", defval: 2, min: 1e-3, max: 50, step: 0.5, group: "Smoothing" }
];
var plotConfig = [
  { id: "plot0", title: "PSK", color: "#0ebb23", lineWidth: 2 },
  { id: "plot1", title: "Smoothing MA", color: color.blue, lineWidth: 1 },
  { id: "plot2", title: "Upper Band", color: color.green, lineWidth: 1, display: "none" },
  { id: "plot3", title: "Lower Band", color: color.green, lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Pring Special K|a2m",
  shortTitle: "Pring Special K|a2m",
  overlay: false
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var TERMS = [
  [10, 10, 1],
  [10, 15, 2],
  [10, 20, 3],
  [15, 30, 4],
  [50, 40, 1],
  [65, 65, 2],
  [75, 75, 3],
  [100, 100, 4],
  [130, 195, 1],
  [130, 265, 2],
  [130, 390, 3],
  [195, 530, 4]
];
var ROC_LENGTHS = [...new Set(TERMS.map(([r]) => r))];
var ROC_OF_TERM = TERMS.map(([r]) => ROC_LENGTHS.indexOf(r));
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const enableMA = cfg.maType !== "None";
  const isBB = cfg.maType === "SMA + Bollinger Bands";
  const maStep = () => {
    const len = cfg.maLength;
    switch (cfg.maType) {
      case "None":
        return null;
      case "EMA": {
        const m = taStep.ema(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "SMMA (RMA)": {
        const m = taStep.rma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, len), commit: () => m.commit() };
      }
      case "VWMA":
        return taStep.vwma(len);
      default: {
        const m = new WindowSma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
    }
  };
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const rocValues = new Array(ROC_LENGTHS.length);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        rocs: ROC_LENGTHS.map((r) => taStep.roc(r)),
        smas: TERMS.map(([, len]) => new WindowSma(len)),
        ma: enableMA ? maStep() : null,
        dev: isBB ? new WindowStdev(cfg.maLength) : null,
        plots: Array.from({ length: 4 }, () => []),
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [...s.rocs, ...s.smas, ...s.ma ? [s.ma] : [], ...s.dev ? [s.dev] : []];
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = value(b);
      for (let k = 0; k < s.rocs.length; k++)
        rocValues[k] = s.rocs[k].step(v);
      let psk = NaN;
      for (let k = 0; k < TERMS.length; k++) {
        const w = TERMS[k][2];
        const x = s.smas[k].step(rocValues[ROC_OF_TERM[k]]);
        const term = w === 1 ? x : x * w;
        psk = k === 0 ? term : psk + term;
      }
      const smoothingMA = s.ma ? s.ma.step(psk, b.volume ?? NaN) : NaN;
      const smoothingStDev = s.dev ? s.dev.step(psk) * cfg.bbMult : NaN;
      const p = s.plots;
      p[0][i] = { time, value: fin(psk), color: ge(psk, 0) ? "#0ebb23" : "#ff0000" };
      p[1][i] = { time, value: fin(smoothingMA), color: color.blue };
      p[2][i] = { time, value: isBB ? fin(smoothingMA + smoothingStDev) : NaN, color: color.green };
      p[3][i] = { time, value: isBB ? fin(smoothingMA - smoothingStDev) : NaN, color: color.green };
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      const fills = [{
        plot1: "plot2",
        plot2: "plot3",
        options: { title: "BB Fill" },
        colors: new Array(n).fill(isBB ? String(color.new(color.green, 90)) : "transparent")
      }];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice() },
        hlines: [{ value: 0, options: { title: "Zero", color: color.gray, linestyle: "dotted" } }],
        fills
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
var PringSpecialKA2m = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PringSpecialKA2m,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
