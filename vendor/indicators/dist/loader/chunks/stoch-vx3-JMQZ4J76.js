import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/stoch-vx3.ts
import { taStep, compare } from "oakscriptjs";
var defaultInputs = {
  len: 13,
  smoothK: 5,
  smoothD: 5,
  pctile: 90,
  wrnpctile: 70,
  shortGamma: 0.3,
  longGamma: 0.5,
  lkbT: 144,
  lkbB: 144
};
var inputConfig = [
  { id: "len", type: "int", title: "length", defval: 13, min: 1 },
  { id: "smoothK", type: "int", title: "smoothK", defval: 5, min: 1 },
  { id: "smoothD", type: "int", title: "smoothD", defval: 5, min: 1 },
  { id: "pctile", type: "int", title: "%", defval: 90 },
  { id: "wrnpctile", type: "int", title: " %", defval: 70 },
  { id: "shortGamma", type: "float", title: "LONG", defval: 0.3 },
  { id: "longGamma", type: "float", title: "SHORT", defval: 0.5 },
  { id: "lkbT", type: "int", title: "'PRO-Top", defval: 144 },
  { id: "lkbB", type: "int", title: "'PRO-Bottom", defval: 144 }
];
var BLUE = "#0000FF";
var RED = "#FF0000";
var GRAY = "#808080";
var BLACK = "#000000";
var plotConfig = [
  { id: "plot0", title: "Plot", color: BLUE, lineWidth: 1 },
  { id: "plot1", title: "Plot", color: RED, lineWidth: 2 },
  { id: "plot2", title: "Percentile Rank Columns", color: GRAY, lineWidth: 1 },
  { id: "plot3", title: "Plot", color: BLACK, lineWidth: 4, style: "circles" }
];
var metadata = {
  title: "Stoch VX3",
  shortTitle: "StochVX3",
  overlay: false
};
function percentrankAt(source, i, length) {
  if (i < length)
    return NaN;
  const currentValue = source[i];
  let countLessOrEqual = 0;
  for (let j = 1; j <= length; j++)
    if (compare.le(source[i - j], currentValue))
      countLessOrEqual++;
  return countLessOrEqual * 100 / length;
}
var nzF = (v) => Number.isFinite(v) ? v : 0;
function laguerreStep(g, l, v) {
  const n0 = (1 - g) * v + g * nzF(l[0]);
  const n1 = -g * n0 + nzF(l[0]) + g * nzF(l[1]);
  const n2 = -g * n1 + nzF(l[1]) + g * nzF(l[2]);
  const n3 = -g * n2 + nzF(l[2]) + g * nzF(l[3]);
  l[0] = n0;
  l[1] = n1;
  l[2] = n2;
  l[3] = n3;
  return (n0 + 2 * n1 + 2 * n2 + n3) / 6;
}
function study(inputs) {
  const { len, smoothK, smoothD, shortGamma, longGamma, lkbT } = { ...defaultInputs, ...inputs };
  const num = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const s = {
        stoch: taStep.stoch(len),
        smaK: new WindowSma(smoothK),
        smaD: new WindowSma(smoothD),
        ppo: [],
        plots: [[], [], [], []],
        bgColors: [],
        steps: [],
        vars: { lmas: [NaN, NaN, NaN, NaN], lmal: [NaN, NaN, NaN, NaN], prevK: NaN, prevD: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.stoch, s.smaK, s.smaD];
      s.series = [s.ppo, ...s.plots, s.bgColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const time = b.time;
      const k = s.smaK.step(s.stoch.step(b.close, b.high, b.low));
      const d = s.smaD.step(k);
      const hl2 = (b.high + b.low) / 2;
      const lmas = laguerreStep(shortGamma, v.lmas, hl2);
      const lmal = laguerreStep(longGamma, v.lmal, hl2);
      const ppoT = (lmas - lmal) / lmal * 100;
      s.ppo[i] = ppoT;
      const pctRankT = percentrankAt(s.ppo, i, lkbT);
      s.plots[0][i] = { time, value: num(k) };
      s.plots[1][i] = { time, value: num(d) };
      s.plots[2][i] = { time, value: num(pctRankT), color: GRAY };
      const d1 = v.prevD, k1 = v.prevK;
      v.prevD = d;
      v.prevK = k;
      const cross = d > k && d1 <= k1 || d < k && d1 >= k1;
      s.plots[3][i] = { time, value: cross ? d : NaN, color: BLACK };
      const black = !(k >= d);
      s.bgColors[i] = { id: "bgcolor0", time, color: black ? "rgba(0, 0, 0, 0.20)" : "rgba(18, 142, 137, 0.20)" };
    },
    copyVars: (v) => ({ ...v, lmas: [...v.lmas], lmal: [...v.lmal] }),
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plots[0].slice(), "plot1": s.plots[1].slice(), "plot2": s.plots[2].slice(), "plot3": s.plots[3].slice() },
        // hline(80 / 20, color=red, linewidth=2): Pine v1 red, Pine default line style (dashed)
        hlines: [
          { value: 80, options: { color: RED, linestyle: "dashed", linewidth: 2, title: "Overbought" } },
          { value: 20, options: { color: RED, linestyle: "dashed", linewidth: 2, title: "Oversold" } }
        ],
        // fill between ob/os hlines (Pine: fill(h0, h1, color=purple, transp=100) - fully transparent, decorative)
        fills: [
          { plot1: "overbought", plot2: "oversold", options: { color: "rgba(156, 39, 176, 0.0)" } }
        ],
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
var StochVX3 = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  StochVX3,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
