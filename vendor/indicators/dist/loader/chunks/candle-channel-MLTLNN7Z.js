import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/candle-channel.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  scale: 200,
  fillType: "Gradient",
  colUpper: "rgb(162, 16, 6)",
  colLower: "rgb(6, 162, 47)",
  solidFillColor: color.gray,
  showReturnSignals: true,
  bullishSignalColor: color.green,
  bearishSignalColor: color.red,
  showSmaSignals: true,
  smaCrossUpColor: color.green,
  smaCrossDownColor: color.red
};
var inputConfig = [
  { id: "length", type: "int", title: "SMA Length for Candle Midpoint", defval: 20, min: 1 },
  { id: "scale", type: "float", title: "Band Scaling (% of Average Candle Height)", defval: 200, min: 1, step: 1 },
  { id: "fillType", type: "string", title: "Fill Type", defval: "Gradient", options: ["Gradient", "Solid", "None"] },
  { id: "colUpper", type: "color", title: "Upper Band and Gradient Color", defval: "rgb(162, 16, 6)" },
  { id: "colLower", type: "color", title: "Lower Band and Gradient Color", defval: "rgb(6, 162, 47)" },
  { id: "solidFillColor", type: "color", title: "Solid Fill Color", defval: color.gray },
  { id: "showReturnSignals", type: "bool", title: "Show Band Reversal Signals", defval: true },
  { id: "bullishSignalColor", type: "color", title: "Lower Band Reversal Signal Color", defval: color.green },
  { id: "bearishSignalColor", type: "color", title: "Upper Band Reversal Signal Color", defval: color.red },
  { id: "showSmaSignals", type: "bool", title: "Show SMA Crossover Signals", defval: true },
  { id: "smaCrossUpColor", type: "color", title: "SMA Crossover Up Signal Color", defval: color.green },
  { id: "smaCrossDownColor", type: "color", title: "SMA Crossover Down Signal Color", defval: color.red }
];
var LEVELS = 24;
var plotConfig = [
  { id: "plot0", title: "Candle Midpoint SMA", color: String(color.new("#a5a7ad", 70)), lineWidth: 1 },
  { id: "plot1", title: "Upper Band", color: "rgb(162, 16, 6)", lineWidth: 1 },
  { id: "plot2", title: "Lower Band", color: "rgb(6, 162, 47)", lineWidth: 1 },
  { id: "plot3", title: "Midpoint", color: "#2962FF", lineWidth: 1, display: "none" },
  ...Array.from({ length: LEVELS }, (_v, k) => ({
    id: `plot${4 + k}`,
    title: `Gradient Level ${k}`,
    color: "#2962FF",
    lineWidth: 1,
    display: "none"
  }))
];
var metadata = {
  title: "Candle Channel",
  shortTitle: "Candle Channel",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = {
        midSma: new WindowSma(cfg.length),
        avgRange: new WindowSma(cfg.length),
        crossUp: taStep.crossover(),
        crossDown: taStep.crossunder(),
        upperBand: [],
        lowerBand: [],
        plots: Array.from({ length: 4 + LEVELS }, () => []),
        markers: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.midSma, s.avgRange, s.crossUp, s.crossDown];
      s.lists = [s.markers];
      s.series = [s.upperBand, s.lowerBand, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const midSma = s.midSma.step((b.high + b.low) / 2);
      const avgRange = s.avgRange.step(b.high - b.low);
      const offset = avgRange * cfg.scale / 100;
      const u = midSma + offset;
      const l = midSma - offset;
      s.upperBand[i] = u;
      s.lowerBand[i] = l;
      const crossUp = s.crossUp.step(b.close, midSma);
      const crossDown = s.crossDown.step(b.close, midSma);
      const plots = s.plots;
      plots[0][i] = { time, value: midSma };
      plots[1][i] = { time, value: u, color: cfg.colUpper };
      plots[2][i] = { time, value: l, color: cfg.colLower };
      const m = (u + l) / 2;
      plots[3][i] = { time, value: m };
      for (let k = 0; k < LEVELS; k++) {
        const value = k < 12 ? u - (u - m) * k / 12 : m + (l - m) * (k - 11) / 12;
        plots[4 + k][i] = { time, value };
      }
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const aboveUpper = i > 0 && gt(prevClose, s.upperBand[i - 1]);
      const returnToUpper = cfg.showReturnSignals && aboveUpper && lt(b.close, u) && lt(b.close, b.open);
      const belowLower = i > 0 && lt(prevClose, s.lowerBand[i - 1]);
      const returnToLower = cfg.showReturnSignals && belowLower && gt(b.close, l) && gt(b.close, b.open);
      const smaCrossUp = cfg.showSmaSignals && !!crossUp;
      const smaCrossDown = cfg.showSmaSignals && !!crossDown;
      if (returnToUpper) {
        s.markers.push({ time, position: "aboveBar", shape: "triangleDown", color: cfg.bearishSignalColor, size: "tiny" });
      }
      if (returnToLower) {
        s.markers.push({ time, position: "belowBar", shape: "triangleUp", color: cfg.bullishSignalColor, size: "tiny" });
      }
      if (smaCrossUp) {
        s.markers.push({ time, position: "belowBar", shape: "circle", color: cfg.smaCrossUpColor, size: "tiny" });
      }
      if (smaCrossDown) {
        s.markers.push({ time, position: "aboveBar", shape: "circle", color: cfg.smaCrossDownColor, size: "tiny" });
      }
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      const gradient = cfg.fillType === "Gradient";
      const constant = (c) => new Array(n).fill(c);
      const fills = [];
      const level = (k) => `plot${4 + k}`;
      const gradFill = (plot1, plot2, c, tr) => {
        fills.push({
          plot1,
          plot2,
          options: { title: "Plots Background" },
          colors: constant(gradient ? String(color.new(c, tr)) : "transparent")
        });
      };
      gradFill("plot1", level(0), cfg.colUpper, 60);
      for (let k = 0; k < 11; k++)
        gradFill(level(k), level(k + 1), cfg.colUpper, 63 + 3 * k);
      gradFill(level(11), level(12), color.gray, 95);
      for (let k = 12; k < 23; k++)
        gradFill(level(k), level(k + 1), cfg.colLower, 90 - 3 * (k - 12));
      fills.push({
        plot1: "plot1",
        plot2: "plot2",
        options: { title: "Solid Fill" },
        colors: constant(cfg.fillType === "Solid" ? String(color.new(cfg.solidFillColor, 90)) : "transparent")
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills,
        markers: s.markers.slice()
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
var CandleChannel = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  CandleChannel,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
