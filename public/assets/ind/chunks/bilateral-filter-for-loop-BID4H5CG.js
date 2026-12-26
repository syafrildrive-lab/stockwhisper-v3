import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/bilateral-filter-for-loop.ts
import { color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Bilateral Filter FL Long", message: "Bilateral Filter FL Long - {{ticker}} - {{interval}}" },
  { id: "alert1", title: "Bilateral Filter FL Short", message: "Bilateral Filter FL Short - {{ticker}} - {{interval}}" }
];
var defaultInputs = {
  src: "close",
  p: 14,
  sigmaD: 1,
  sigmaR: 1,
  start: 1,
  end: 45,
  upper: 40,
  lower: -10,
  showthres: true,
  paintCandles: false,
  bgcol: false,
  linew: 3,
  longcol: "#00ff00",
  shortcol: "#ff0000"
};
var inputConfig = [
  { id: "src", type: "source", title: "Price Source", defval: "close" },
  { id: "p", type: "int", title: "Window Period (Bilateral Filter)", defval: 14 },
  { id: "sigmaD", type: "float", title: "Spatial Sigma", defval: 1 },
  { id: "sigmaR", type: "float", title: "Range Sigma", defval: 1 },
  { id: "start", type: "int", title: "Calculation Start", defval: 1 },
  { id: "end", type: "int", title: "Calculation End", defval: 45, max: 50 },
  { id: "upper", type: "int", title: "Long Threshold", defval: 40 },
  { id: "lower", type: "int", title: "Short Threshold", defval: -10 },
  { id: "showthres", type: "bool", title: "Show Threshold Lines?", defval: true },
  { id: "paintCandles", type: "bool", title: "Color Bars According to Trend?", defval: false },
  { id: "bgcol", type: "bool", title: "Background Colour", defval: false },
  { id: "linew", type: "int", title: "Signal Line Width", defval: 3, min: 1, max: 4, step: 1 },
  { id: "longcol", type: "color", title: "Long Colour", defval: "#00ff00" },
  { id: "shortcol", type: "color", title: "Short Colour", defval: "#ff0000" }
];
var plotConfig = [
  { id: "plot0", title: "For Loop", color: color.gray, lineWidth: 3 },
  { id: "plot1", title: "Long Threshold", color: "#00ff00", lineWidth: 1 },
  { id: "plot2", title: "Short Threshold", color: "#ff0000", lineWidth: 1 }
];
var metadata = {
  title: "Bilateral Filter For Loop [BackQuant]",
  shortTitle: "BF FL [BackQuant]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var loopRange = (from, to) => {
  const r = [];
  if (from <= to)
    for (let k = from; k <= to; k++)
      r.push(k);
  else
    for (let k = from; k >= to; k--)
      r.push(k);
  return r;
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const at = (a, b, k) => b - k >= 0 && k >= 0 ? a[b - k] : NaN;
  const filterOffsets = loopRange(0, cfg.p - 1);
  const scoreOffsets = loopRange(cfg.start, cfg.end);
  const trendColor = (o) => o === 1 ? cfg.longcol : o === -1 ? cfg.shortcol : color.gray;
  const longBg = String(color.new(cfg.longcol, 90));
  const shortBg = String(color.new(cfg.shortcol, 90));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        src: [],
        sub: [],
        score: [],
        plot0: [],
        plot1: [],
        plot2: [],
        barColors: [],
        bgColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { out: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.barColors, s.bgColors, ...s.times];
      s.series = [s.src, s.sub, s.score, s.plot0, s.plot1, s.plot2, ...s.flags];
      return s;
    },
    bar(s, b, bars) {
      const bar = bars[b];
      const time = bar.time;
      const src = s.src;
      src[b] = value(bar);
      let result = 0;
      let totalWeight = 0;
      for (const i of filterOffsets) {
        const x = at(src, b, i);
        const spatialWeight = Math.exp(-Math.pow(i, 2) / (2 * Math.pow(cfg.sigmaD, 2)));
        const rangeWeight = Math.exp(-Math.pow(src[b] - x, 2) / (2 * Math.pow(cfg.sigmaR, 2)));
        const weight = spatialWeight * rangeWeight;
        result = result + x * weight;
        totalWeight = totalWeight + weight;
      }
      const sub = result / totalWeight;
      s.sub[b] = sub;
      let score = 0;
      for (const i of scoreOffsets)
        score += gt(sub, at(s.sub, b, i)) ? 1 : -1;
      s.score[b] = score;
      const L = gt(score, cfg.upper);
      const S = b > 0 && score < cfg.lower && s.score[b - 1] >= cfg.lower;
      const long = L && !S;
      s.flags[0][b] = long;
      s.flags[1][b] = S;
      if (long)
        s.times[0].push(time);
      if (S)
        s.times[1].push(time);
      if (long)
        s.vars.out = 1;
      if (S)
        s.vars.out = -1;
      const out = s.vars.out;
      s.plot0[b] = { time, value: score, color: trendColor(out) };
      s.plot1[b] = { time, value: cfg.showthres ? cfg.upper : NaN, color: cfg.longcol };
      s.plot2[b] = { time, value: cfg.showthres ? cfg.lower : NaN, color: cfg.shortcol };
      if (cfg.paintCandles)
        s.barColors.push({ time, color: trendColor(out) });
      if (cfg.bgcol)
        s.bgColors.push({ time, color: out === 1 ? longBg : out === -1 ? shortBg : color.gray });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        barColors: s.barColors.slice(),
        bgColors: s.bgColors.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var BilateralFilterForLoop = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  BilateralFilterForLoop,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
