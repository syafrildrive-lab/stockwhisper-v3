import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/auto-fib-theyangguizi.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  fiblength: 265
};
var inputConfig = [
  { id: "fiblength", type: "int", title: "fiblength", defval: 265 }
];
var V1 = (hex) => String(color.new(hex, 35));
var fillOf = (hex) => String(color.new(hex, 90));
var RED = "#FF0000";
var LIGHT_BLUE = "#3399FF";
var LIME = "#00FF00";
var plotConfig = [
  { id: "plot0", title: "1", color: V1("#000000"), lineWidth: 1 },
  { id: "plot1", title: "0.764", color: V1(LIGHT_BLUE), lineWidth: 1 },
  { id: "plot2", title: "0.618", color: V1("#0000FF"), lineWidth: 1 },
  { id: "plot3", title: "0.5", color: V1(LIME), lineWidth: 1 },
  { id: "plot4", title: "0.382", color: V1("#008000"), lineWidth: 1 },
  { id: "plot5", title: "0.236", color: V1(RED), lineWidth: 1 },
  { id: "plot6", title: "0", color: V1("#000000"), lineWidth: 1 }
];
var fillConfig = [
  { id: "fill0", plot1: "plot0", plot2: "plot1", color: fillOf(RED), title: "Plots Background" },
  { id: "fill1", plot1: "plot1", plot2: "plot2", color: fillOf(LIGHT_BLUE), title: "Plots Background" },
  { id: "fill2", plot1: "plot2", plot2: "plot3", color: fillOf(LIME), title: "Plots Background" },
  { id: "fill3", plot1: "plot3", plot2: "plot4", color: fillOf(LIME), title: "Plots Background" },
  { id: "fill4", plot1: "plot4", plot2: "plot5", color: fillOf(LIGHT_BLUE), title: "Plots Background" },
  { id: "fill5", plot1: "plot5", plot2: "plot6", color: fillOf(RED), title: "Plots Background" }
];
var metadata = {
  title: "FibFib",
  shortTitle: "AutoFib",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const maxr = new WindowExtreme(false, cfg.fiblength);
      const minr = new WindowExtreme(true, cfg.fiblength);
      const plots = [[], [], [], [], [], [], []];
      return { maxr, minr, plots, steps: [maxr, minr], vars: {}, lists: [], series: plots };
    },
    bar(s, i, bars) {
      const b = bars[i];
      const hi = s.maxr.step(b.close);
      const lo = s.minr.step(b.close);
      const ranr = hi - lo;
      const p = s.plots;
      p[0][i] = { time: b.time, value: hi };
      p[1][i] = { time: b.time, value: hi - 0.236 * ranr };
      p[2][i] = { time: b.time, value: hi - 0.382 * ranr };
      p[3][i] = { time: b.time, value: hi - 0.5 * ranr };
      p[4][i] = { time: b.time, value: lo + 0.382 * ranr };
      p[5][i] = { time: b.time, value: lo + 0.236 * ranr };
      p[6][i] = { time: b.time, value: lo };
    },
    result(s) {
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills: fillConfig.map((f) => ({ plot1: f.plot1, plot2: f.plot2, options: { color: f.color, title: f.title } }))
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
var AutoFibTheyangguizi = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, fillConfig };
export {
  AutoFibTheyangguizi,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig
};
