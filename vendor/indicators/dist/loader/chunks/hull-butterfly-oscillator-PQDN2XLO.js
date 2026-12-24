import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/hull-butterfly-oscillator.ts
import { getSourceSeries, taStep, color } from "oakscriptjs";
var BULL_0 = String(color.new("#0cb51a", 50));
var BEAR_0 = String(color.new("#ff1100", 50));
var defaultInputs = {
  length: 14,
  mult: 2,
  src: "close",
  bullCss0: BULL_0,
  bullCss1: "#0cb51a",
  bearCss0: BEAR_0,
  bearCss1: "#ff1100"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 14, min: 2 },
  { id: "mult", type: "float", title: "Multiplier", defval: 2, min: 0.1, step: 0.1 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "bullCss0", type: "color", title: "Bullish Gradient", defval: BULL_0, inline: "inline0", group: "Style" },
  { id: "bullCss1", type: "color", title: "", defval: "#0cb51a", inline: "inline0", group: "Style" },
  { id: "bearCss0", type: "color", title: "Bearish Gradient", defval: BEAR_0, inline: "inline1", group: "Style" },
  { id: "bearCss1", type: "color", title: "", defval: "#ff1100", inline: "inline1", group: "Style" }
];
var FG = foregroundColorOf();
var GRAY = "#787B86";
var plotConfig = [
  { id: "plot0", title: "Hull Butterfly", color: "#26A69A", lineWidth: 1, style: "histogram" },
  { id: "plot1", title: "Hull Butterfly", color: FG, lineWidth: 1 },
  { id: "bullDot", title: "Bullish Dot", color: "#0cb51a", lineWidth: 2, style: "circles" },
  { id: "bearDot", title: "Bearish Dot", color: "#ff1100", lineWidth: 2, style: "circles" },
  // the levels: plot(+-cmean, +-cmean / 2, color = color.gray, editable = false)
  { id: "plot2", title: "Plot", color: GRAY, lineWidth: 1, editable: false },
  { id: "plot3", title: "Plot", color: GRAY, lineWidth: 1, editable: false },
  { id: "plot4", title: "Plot", color: GRAY, lineWidth: 1, editable: false },
  { id: "plot5", title: "Plot", color: GRAY, lineWidth: 1, editable: false }
];
var metadata = {
  title: "Hull Butterfly Oscillator",
  shortTitle: "HBO",
  overlay: false
};
function pineRange(from, to) {
  const out = [];
  if (to >= from)
    for (let i = from; i <= to; i++)
      out.push(i);
  else
    for (let i = from; i >= to; i--)
      out.push(i);
  return out;
}
function buildHullCoeffs(length) {
  const shortLen = Math.trunc(length / 2);
  const hullLen = Math.trunc(Math.sqrt(length));
  const den1 = shortLen * (shortLen + 1) / 2;
  const den2 = length * (length + 1) / 2;
  const den3 = hullLen * (hullLen + 1) / 2;
  const lcwa = new Array(Math.max(hullLen, 0)).fill(0);
  for (const i of pineRange(0, length - 1)) {
    const sum1 = Math.max(shortLen - i, 0);
    const sum2 = length - i;
    lcwa.unshift(2 * (sum1 / den1) - sum2 / den2);
  }
  for (let k = pineRange(0, hullLen - 2).length; k > 0; k--)
    lcwa.unshift(0);
  const hullCoeffs = [];
  for (const i of pineRange(hullLen, lcwa.length - 1)) {
    let sum3 = 0;
    for (const j of pineRange(i - hullLen, i - 1))
      sum3 += (lcwa[j] ?? NaN) * (i - j);
    hullCoeffs.unshift(sum3 / den3);
  }
  return hullCoeffs;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length, mult, src } = cfg;
  const value = barSource(src);
  const hullCoeffs = buildHullCoeffs(length);
  const len = hullCoeffs.length - 1;
  const ks = [1, 0.5, -0.5, -1];
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init(bars, chart) {
      const cum = taStep.cum();
      const crossUp = taStep.cross();
      const crossDn = taStep.cross();
      const s = {
        // plot(hso, 'Hull Butterfly', chart.fg_color)
        fg: foregroundColorOf(chart),
        cum,
        crossUp,
        crossDn,
        ext: isBarSource(src) ? null : getSourceSeries(bars, src).toArray(),
        srcArr: [],
        hsoArr: [],
        osArr: [],
        histPlot: [],
        linePlot: [],
        bullDot: [],
        bearDot: [],
        levels: ks.map(() => []),
        steps: [cum, crossUp, crossDn],
        vars: { os: 0 },
        lists: [],
        series: []
      };
      s.series = [s.srcArr, s.hsoArr, s.osArr, s.histPlot, s.linePlot, s.bullDot, s.bearDot, ...s.levels];
      return s;
    },
    bar(s, t, bars) {
      const b = bars[t];
      const srcArr = s.srcArr;
      srcArr[t] = s.ext ? s.ext[t] : value(b);
      let hso = NaN;
      if (!(len < 0 || t - len < 0)) {
        let hma = 0;
        let invHma = 0;
        for (let i = 0; i <= len; i++) {
          hma += srcArr[t - i] * hullCoeffs[i];
          invHma += srcArr[t - (len - i)] * hullCoeffs[i];
        }
        hso = hma - invHma;
      }
      s.hsoArr[t] = hso;
      const c = s.cum.step(Math.abs(hso));
      const cm = Number.isFinite(c) && t !== 0 ? c / t * mult : NaN;
      const crossUp = s.crossUp.step(hso, cm);
      const crossDn = s.crossDn.step(hso, -cm);
      const prev = t > 0 ? s.hsoArr[t - 1] : NaN;
      const v = s.vars;
      if (crossUp || crossDn)
        v.os = 0;
      else if (hso < prev && hso > cm)
        v.os = -1;
      else if (hso > prev && hso < -cm)
        v.os = 1;
      const os = v.os;
      s.osArr[t] = os;
      const css = hso > 0 ? color.from_gradient(hso, 0, cm, cfg.bullCss0, cfg.bullCss1) : color.from_gradient(hso, -cm, 0, cfg.bearCss1, cfg.bearCss0);
      const time = b.time;
      s.histPlot[t] = { time, value: hso, color: css };
      s.linePlot[t] = { time, value: hso, color: s.fg };
      s.bullDot[t] = { time, value: t > 0 && os > s.osArr[t - 1] && os === 1 ? hso : NaN, color: cfg.bullCss1 };
      s.bearDot[t] = { time, value: t > 0 && os < s.osArr[t - 1] && os === -1 ? hso : NaN, color: cfg.bearCss1 };
      for (let k = 0; k < ks.length; k++)
        s.levels[k][t] = { time, value: cm * ks[k], color: GRAY };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          "plot0": s.histPlot.slice(),
          "plot1": s.linePlot.slice(),
          "bullDot": s.bullDot.slice(),
          "bearDot": s.bearDot.slice(),
          "plot2": s.levels[0].slice(),
          "plot3": s.levels[1].slice(),
          "plot4": s.levels[2].slice(),
          "plot5": s.levels[3].slice()
        }
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var HullButterflyOscillator = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  HullButterflyOscillator,
  buildHullCoeffs,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
