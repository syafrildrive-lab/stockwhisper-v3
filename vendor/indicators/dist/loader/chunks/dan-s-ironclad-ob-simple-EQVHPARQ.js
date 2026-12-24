import {
  PivotStep,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/dan-s-ironclad-ob-simple.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  pivotLen: 5,
  obColorBull: String(color.new("#388e3c", 60)),
  obColorBear: String(color.new("#d32f2f", 60))
};
var inputConfig = [
  { id: "pivotLen", type: "int", title: "Structure Lookback", defval: 5 },
  { id: "obColorBull", type: "color", title: "Buy Zone Color", defval: String(color.new("#388e3c", 60)) },
  { id: "obColorBear", type: "color", title: "Sell Zone Color", defval: String(color.new("#d32f2f", 60)) }
];
var plotConfig = [
  { id: "plot0", title: "Buy Top", color: "transparent", lineWidth: 1, style: "linebr" },
  { id: "plot1", title: "Buy Btm", color: "transparent", lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "Sell Top", color: "transparent", lineWidth: 1, style: "linebr" },
  { id: "plot3", title: "Sell Btm", color: "transparent", lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "Dan's Ironclad OB - Simple",
  shortTitle: "Dan's Ironclad OB - Simple",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const pH = new PivotStep(cfg.pivotLen, cfg.pivotLen, true);
      const pL = new PivotStep(cfg.pivotLen, cfg.pivotLen, false);
      const s = {
        pH,
        pL,
        plots: Array.from({ length: 4 }, () => []),
        buyColors: [],
        sellColors: [],
        steps: [pH, pL],
        vars: {
          lastHigh: NaN,
          lastLow: NaN,
          buyZoneTop: NaN,
          buyZoneBtm: NaN,
          sellZoneTop: NaN,
          sellZoneBtm: NaN,
          pcH: NaN,
          pH1: NaN,
          pcL: NaN,
          pL1: NaN
        },
        lists: [],
        series: []
      };
      s.series = [...s.plots, s.buyColors, s.sellColors];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const close = b.close;
      const pH = s.pH.step(i, b.high);
      const pL = s.pL.step(i, b.low);
      if (!isNaN(pH))
        v.lastHigh = pH;
      if (!isNaN(pL))
        v.lastLow = pL;
      const bullBreak = close > v.lastHigh && v.pcH <= v.pH1;
      const bearBreak = close < v.lastLow && v.pcL >= v.pL1;
      if (!isNaN(close) && !isNaN(v.lastHigh)) {
        v.pcH = close;
        v.pH1 = v.lastHigh;
      }
      if (!isNaN(close) && !isNaN(v.lastLow)) {
        v.pcL = close;
        v.pL1 = v.lastLow;
      }
      if (bullBreak && !isNaN(v.lastHigh)) {
        for (let k = 1; k <= 50 && i - k >= 0; k++) {
          if (lt(bars[i - k].close, bars[i - k].open)) {
            v.buyZoneTop = bars[i - k].high;
            v.buyZoneBtm = bars[i - k].low;
            break;
          }
        }
        v.lastHigh = NaN;
      }
      if (bearBreak && !isNaN(v.lastLow)) {
        for (let k = 1; k <= 50 && i - k >= 0; k++) {
          if (gt(bars[i - k].close, bars[i - k].open)) {
            v.sellZoneTop = bars[i - k].high;
            v.sellZoneBtm = bars[i - k].low;
            break;
          }
        }
        v.lastLow = NaN;
      }
      if (lt(close, v.buyZoneBtm)) {
        v.buyZoneTop = NaN;
        v.buyZoneBtm = NaN;
      }
      if (gt(close, v.sellZoneTop)) {
        v.sellZoneTop = NaN;
        v.sellZoneBtm = NaN;
      }
      const time = b.time;
      const p = s.plots;
      p[0][i] = { time, value: v.buyZoneTop, color: "transparent" };
      p[1][i] = { time, value: v.buyZoneBtm, color: "transparent" };
      p[2][i] = { time, value: v.sellZoneTop, color: "transparent" };
      p[3][i] = { time, value: v.sellZoneBtm, color: "transparent" };
      s.buyColors[i] = gt(v.buyZoneTop, 0) ? cfg.obColorBull : "transparent";
      s.sellColors[i] = gt(v.sellZoneTop, 0) ? cfg.obColorBear : "transparent";
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice() },
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { title: "Buy Zone", color: cfg.obColorBull }, colors: s.buyColors.slice() },
          { plot1: "plot2", plot2: "plot3", options: { title: "Sell Zone", color: cfg.obColorBear }, colors: s.sellColors.slice() }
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
var DanSIroncladObSimple = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  DanSIroncladObSimple,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
