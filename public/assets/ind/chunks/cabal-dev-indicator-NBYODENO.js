import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cabal-dev-indicator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  percentKLength: 15,
  percentDLength: 3,
  emaSignalLength: 15,
  smoothingPeriod: 5,
  overbought: 40,
  oversold: -40
};
var inputConfig = [
  { id: "percentKLength", type: "int", title: "Percent K Length", defval: 15, min: 1 },
  { id: "percentDLength", type: "int", title: "Percent D Length", defval: 3, min: 1 },
  { id: "emaSignalLength", type: "int", title: "EMA Signal Length", defval: 15, min: 1 },
  { id: "smoothingPeriod", type: "int", title: "Smoothing Period", defval: 5, min: 1 },
  { id: "overbought", type: "float", title: "Overbought", defval: 40, min: -100, max: 100 },
  { id: "oversold", type: "float", title: "Oversold", defval: -40, min: -100, max: 100 }
];
var plotConfig = [
  { id: "plot0", title: "Stochastic", color: color.green, lineWidth: 1 },
  { id: "plot1", title: "EMA", color: color.red, lineWidth: 1 },
  { id: "plot2", title: "Overbought Level", color: color.blue, lineWidth: 1, display: "none" },
  { id: "plot3", title: "Overbought SMI", color: color.blue, lineWidth: 1, display: "none" },
  { id: "plot4", title: "Oversold Level", color: color.blue, lineWidth: 1, display: "none" },
  { id: "plot5", title: "Oversold SMI", color: color.blue, lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Cabal Dev Indicator",
  shortTitle: "Cabal_Dev_iNDEX",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const ob = cfg.overbought;
  const os = cfg.oversold;
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const obFill = String(color.new(color.red, 60));
  const osFill = String(color.new(color.green, 60));
  return {
    init() {
      const s = {
        lowest: new WindowExtreme(true, cfg.percentKLength),
        highest: new WindowExtreme(false, cfg.percentKLength),
        avgrel: taStep.ema(cfg.percentDLength),
        avgdiff: taStep.ema(cfg.percentDLength),
        smoothed: new WindowSma(cfg.smoothingPeriod),
        signal: taStep.ema(cfg.emaSignalLength),
        plots: [[], [], [], [], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.lowest, s.highest, s.avgrel, s.avgdiff, s.smoothed, s.signal];
      s.series = [...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const ll = s.lowest.step(b.low);
      const hh = s.highest.step(b.high);
      const diff = hh - ll;
      const rdiff = b.close - (hh + ll) / 2;
      const avgrel = s.avgrel.step(rdiff);
      const avgdiff = s.avgdiff.step(diff);
      const smi = ne(avgdiff, 0) ? avgrel / (avgdiff / 2) * 100 : 0;
      const smiSmoothed = s.smoothed.step(smi);
      const emaSignal = s.signal.step(smiSmoothed);
      const t = b.time;
      const p = s.plots;
      p[0][i] = { time: t, value: fin(smiSmoothed), color: color.green };
      p[1][i] = { time: t, value: fin(emaSignal), color: color.red };
      p[2][i] = { time: t, value: ob };
      p[3][i] = { time: t, value: fin(gt(smiSmoothed, ob) ? smiSmoothed : ob) };
      p[4][i] = { time: t, value: os };
      p[5][i] = { time: t, value: fin(lt(smiSmoothed, os) ? smiSmoothed : os) };
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice(), plot4: p[4].slice(), plot5: p[5].slice() },
        hlines: [
          { value: ob, options: { title: "Overbought", color: color.gray, linestyle: "dashed" } },
          { value: os, options: { title: "Oversold", color: color.gray, linestyle: "dashed" } }
        ],
        fills: [
          // fill(p1, p2, color = color.new(color.red, 60), title = 'OverBought')
          { plot1: "plot2", plot2: "plot3", options: { title: "OverBought" }, colors: new Array(n).fill(obFill) },
          // fill(p3, p4, color = color.new(color.green, 60), title = 'OverSold')
          { plot1: "plot4", plot2: "plot5", options: { title: "OverSold" }, colors: new Array(n).fill(osFill) }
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
var CabalDevIndicator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  CabalDevIndicator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
