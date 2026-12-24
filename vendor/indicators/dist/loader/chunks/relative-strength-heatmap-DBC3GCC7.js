import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/relative-strength-heatmap.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  palType: "Viridis",
  len: 1,
  step: 2,
  mult: 1,
  src: "close",
  show1: true,
  show2: true,
  show3: true,
  show4: true,
  showCount: true
};
var PALETTES = [
  "Viridis",
  "Jet",
  "Plasma",
  "Custom Heat",
  "Gray",
  "Cividis",
  "Inferno",
  "Magma",
  "Turbo",
  "Rainbow"
];
var PLT_TT = "RSIs are broken up into 4 groups. Turning this off with remove 5 tiles.";
var inputConfig = [
  { id: "palType", type: "string", title: "Heatmap Color Palette", defval: "Viridis", options: PALETTES },
  { id: "len", type: "int", title: "RS Period", defval: 1, group: "Calculation Settings", inline: "Calculation Settings" },
  { id: "step", type: "int", title: "RSI Step", defval: 2, group: "Calculation Settings", tooltip: "Adds this amount to each successive RSI length." },
  { id: "mult", type: "float", title: "RSI Multiplier", defval: 1, group: "Calculation Settings", tooltip: "Multiplies each generated RSI length after the step is applied." },
  { id: "src", type: "source", title: "Calculation Source", defval: "close", group: "Calculation Settings", inline: "Calculation Settings" },
  { id: "show1", type: "bool", title: "Show Group 1", defval: true, group: "Plotting and Coloring Settings", inline: "inline_plotting", tooltip: PLT_TT },
  { id: "show2", type: "bool", title: "Show Group 2", defval: true, group: "Plotting and Coloring Settings", inline: "inline_plotting", tooltip: PLT_TT },
  { id: "show3", type: "bool", title: "Show Group 3", defval: true, group: "Plotting and Coloring Settings", inline: "inline_plotting", tooltip: PLT_TT },
  { id: "show4", type: "bool", title: "Show Group 4", defval: true, group: "Plotting and Coloring Settings", inline: "inline_plotting", tooltip: PLT_TT },
  { id: "showCount", type: "bool", title: "Show Bull and Bear Count", defval: true, group: "Plotting and Coloring Settings", tooltip: "This is the static count of all RSIs > 70 (White Line), and RSIs<30 (Black Line)" }
];
var plotConfig = [
  ...Array.from({ length: 20 }, (_v, k) => ({
    id: `plot${k}`,
    title: `RSI ${k + 1}`,
    color: "#2962ff",
    lineWidth: 1,
    style: "area",
    histbase: k
  })),
  { id: "plot20", title: "RSI > 70 Count", color: color.white, lineWidth: 4 },
  { id: "plot21", title: "RSI < 30 Count", color: color.black, lineWidth: 4 }
];
var metadata = {
  title: "Relative Strength Heatmap [BackQuant]",
  shortTitle: "Relative Strength Heatmap [BackQuant]",
  overlay: false
};
var COLOURS = {
  Viridis: ["#440154", "#472878", "#3b528b", "#2c728e", "#21918c", "#28ae80", "#5ec962", "#aadc32", "#d5e21a", "#fde725"],
  Jet: ["#00007f", "#0000ff", "#007fff", "#00ffff", "#7fff7f", "#ffff00", "#ffbf00", "#ff7f00", "#ff0000", "#7f0000"],
  Plasma: ["#0d0887", "#41049d", "#6a00a8", "#8f0da4", "#b12a90", "#cc4778", "#e16462", "#f2844b", "#fca636", "#fcfdbf"],
  "Custom Heat": ["#004466", "#006688", "#00a0a0", "#cccccc", "#ffd480", "#ffb347", "#ff7f24", "#ff4500", "#b22222"],
  Gray: ["#ffffff", "#f0f0f0", "#e0e0e0", "#d0d0d0", "#c0c0c0", "#a0a0a0", "#808080", "#606060", "#404040", "#000000"],
  Cividis: ["#00204c", "#173067", "#36476f", "#4b5d6b", "#62735f", "#7b884c", "#979935", "#b6ba19", "#d4d322", "#fdea45"],
  Inferno: ["#000004", "#1b0c41", "#3b0f70", "#641a80", "#8c2981", "#b5367a", "#de4968", "#f66e5b", "#fe9f6d", "#fcfdbf"],
  Magma: ["#000004", "#180f3d", "#3b0f70", "#5e177f", "#7f2482", "#a02a7d", "#c13672", "#de4968", "#f66e5b", "#fbfbbf"],
  Turbo: ["#30123b", "#4145ad", "#2f6db3", "#2488c7", "#1fa3c2", "#35b893", "#84c341", "#d1c93c", "#f9a31b", "#f0600a"],
  Rainbow: ["#0000ff", "#0040ff", "#0080ff", "#00c0ff", "#00ff80", "#40ff00", "#80ff00", "#ffc000", "#ff8000", "#ff0000"]
};
var LIMITS_10 = [10, 20, 30, 40, 50, 60, 70, 80, 90];
var LIMITS_HEAT = [15, 30, 45, 55, 60, 70, 80, 90];
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function coloring(v, type) {
  const cols = COLOURS[type];
  if (!cols)
    return color.white;
  const limits = type === "Custom Heat" ? LIMITS_HEAT : LIMITS_10;
  for (let j = 0; j < limits.length; j++) {
    if (lt(v, limits[j]))
      return cols[j];
  }
  return cols[cols.length - 1];
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const shows = [cfg.show1, cfg.show2, cfg.show3, cfg.show4];
  const rs = new Array(20);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        rsi: [],
        plots: Array.from({ length: 22 }, () => []),
        bgColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      for (let k = 0; k < 20; k++) {
        const length = Math.trunc(Math.round((cfg.len + cfg.step * k) * cfg.mult));
        s.rsi.push(taStep.rsi(length));
      }
      s.steps = s.rsi;
      s.lists = [s.bgColors, ...s.times];
      s.series = [...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = value(b);
      for (let k = 0; k < 20; k++)
        rs[k] = s.rsi[k].step(v);
      for (let k = 0; k < 20; k++) {
        const on = shows[Math.floor(k / 5)];
        s.plots[k][i] = { time: t, value: on ? k + 1 : NaN, color: coloring(rs[k], cfg.palType) };
      }
      let bull = 0;
      let bear = 0;
      for (let k = 0; k < 20; k++) {
        bull += gt(rs[k], 70) ? 1 : 0;
        bear += lt(rs[k], 30) ? 1 : 0;
      }
      s.plots[20][i] = { time: t, value: cfg.showCount ? bull : NaN };
      s.plots[21][i] = { time: t, value: cfg.showCount ? bear : NaN };
      if (bull >= 10) {
        const c = String(color.new(coloring(rs[0], cfg.palType), 90));
        s.bgColors.push({ time: t, color: c, forceOverlay: true, id: "bgcolor0" }, { time: t, color: c, forceOverlay: true, id: "bgcolor1" });
      }
      if (bear >= 10) {
        const c = String(color.new(coloring(rs[19], cfg.palType), 90));
        s.bgColors.push({ time: t, color: c, forceOverlay: true, id: "bgcolor2" }, { time: t, color: c, forceOverlay: true, id: "bgcolor3" });
      }
      const strongBull = bull >= 10;
      const strongBear = bear >= 10;
      s.flags[0][i] = strongBull;
      s.flags[1][i] = strongBear;
      if (strongBull)
        s.times[0].push(t);
      if (strongBear)
        s.times[1].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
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
var alertConditions = [
  { id: "alert0", title: "RSI Heatmap Strong Bull", message: "RSI heatmap strongly overbought cluster {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "RSI Heatmap Strong Bear", message: "RSI heatmap strongly oversold cluster {{exchange}}:{{ticker}}" }
];
var RelativeStrengthHeatmap = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  RelativeStrengthHeatmap,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
