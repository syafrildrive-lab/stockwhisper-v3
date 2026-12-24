import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ema-multi.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  src: "close"
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "EMA 20", color: "#FF6D00", lineWidth: 1 },
  { id: "plot1", title: "EMA 50", color: "#2962FF", lineWidth: 1 },
  { id: "plot2", title: "EMA 100", color: "#00E676", lineWidth: 1 },
  { id: "plot3", title: "EMA 200", color: "#E91E63", lineWidth: 2 }
];
var metadata = {
  title: "EMA 20/50/100/200",
  shortTitle: "EMA4",
  overlay: true
};
var lengths = [20, 50, 100, 200];
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const emas = lengths.map((len) => taStep.ema(len));
      const s = {
        emas,
        plots: [[], [], [], []],
        fillColors: [[], [], []],
        steps: [...emas],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [...s.plots, ...s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = value(b);
      const e20 = s.emas[0].step(v);
      const e50 = s.emas[1].step(v);
      const e100 = s.emas[2].step(v);
      const e200 = s.emas[3].step(v);
      s.plots[0][i] = { time, value: i < 20 ? NaN : e20 };
      s.plots[1][i] = { time, value: i < 50 ? NaN : e50 };
      s.plots[2][i] = { time, value: i < 100 ? NaN : e100 };
      s.plots[3][i] = { time, value: i < 200 ? NaN : e200 };
      const [fillColors01, fillColors12, fillColors23] = s.fillColors;
      if (i < 200 || isNaN(e20) || isNaN(e50) || isNaN(e100) || isNaN(e200)) {
        fillColors01[i] = "rgba(0,0,0,0)";
        fillColors12[i] = "rgba(0,0,0,0)";
        fillColors23[i] = "rgba(0,0,0,0)";
      } else {
        fillColors01[i] = e20 > e50 ? "rgba(0,230,118,0.15)" : "rgba(255,109,0,0.15)";
        fillColors12[i] = e50 > e100 ? "rgba(0,230,118,0.15)" : "rgba(255,109,0,0.15)";
        fillColors23[i] = e100 > e200 ? "rgba(0,230,118,0.15)" : "rgba(255,109,0,0.15)";
      }
    },
    result(s) {
      const plots = {};
      for (let idx = 0; idx < lengths.length; idx++)
        plots[`plot${idx}`] = s.plots[idx].slice();
      const fills = [
        { plot1: "plot0", plot2: "plot1", options: { color: "rgba(0,230,118,0.15)" }, colors: s.fillColors[0].slice() },
        { plot1: "plot1", plot2: "plot2", options: { color: "rgba(0,230,118,0.15)" }, colors: s.fillColors[1].slice() },
        { plot1: "plot2", plot2: "plot3", options: { color: "rgba(0,230,118,0.15)" }, colors: s.fillColors[2].slice() }
      ];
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
var EMAMulti = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  EMAMulti,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
