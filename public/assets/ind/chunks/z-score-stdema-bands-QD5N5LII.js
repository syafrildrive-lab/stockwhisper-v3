import {
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/z-score-stdema-bands.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  source: "close",
  length: 50,
  stdEmaLength: 28,
  stdLengh: 1
};
var inputConfig = [
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "length", type: "int", title: "Z-Score Length", defval: 50 },
  { id: "stdEmaLength", type: "int", title: "STDEMA Length", defval: 28 },
  { id: "stdLengh", type: "float", title: "STD length", defval: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Z-Score", color: color.orange, lineWidth: 2 },
  { id: "plot1", title: "STDEMA Upper Band", color: color.green, lineWidth: 1 },
  { id: "plot2", title: "STDEMA Lower Band", color: color.red, lineWidth: 1 }
];
var metadata = {
  title: "Z-Score STDEMA Bands",
  shortTitle: "Z-Score STDEMA Bands",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.source);
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const mean = new WindowSma(cfg.length);
      const std = new WindowStdev(cfg.length);
      const zEma = taStep.ema(cfg.stdEmaLength);
      const zStd = new WindowStdev(cfg.stdEmaLength);
      const s = {
        mean,
        std,
        zEma,
        zStd,
        plots: [[], [], []],
        barColors: [],
        steps: [mean, std, zEma, zStd],
        vars: { col: null },
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const src = value(b);
      const mean = s.mean.step(src);
      const std = s.std.step(src);
      const z = (src - mean) / std;
      const zEma = s.zEma.step(z);
      const zStd = s.zStd.step(z);
      const up = zEma + zStd;
      const down = zEma - zStd;
      if (gt(z, 0) && gt(z, up))
        v.col = color.blue;
      if (lt(z, 0) && lt(z, down))
        v.col = color.yellow;
      if (v.col !== null)
        s.barColors.push({ time: b.time, color: v.col });
      s.plots[0][i] = { time: b.time, value: fin(z), color: color.orange };
      s.plots[1][i] = { time: b.time, value: fin(up), color: color.green };
      s.plots[2][i] = { time: b.time, value: fin(down), color: color.red };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice() },
        hlines: [
          { value: 0, options: { title: "Zero Line", color: color.gray, linestyle: "dashed", linewidth: 1 } },
          { value: 1, options: { title: "+1 SD", color: color.gray, linestyle: "dotted" } },
          { value: 2, options: { title: "+2 SD", color: color.gray, linestyle: "dotted" } },
          { value: 3, options: { title: "+3 SD", color: color.gray, linestyle: "dotted" } },
          { value: -1, options: { title: "-1 SD", color: color.gray, linestyle: "dotted" } },
          { value: -2, options: { title: "-2 SD", color: color.gray, linestyle: "dotted" } },
          { value: -3, options: { title: "-3 SD", color: color.gray, linestyle: "dotted" } }
        ],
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
var ZScoreStdemaBands = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ZScoreStdemaBands,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
