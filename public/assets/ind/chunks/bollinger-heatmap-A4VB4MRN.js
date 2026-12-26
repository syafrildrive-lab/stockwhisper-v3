import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/bollinger-heatmap.ts
import { taStep } from "oakscriptjs";
var TOTAL_BARS = 30;
var LINE_WIDTH = 4;
var BB_GROUP_NAME = "Bollinger Bands";
var HM_GROUP_NAME = "Heatmap Colors";
var DEFAULT_LENGTHS = [
  14,
  21,
  28,
  35,
  42,
  49,
  56,
  63,
  70,
  77,
  84,
  91,
  98,
  105,
  112,
  119,
  126,
  133,
  140,
  147,
  154,
  161,
  168,
  175,
  182,
  210,
  238,
  273,
  315,
  364
];
var lengthKey = (i) => `bb${String(i + 1).padStart(2, "0")}Length`;
var defaultInputs = {
  bbStd: 2,
  ...Object.fromEntries(DEFAULT_LENGTHS.map((len, i) => [lengthKey(i), len])),
  hot5Color: "#de144d",
  hot4Color: "#e78349",
  hot3Color: "#e2af4a",
  hot2Color: "#d7d96d",
  hot1Color: "#40da6e",
  cold1Color: "#1b2e7b",
  cold2Color: "#1e46b4",
  cold3Color: "#0372fa",
  cold4Color: "#25a2cf",
  cold5Color: "#34b4d1"
};
var COLOUR_INPUTS = [
  ["hot5Color", "[90-100]"],
  ["hot4Color", "[80-90]"],
  ["hot3Color", "[70-80]"],
  ["hot2Color", "[60-70]"],
  ["hot1Color", "[50-60]"],
  ["cold1Color", "[40-50]"],
  ["cold2Color", "[30-40]"],
  ["cold3Color", "[20-30]"],
  ["cold4Color", "[10-20]"],
  ["cold5Color", "[0-10]"]
];
var inputConfig = [
  { id: "bbStd", type: "float", title: "Standard Deviation", defval: 2, group: BB_GROUP_NAME },
  ...DEFAULT_LENGTHS.map((len, i) => ({ id: lengthKey(i), type: "int", title: `Band Length ${i + 1}`, defval: len, group: BB_GROUP_NAME })),
  ...COLOUR_INPUTS.map(([id, range]) => ({ id, type: "color", title: `${range} Range Color`, defval: defaultInputs[id], group: HM_GROUP_NAME }))
];
var plotConfig = [
  { id: "plot0", title: "Scale Low", color: "#00000000", lineWidth: LINE_WIDTH },
  { id: "plot1", title: "Scale High", color: "#00000000", lineWidth: LINE_WIDTH },
  ...Array.from({ length: TOTAL_BARS }, (_x, i) => ({ id: `plot${i + 2}`, title: `Band ${i + 1}`, color: "#de144d", lineWidth: LINE_WIDTH }))
];
var metadata = {
  title: "Bollinger Heatmap [Quantitative]",
  shortTitle: "Bollinger Heatmap [Quantitative]",
  overlay: false
};
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > 1e-10);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const steps = [
    [0.9, cfg.cold5Color],
    [0.8, cfg.cold4Color],
    [0.7, cfg.cold3Color],
    [0.6, cfg.cold2Color],
    [0.5, cfg.cold1Color],
    [0.4, cfg.hot1Color],
    [0.3, cfg.hot2Color],
    [0.2, cfg.hot3Color],
    [0.1, cfg.hot4Color]
  ];
  const colourOf = (r) => {
    for (const [lvl, c] of steps)
      if (ge(r, lvl))
        return c;
    return cfg.hot5Color;
  };
  const clamp = (x) => isNaN(x) ? NaN : Math.min(Math.max(x, 0), 1);
  const lengths = Array.from({ length: TOTAL_BARS }, (_x, k) => cfg[lengthKey(k)]);
  return {
    init() {
      const s = {
        basis: lengths.map(() => taStep.sma()),
        dev: lengths.map(() => taStep.stdev()),
        plot0: [],
        plot1: [],
        pts: Array.from({ length: TOTAL_BARS }, () => []),
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [...s.basis, ...s.dev];
      s.series = [s.plot0, s.plot1, ...s.pts];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const close = b.close;
      s.plot0[i] = { time: b.time, value: -5, color: "#00000000" };
      s.plot1[i] = { time: b.time, value: 45, color: "#00000000" };
      for (let k = 0; k < TOTAL_BARS; k++) {
        const basis = s.basis[k].step(close, lengths[k]);
        const dev = s.dev[k].step(close, lengths[k]);
        const u = basis + cfg.bbStd * dev;
        const l = basis - cfg.bbStd * dev;
        const bandRange = u - l;
        const distanceToLower = close - l;
        const distanceRatio = clamp(distanceToLower / bandRange);
        s.pts[k][i] = { time: b.time, value: k, color: colourOf(distanceRatio) };
      }
    },
    result(s) {
      const plots = { plot0: s.plot0.slice(), plot1: s.plot1.slice() };
      for (let k = 0; k < TOTAL_BARS; k++)
        plots[`plot${k + 2}`] = s.pts[k].slice();
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots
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
var BollingerHeatmap = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  BollingerHeatmap,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
