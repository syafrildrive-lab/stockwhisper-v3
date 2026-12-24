import {
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/smoothed-source-weighted-ema.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  barColor: true,
  glow: true,
  plotLogic: false,
  smoothingLength: 32,
  emaLength: 36,
  upperWeight: 1.004,
  lowerWeight: 1.028
};
var T1 = "Length of the price's close Standard Deviations, the higher the value, the smoother(slower) the signal";
var T3 = "EMA's upper weight (smoothing the long condition), the more weight you add, the slower the long condition will be, since the long condition is ~Lower SD's close must be superior to this Weighted EMA~";
var T4 = "EMA's lower weight (smoothing the short condition), the more weight you add, the slower the short condition will be, since the short condition is ~Upper SD's close must be inferior to this Weighted EMA~";
var inputConfig = [
  { id: "barColor", type: "bool", title: "Bar Color", defval: true, inline: "A" },
  { id: "glow", type: "bool", title: "Make it Glow?", defval: true, inline: "A" },
  { id: "plotLogic", type: "bool", title: "Plot Indicator's Logic?", defval: false },
  { id: "smoothingLength", type: "int", title: "Smoothing Length", defval: 32, tooltip: T1 },
  { id: "emaLength", type: "int", title: "EMA Length", defval: 36 },
  { id: "upperWeight", type: "float", title: "EMA Upper Weight", defval: 1.004, step: 2e-3, tooltip: T3 },
  { id: "lowerWeight", type: "float", title: "EMA Lower Weight", defval: 1.028, step: 2e-3, tooltip: T4 }
];
var LONG = "#00ffbf";
var SHORT = "#ff0040";
var plotConfig = [
  { id: "plot0", title: "EMA", color: color.gray, lineWidth: 2 },
  { id: "plot1", title: "EMA", color: String(color.new(color.gray, 30)), lineWidth: 4 },
  { id: "plot2", title: "EMA", color: String(color.new(color.gray, 80)), lineWidth: 10 },
  { id: "plot3", title: "EMA", color: String(color.new(color.gray, 85)), lineWidth: 16 },
  { id: "plot4", title: "Upper EMA Weight", color: color.green, lineWidth: 1 },
  { id: "plot5", title: "Lower EMA Weight", color: color.red, lineWidth: 1 },
  { id: "plot6", title: "Upper Source", color: String(color.new(color.red, 85)), lineWidth: 1 },
  { id: "plot7", title: "Lower Source", color: String(color.new(color.lime, 85)), lineWidth: 1 },
  { id: "plot8", title: "Close", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "Smoothed Source Weighted EMA",
  shortTitle: "SS WEMA",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const NA = "transparent";
  const sourceUpCol = String(color.new(color.red, 85));
  const sourceDnCol = String(color.new(color.lime, 85));
  return {
    init() {
      const s = {
        sd: new WindowStdev(cfg.smoothingLength),
        ema: taStep.ema(cfg.emaLength),
        up: taStep.crossover(),
        down: taStep.crossunder(),
        plots: Array.from({ length: 9 }, () => []),
        logicCol: [],
        markers: [],
        barColors: [],
        steps: [],
        vars: { t: NaN, col: null },
        lists: [],
        series: []
      };
      s.steps = [s.sd, s.ema, s.up, s.down];
      s.lists = [s.markers, s.barColors];
      s.series = [...s.plots, s.logicCol];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const time = b.time;
      const cl = b.close;
      const srcsd = s.sd.step(cl);
      const ema = s.ema.step(cl);
      const L = gt(cl - srcsd, ema * cfg.upperWeight);
      const S = lt(cl + srcsd, ema * cfg.lowerWeight);
      if (L) {
        v.t = 1;
        v.col = LONG;
      } else if (S) {
        v.t = -1;
        v.col = SHORT;
      }
      const col = v.col;
      const arrowL = s.up.step(v.t, 0);
      const arrowS = s.down.step(v.t, 0);
      const p = s.plots;
      p[0][i] = { time, value: ema, color: col ?? NA };
      p[1][i] = { time, value: ema, color: cfg.glow ? String(color.new(col, 30)) : NA };
      p[2][i] = { time, value: ema, color: cfg.glow ? String(color.new(col, 80)) : NA };
      p[3][i] = { time, value: ema, color: cfg.glow ? String(color.new(col, 85)) : NA };
      p[4][i] = { time, value: ema * cfg.upperWeight, color: cfg.plotLogic ? color.green : NA };
      p[5][i] = { time, value: ema * cfg.lowerWeight, color: cfg.plotLogic ? color.red : NA };
      p[6][i] = { time, value: cl + srcsd, color: cfg.plotLogic ? sourceUpCol : NA };
      p[7][i] = { time, value: cl - srcsd, color: cfg.plotLogic ? sourceDnCol : NA };
      p[8][i] = { time, value: cfg.plotLogic ? cl : NaN, color: "#2962FF" };
      s.logicCol[i] = cfg.plotLogic && col !== null ? col : NA;
      if (arrowL)
        s.markers.push({ time, position: "belowBar", shape: "triangleUp", color: LONG, size: "tiny", forceOverlay: true });
      if (arrowS)
        s.markers.push({ time, position: "aboveBar", shape: "triangleDown", color: SHORT, size: "tiny", forceOverlay: true });
      if (cfg.barColor && col !== null)
        s.barColors.push({ time, color: col });
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      const plots = {};
      p.forEach((pl, k) => {
        plots[`plot${k}`] = pl.slice();
      });
      const fills = [
        { plot1: "plot0", plot2: "plot4", colors: s.logicCol.slice() },
        { plot1: "plot0", plot2: "plot5", colors: s.logicCol.slice() },
        // fill(closeplot, uppersrcplot, pl ? color.new(color.red, 85) : na); fill(closeplot, lowersrcplot, pl ? color.new(color.lime, 85) : na)
        { plot1: "plot8", plot2: "plot6", colors: new Array(n).fill(cfg.plotLogic ? sourceUpCol : NA) },
        { plot1: "plot8", plot2: "plot7", colors: new Array(n).fill(cfg.plotLogic ? sourceDnCol : NA) }
      ];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills,
        markers: s.markers.slice(),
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
var SmoothedSourceWeightedEma = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  SmoothedSourceWeightedEma,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
