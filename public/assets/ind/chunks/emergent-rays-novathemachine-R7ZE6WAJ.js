import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/emergent-rays-novathemachine.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  opacity: 75,
  trendcolor: "Rainbow",
  autoTrend: false
};
var inputConfig = [
  { id: "opacity", type: "int", title: "Transparency", defval: 75, min: 5, max: 95, step: 10 },
  { id: "trendcolor", type: "string", title: "Color Scheme", defval: "Rainbow", options: ["Rainbow", "Gainbow", "Painbow"] },
  { id: "autoTrend", type: "bool", title: "Auto Trend Colors", defval: false }
];
var LENGTHS = [21, 25, 30, 35, 40, 45, 50, 55, 60, 65];
var TITLES = [21, 25, 30, 35, 40, 45, 50, 55, 60, 60];
var FILL_TITLES = ["Range 1", "Range 2", "Range 3", "Range 4", "Range 5", "Range 6", "Range 7", "Range 8", "Range 9", "Range 9"];
var RAINBOW = ["#ff0000", "#ff1e00", "#FF4500", "#ffd900", "#a6ff00", "#12d612", "#36cfb6", "#1E90FF", "#4169E1", "#8A2BE2"];
var GAINBOW = ["#80ff80", "#40ff40", "#00f000", "#00e000", "#00c000", "#00a000", "#008000", "#006000", "#004000", "#002e1c"];
var PAINBOW = ["#ff8080", "#ff4040", "#FF0000", "#e00000", "#c00000", "#a00000", "#800000", "#7c0000", "#6b0000", "#570000"];
var plotConfig = TITLES.flatMap((t, k) => [
  { id: `plot${2 * k}`, title: `EMA ${t} High`, color: "transparent", lineWidth: 1, display: "none" },
  { id: `plot${2 * k + 1}`, title: `EMA ${t} Low`, color: "transparent", lineWidth: 1, display: "none" }
]);
var metadata = {
  title: "Emergent Rays - NovaTheMachine",
  shortTitle: "Emergent Rays",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const op = cfg.opacity;
  const r = RAINBOW.map((c, k) => String(color.new(c, op + k)));
  const g = GAINBOW.map((c) => String(color.new(c, op)));
  const p = PAINBOW.map((c) => String(color.new(c, op)));
  const scheme = cfg.trendcolor === "Rainbow" ? r : cfg.trendcolor === "Gainbow" ? g : p;
  return {
    init() {
      const s = {
        emas: LENGTHS.flatMap((len) => [taStep.ema(len), taStep.ema(len)]),
        plots: LENGTHS.flatMap(() => [[], []]),
        colors: LENGTHS.map(() => []),
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = s.emas;
      s.series = [...s.plots, ...s.colors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      for (let k = 0; k < LENGTHS.length; k++) {
        const eHigh = s.emas[2 * k].step(b.high);
        const eLow = s.emas[2 * k + 1].step(b.low);
        s.plots[2 * k][i] = { time, value: eHigh };
        s.plots[2 * k + 1][i] = { time, value: eLow };
        s.colors[k][i] = cfg.autoTrend ? gt(b.close, eHigh) ? g[0] : lt(b.close, eLow) ? p[0] : r[0] : scheme[k];
      }
    },
    result(s) {
      const plots = {};
      const fills = [];
      LENGTHS.forEach((_len, k) => {
        plots[`plot${2 * k}`] = s.plots[2 * k].slice();
        plots[`plot${2 * k + 1}`] = s.plots[2 * k + 1].slice();
        fills.push({ plot1: `plot${2 * k}`, plot2: `plot${2 * k + 1}`, options: { title: FILL_TITLES[k] }, colors: s.colors[k].slice() });
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills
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
var EmergentRaysNovathemachine = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  EmergentRaysNovathemachine,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
