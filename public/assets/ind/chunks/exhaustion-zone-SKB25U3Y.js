import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/exhaustion-zone.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  atrLength: 14,
  atrSmooth: 34,
  highestLength: 13,
  lowestLength: 50,
  smaLength: 55,
  lineFactor: 0.236,
  atrFactor: 0.5,
  lineScale: 0.86
};
var inputConfig = [
  { id: "atrLength", type: "int", title: "ATR Length", defval: 14 },
  { id: "atrSmooth", type: "int", title: "ATR Smoothing", defval: 34 },
  { id: "highestLength", type: "int", title: "Highest Period", defval: 13 },
  { id: "lowestLength", type: "int", title: "Lowest Period", defval: 50 },
  { id: "smaLength", type: "int", title: "SMA Length", defval: 55 },
  { id: "lineFactor", type: "float", title: "Line Factor", defval: 0.236 },
  { id: "atrFactor", type: "float", title: "ATR Factor", defval: 0.5 },
  { id: "lineScale", type: "float", title: "Line Scale", defval: 0.86 }
];
var REBOUND_COL = String(color.new(color.green, 70));
var SCALED_COL = String(color.new(color.green, 50));
var FILL_COL = String(color.new(color.green, 70));
var BG_COL = String(color.new(color.green, 90));
var BAR_COL = String(color.new(color.green, 0));
var plotConfig = [
  { id: "plot0", title: "Rebound Line", color: REBOUND_COL, lineWidth: 1 },
  { id: "plot1", title: "Scaled Line 1", color: SCALED_COL, lineWidth: 1 },
  { id: "plot2", title: "Scaled Line 2", color: SCALED_COL, lineWidth: 5 }
];
var metadata = {
  title: "Exhaustion Zone [by rukich]",
  shortTitle: "Exhaustion Zone [by rukich]",
  overlay: true
};
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > 1e-10);
var nz0 = (x) => isNaN(x) ? 0 : x;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = {
        atrStep: taStep.atr(cfg.atrLength),
        atrSma: new WindowSma(cfg.atrSmooth),
        highest: new WindowExtreme(false, cfg.highestLength),
        lowest: new WindowExtreme(true, cfg.lowestLength),
        rebSma: new WindowSma(cfg.smaLength),
        atr: [],
        highestS: [],
        lowestF: [],
        plots: [[], [], []],
        barColors: [],
        bgColors: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.atrStep, s.atrSma, s.highest, s.lowest, s.rebSma];
      s.lists = [s.barColors, s.bgColors];
      s.series = [s.atr, s.highestS, s.lowestF, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const atr = nz0(s.atrSma.step(s.atrStep.step(b.high, b.low, b.close)));
      s.atr[i] = atr;
      s.highestS[i] = nz0(s.highest.step(b.low - atr * 2));
      s.lowestF[i] = nz0(s.lowest.step(b.low + atr * 2));
      let adjustedMid = 0;
      if (i > 0) {
        const sum = s.highestS[i - 1] + s.lowestF[i - 1];
        adjustedMid = nz0(sum / 2 - sum * cfg.lineFactor);
      }
      const rebSma = nz0(s.rebSma.step(adjustedMid));
      const rebound = nz0(rebSma + (i > 0 ? s.atr[i - 1] : NaN) * cfg.atrFactor);
      const scaled = nz0(rebound * cfg.lineScale);
      s.plots[0][i] = { time: t, value: rebound, color: REBOUND_COL };
      s.plots[1][i] = { time: t, value: scaled, color: SCALED_COL };
      s.plots[2][i] = { time: t, value: scaled, color: SCALED_COL };
      if (le(b.low, rebound)) {
        s.bgColors.push({ time: t, color: BG_COL });
        s.barColors.push({ time: t, color: BAR_COL });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice() },
        // fill(h_rebound, l_rebound, color.new(color.green, 70), title = 'Fill Area')
        fills: [{ plot1: "plot0", plot2: "plot2", options: { title: "Fill Area" }, colors: new Array(n).fill(FILL_COL) }],
        barColors: s.barColors.slice(),
        bgColors: s.bgColors.slice()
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
var ExhaustionZone = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ExhaustionZone,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
