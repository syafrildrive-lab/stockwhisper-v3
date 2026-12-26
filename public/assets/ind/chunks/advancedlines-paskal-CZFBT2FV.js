import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/advancedlines-paskal.ts
import { color } from "oakscriptjs";
var FILL_UPPER_DEFAULT = "#4CAF501A";
var FILL_LOWER_DEFAULT = "#F236451A";
var defaultInputs = {
  bandLength: 300,
  showBands: true,
  showMidline: true,
  fiboRatio0764: 0.764,
  fiboRatio0618: 0.618,
  fiboRatio0500: 0.5,
  fiboRatio0382: 0.382,
  fiboRatio0236: 0.236,
  showFibo0764: true,
  showFibo0618: true,
  showFibo0500: true,
  showFibo0382: true,
  showFibo0236: true,
  color0764: color.yellow,
  color0618: color.orange,
  color0500: color.green,
  color0382: color.red,
  color0236: color.blue,
  fillUpperColor: FILL_UPPER_DEFAULT,
  fillLowerColor: FILL_LOWER_DEFAULT,
  fiboRatio1236: 1.236,
  fiboRatio1382: 1.382,
  fiboRatio1618: 1.618,
  fiboRatioM0236: -0.236,
  fiboRatioM0382: -0.382,
  fiboRatioM0618: -0.618,
  showFibo1236: false,
  showFibo1382: false,
  showFibo1618: false,
  showFiboM0236: false,
  showFiboM0382: false,
  showFiboM0618: false,
  color1236: color.fuchsia,
  color1382: color.purple,
  color1618: color.maroon,
  colorM0236: color.teal,
  colorM0382: color.navy,
  colorM0618: color.olive
};
var G = "Advanced Lines Settings";
var inputConfig = [
  { id: "bandLength", type: "int", title: "Bands Period", defval: 300, group: G },
  { id: "showBands", type: "bool", title: "Show High / Low Bands", defval: true, group: G },
  { id: "showMidline", type: "bool", title: "Show Midline", defval: true, group: G },
  { id: "fiboRatio0764", type: "float", title: "Fibo Level 0.764", defval: 0.764, group: G },
  { id: "fiboRatio0618", type: "float", title: "Fibo Level 0.618", defval: 0.618, group: G },
  { id: "fiboRatio0500", type: "float", title: "Fibo Level 0.5", defval: 0.5, group: G },
  { id: "fiboRatio0382", type: "float", title: "Fibo Level 0.382", defval: 0.382, group: G },
  { id: "fiboRatio0236", type: "float", title: "Fibo Level 0.236", defval: 0.236, group: G },
  { id: "showFibo0764", type: "bool", title: "Show Fibo Level 0.764", defval: true, group: G },
  { id: "showFibo0618", type: "bool", title: "Show Fibo Level 0.618", defval: true, group: G },
  { id: "showFibo0500", type: "bool", title: "Show Fibo Level 0.5", defval: true, group: G },
  { id: "showFibo0382", type: "bool", title: "Show Fibo Level 0.382", defval: true, group: G },
  { id: "showFibo0236", type: "bool", title: "Show Fibo Level 0.236", defval: true, group: G },
  { id: "color0764", type: "color", title: "Fibo 0.764 Color", defval: color.yellow, group: G },
  { id: "color0618", type: "color", title: "Fibo 0.618 Color", defval: color.orange, group: G },
  { id: "color0500", type: "color", title: "Fibo 0.5 Color", defval: color.green, group: G },
  { id: "color0382", type: "color", title: "Fibo 0.382 Color", defval: color.red, group: G },
  { id: "color0236", type: "color", title: "Fibo 0.236 Color", defval: color.blue, group: G },
  { id: "fillUpperColor", type: "color", title: "Fill Upper Band \u2194 0.764", defval: FILL_UPPER_DEFAULT, group: G },
  { id: "fillLowerColor", type: "color", title: "Fill Lower Band \u2194 0.236", defval: FILL_LOWER_DEFAULT, group: G },
  { id: "fiboRatio1236", type: "float", title: "Fibo Level 1.236", defval: 1.236, group: G },
  { id: "fiboRatio1382", type: "float", title: "Fibo Level 1.382", defval: 1.382, group: G },
  { id: "fiboRatio1618", type: "float", title: "Fibo Level 1.618", defval: 1.618, group: G },
  { id: "fiboRatioM0236", type: "float", title: "Fibo Level -0.236", defval: -0.236, group: G },
  { id: "fiboRatioM0382", type: "float", title: "Fibo Level -0.382", defval: -0.382, group: G },
  { id: "fiboRatioM0618", type: "float", title: "Fibo Level -0.618", defval: -0.618, group: G },
  { id: "showFibo1236", type: "bool", title: "Show Fibo Level 1.236", defval: false, group: G },
  { id: "showFibo1382", type: "bool", title: "Show Fibo Level 1.382", defval: false, group: G },
  { id: "showFibo1618", type: "bool", title: "Show Fibo Level 1.618", defval: false, group: G },
  { id: "showFiboM0236", type: "bool", title: "Show Fibo Level -0.236", defval: false, group: G },
  { id: "showFiboM0382", type: "bool", title: "Show Fibo Level -0.382", defval: false, group: G },
  { id: "showFiboM0618", type: "bool", title: "Show Fibo Level -0.618", defval: false, group: G },
  { id: "color1236", type: "color", title: "Fibo 1.236 Color", defval: color.fuchsia, group: G },
  { id: "color1382", type: "color", title: "Fibo 1.382 Color", defval: color.purple, group: G },
  { id: "color1618", type: "color", title: "Fibo 1.618 Color", defval: color.maroon, group: G },
  { id: "colorM0236", type: "color", title: "Fibo -0.236 Color", defval: color.teal, group: G },
  { id: "colorM0382", type: "color", title: "Fibo -0.382 Color", defval: color.navy, group: G },
  { id: "colorM0618", type: "color", title: "Fibo -0.618 Color", defval: color.olive, group: G }
];
var plotConfig = [
  { id: "plot0", title: "Upper Band", color: color.green, lineWidth: 1 },
  { id: "plot1", title: "Lower Band", color: color.red, lineWidth: 1 },
  { id: "plot2", title: "Midline", color: color.gray, lineWidth: 2 },
  { id: "plot3", title: "Fibo 0.764", color: color.yellow, lineWidth: 2 },
  { id: "plot4", title: "Fibo 0.618", color: color.orange, lineWidth: 2 },
  { id: "plot5", title: "Fibo 0.5", color: color.green, lineWidth: 2 },
  { id: "plot6", title: "Fibo 0.382", color: color.red, lineWidth: 2 },
  { id: "plot7", title: "Fibo 0.236", color: color.blue, lineWidth: 2 },
  { id: "plot8", title: "Fibo 1.236", color: color.fuchsia, lineWidth: 2 },
  { id: "plot9", title: "Fibo 1.382", color: color.purple, lineWidth: 2 },
  { id: "plot10", title: "Fibo 1.618", color: color.maroon, lineWidth: 2 },
  { id: "plot11", title: "Fibo -0.236", color: color.teal, lineWidth: 2 },
  { id: "plot12", title: "Fibo -0.382", color: color.navy, lineWidth: 2 },
  { id: "plot13", title: "Fibo -0.618", color: color.olive, lineWidth: 2 }
];
var metadata = {
  title: "AdvancedLines (FiboBands) - PaSKaL",
  shortTitle: "AdvancedLines",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const levels = [
    [cfg.fiboRatio0764, cfg.showFibo0764, cfg.color0764],
    [cfg.fiboRatio0618, cfg.showFibo0618, cfg.color0618],
    [cfg.fiboRatio0500, cfg.showFibo0500, cfg.color0500],
    [cfg.fiboRatio0382, cfg.showFibo0382, cfg.color0382],
    [cfg.fiboRatio0236, cfg.showFibo0236, cfg.color0236],
    [cfg.fiboRatio1236, cfg.showFibo1236, cfg.color1236],
    [cfg.fiboRatio1382, cfg.showFibo1382, cfg.color1382],
    [cfg.fiboRatio1618, cfg.showFibo1618, cfg.color1618],
    [cfg.fiboRatioM0236, cfg.showFiboM0236, cfg.colorM0236],
    [cfg.fiboRatioM0382, cfg.showFiboM0382, cfg.colorM0382],
    [cfg.fiboRatioM0618, cfg.showFiboM0618, cfg.colorM0618]
  ];
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const s = {
        // bandHigh = ta.highest(high, bandLength); bandLow = ta.lowest(low, bandLength)
        hh: new WindowExtreme(false, cfg.bandLength),
        ll: new WindowExtreme(true, cfg.bandLength),
        plots: Array.from({ length: 14 }, () => []),
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.hh, s.ll];
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const bandHigh = s.hh.step(bars[i].high);
      const bandLow = s.ll.step(bars[i].low);
      const p = s.plots;
      p[0][i] = { time, value: fin(cfg.showBands ? bandHigh : NaN), color: color.green };
      p[1][i] = { time, value: fin(cfg.showBands ? bandLow : NaN), color: color.red };
      p[2][i] = { time, value: fin(cfg.showMidline ? (bandHigh + bandLow) / 2 : NaN), color: color.gray };
      for (let k = 0; k < levels.length; k++) {
        const [ratio, show, c] = levels[k];
        p[k + 3][i] = { time, value: fin(show && cfg.showBands ? bandLow + (bandHigh - bandLow) * ratio : NaN), color: c };
      }
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((pl, k) => {
        plots[`plot${k}`] = pl.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills: [
          // fill(plotUpperBand, plotFibo_0764, color = fillUpperColor)
          { plot1: "plot0", plot2: "plot3", options: { title: "Plots Background" }, colors: new Array(n).fill(cfg.fillUpperColor) },
          // fill(plotLowerBand, plotFibo_0236, color = fillLowerColor)
          { plot1: "plot1", plot2: "plot7", options: { title: "Plots Background" }, colors: new Array(n).fill(cfg.fillLowerColor) }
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
var AdvancedLinesPaskal = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AdvancedLinesPaskal,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
