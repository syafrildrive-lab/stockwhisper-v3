import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/simple-moving-averages.ts
var defaultInputs = {
  src: "close"
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var lengths = [20, 50, 100, 150, 200, 250, 300, 400, 500, 600];
var plotConfig = [
  { id: "plot0", title: "SMA #1 (20)", color: "#2196F3", lineWidth: 1 },
  { id: "plot1", title: "SMA #2 (50)", color: "#2196F3", lineWidth: 2 },
  { id: "plot2", title: "SMA #3 (100)", color: "#2196F3", lineWidth: 1 },
  { id: "plot3", title: "SMA #4 (150)", color: "#2196F3", lineWidth: 1 },
  { id: "plot4", title: "SMA #5 (200)", color: "#2196F3", lineWidth: 4 },
  { id: "plot5", title: "SMA #6 (250)", color: "#4CAF50", lineWidth: 1 },
  { id: "plot6", title: "SMA #7 (300)", color: "#4CAF50", lineWidth: 2 },
  { id: "plot7", title: "SMA #8 (400)", color: "#4CAF50", lineWidth: 1 },
  { id: "plot8", title: "SMA #9 (500)", color: "#4CAF50", lineWidth: 1 },
  { id: "plot9", title: "SMA #10 (600)", color: "#4CAF50", lineWidth: 4 }
];
var metadata = {
  title: "Simple Moving Averages",
  shortTitle: "SMAs",
  overlay: true
};
var ABOVE = lengths.map((_l, idx) => idx < 5 ? "#2196F3" : "#4CAF50");
var BELOW = lengths.map((_l, idx) => idx < 5 ? "#FF9800" : "#EF5350");
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const smas = lengths.map((len) => new WindowSma(len));
      const plots = lengths.map(() => []);
      return { smas, plots, steps: smas, vars: {}, lists: [], series: plots };
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const close = b.close;
      const v = value(b);
      for (let idx = 0; idx < lengths.length; idx++) {
        const sma = s.smas[idx].step(v);
        s.plots[idx][i] = i < lengths[idx] || sma == null ? { time, value: NaN } : { time, value: sma, color: close >= sma ? ABOVE[idx] : BELOW[idx] };
      }
    },
    result(s) {
      const plots = {};
      s.plots.forEach((p, idx) => {
        plots[`plot${idx}`] = p.slice();
      });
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
var SimpleMovingAverages = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  SimpleMovingAverages,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
