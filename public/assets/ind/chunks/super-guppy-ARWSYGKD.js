import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/super-guppy.ts
import { taStep, color } from "oakscriptjs";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var defaultInputs = {
  showBreak: true,
  showSwing: true,
  lookback: 6
};
var inputConfig = [
  { id: "showBreak", type: "bool", title: "Show Break Signals", defval: true },
  { id: "showSwing", type: "bool", title: "Show Swing Signals", defval: true },
  { id: "lookback", type: "int", title: "Signal Lookback", defval: 6, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Fast Upper (EMA 3)", color: "#00FFFF", lineWidth: 1 },
  { id: "plot1", title: "Fast Lower (EMA 23)", color: "#00FFFF", lineWidth: 1 },
  { id: "plot2", title: "Slow Upper (EMA 25)", color: "#00FF00", lineWidth: 1 },
  { id: "plot3", title: "Slow Lower (EMA 70)", color: "#00FF00", lineWidth: 1 },
  { id: "plot4", title: "EMA Fast Avg", color: "#FFD700", lineWidth: 2 },
  { id: "plot5", title: "EMA Slow Avg", color: "#FF00FF", lineWidth: 2 }
];
var metadata = {
  title: "Super Guppy",
  shortTitle: "SGuppy",
  overlay: true
};
var fastPeriods = [3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23];
var slowPeriods = [25, 28, 31, 34, 37, 40, 43, 46, 49, 52, 55, 58, 61, 64, 67, 70];
var warmup = 70;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { showBreak, showSwing } = cfg;
  const lookback = cfg.lookback;
  const arrowColor = (c) => String(color.new(c, 20));
  const fastE = new Array(fastPeriods.length);
  const slowE = new Array(slowPeriods.length);
  const ordered = (list, cmp) => {
    for (let k = 1; k < list.length; k++)
      if (!cmp(list[k - 1], list[k]))
        return false;
    return true;
  };
  return {
    init() {
      const s = {
        fast: fastPeriods.map((p) => taStep.ema(p)),
        slow: slowPeriods.map((p) => taStep.ema(p)),
        buy: [],
        sell: [],
        buyBreak: [],
        sellBreak: [],
        plots: Array.from({ length: 6 }, () => []),
        fastFill: [],
        slowFill: [],
        arrows: [],
        barColors: [],
        steps: [],
        vars: { since: [NaN, NaN, NaN, NaN] },
        lists: [],
        series: []
      };
      s.steps = [...s.fast, ...s.slow];
      s.lists = [s.arrows, s.barColors];
      s.series = [s.buy, s.sell, s.buyBreak, s.sellBreak, ...s.plots, s.fastFill, s.slowFill];
      return s;
    },
    copyVars: (v) => ({ since: v.since.slice() }),
    bar(s, i, bars) {
      const close = bars[i].close;
      for (let j = 0; j < fastE.length; j++)
        fastE[j] = s.fast[j].step(close);
      for (let j = 0; j < slowE.length; j++)
        slowE[j] = s.slow[j].step(close);
      let fSum = 0;
      for (let j = 0; j < fastE.length; j++)
        fSum += fastE[j];
      const emaFastAvg = fSum / fastE.length;
      let sSum = 0;
      for (let j = 0; j < slowE.length; j++)
        sSum += slowE[j];
      const emaSlowAvg = sSum / slowE.length;
      let fLong = true;
      let fShort = true;
      for (let j = 0; j < fastE.length - 1; j++) {
        if (fastE[j] <= fastE[j + 1])
          fLong = false;
        if (fastE[j] >= fastE[j + 1])
          fShort = false;
      }
      const s1v = slowE[0];
      const s16v = slowE[slowE.length - 1];
      const fastAlignedLong = fLong && s1v > s16v;
      const fastAlignedShort = fShort && s1v < s16v;
      let sLong = true;
      let sShort = true;
      for (let j = 0; j < slowE.length - 1; j++) {
        if (slowE[j] <= slowE[j + 1])
          sLong = false;
        if (slowE[j] >= slowE[j + 1])
          sShort = false;
      }
      const time = bars[i].time;
      const warm = i < warmup;
      const fastColor = warm ? "transparent" : fastAlignedLong ? "#00FFFF" : fastAlignedShort ? "#0000FF" : "#808080";
      const slowColor = warm ? "transparent" : sLong ? "#00FF00" : sShort ? "#FF0000" : "#808080";
      const p = s.plots;
      p[0][i] = { time, value: warm ? NaN : fastE[0], color: fastColor };
      p[1][i] = { time, value: warm ? NaN : fastE[fastE.length - 1], color: fastColor };
      p[2][i] = { time, value: warm ? NaN : s1v, color: slowColor };
      p[3][i] = { time, value: warm ? NaN : s16v, color: slowColor };
      p[4][i] = { time, value: warm ? NaN : emaFastAvg };
      p[5][i] = { time, value: warm ? NaN : emaSlowAvg };
      s.fastFill[i] = warm ? "transparent" : fastAlignedLong ? "rgba(0,255,255,0.15)" : fastAlignedShort ? "rgba(0,0,255,0.15)" : "rgba(128,128,128,0.08)";
      s.slowFill[i] = warm ? "transparent" : sLong ? "rgba(0,255,0,0.15)" : sShort ? "rgba(255,0,0,0.15)" : "rgba(128,128,128,0.08)";
      const emafast = emaFastAvg;
      const emaslow = emaSlowAvg;
      const colfastL = ordered(fastE, gt);
      const colfastS = ordered(fastE, lt);
      const colslowL = ordered(slowE, gt);
      const colslowS = ordered(slowE, lt);
      const prev = (a) => i > 0 ? a[i - 1] : NaN;
      const next = (a) => (isNaN(prev(a)) ? 0 : prev(a)) > 0 ? prev(a) + 1 : 1;
      const b = gt(emafast, emaslow) && gt(s1v, s16v) && !colslowS && colfastL ? next(s.buy) : 0;
      const sl = lt(emafast, emaslow) && lt(s1v, s16v) && !colslowL && colfastS ? next(s.sell) : 0;
      const bb = gt(emafast, emaslow) && !colslowS ? next(s.buyBreak) : 0;
      const sb = lt(emafast, emaslow) && !colslowL ? next(s.sellBreak) : 0;
      const since = s.vars.since;
      const sinceStep = (k, pv) => {
        since[k] = (isNaN(pv) ? 1 : pv) === 1 ? 0 : since[k] + 1;
        return since[k];
      };
      const sinceBuy = sinceStep(0, prev(s.buy));
      const sinceSell = sinceStep(1, prev(s.sell));
      const sinceBuyBreak = sinceStep(2, prev(s.buyBreak));
      const sinceSellBreak = sinceStep(3, prev(s.sellBreak));
      s.buy[i] = b;
      s.sell[i] = sl;
      s.buyBreak[i] = bb;
      s.sellBreak[i] = sb;
      if (showSwing && b === 1 && sinceBuy > lookback)
        s.arrows.push({ time, id: "arrow0", value: 1, color: arrowColor("#00FF00") });
      if (showSwing && sl === 1 && sinceSell > lookback)
        s.arrows.push({ time, id: "arrow1", value: -1, color: arrowColor("#FF0000") });
      if (showBreak && bb === 1 && sinceSellBreak > lookback && sinceBuyBreak > lookback) {
        s.arrows.push({ time, id: "arrow2", value: 1, color: arrowColor("#00FFFF") });
      }
      if (showBreak && sb === 1 && sinceBuyBreak > lookback && sinceSellBreak > lookback) {
        s.arrows.push({ time, id: "arrow3", value: -1, color: arrowColor("#0000FF") });
      }
      if (!warm)
        s.barColors.push({ time, color: fastAlignedLong ? "#00FFFF" : fastAlignedShort ? "#0000FF" : "#808080" });
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": p[0].slice(), "plot1": p[1].slice(), "plot2": p[2].slice(), "plot3": p[3].slice(), "plot4": p[4].slice(), "plot5": p[5].slice() },
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { color: "#00FFFF" }, colors: s.fastFill.slice() },
          { plot1: "plot2", plot2: "plot3", options: { color: "#00FF00" }, colors: s.slowFill.slice() }
        ],
        arrows: s.arrows.slice(),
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
var SuperGuppy = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  SuperGuppy,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
