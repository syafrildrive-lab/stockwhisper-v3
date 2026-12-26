import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/wavetrend-oscillator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  channelLength: 10,
  avgLength: 21,
  obLevel1: 60,
  obLevel2: 53,
  osLevel1: -60,
  osLevel2: -53
};
var inputConfig = [
  { id: "channelLength", type: "int", title: "Channel Length", defval: 10, min: 1 },
  { id: "avgLength", type: "int", title: "Average Length", defval: 21, min: 1 },
  { id: "obLevel1", type: "int", title: "Over Bought Level 1", defval: 60 },
  { id: "obLevel2", type: "int", title: "Over Bought Level 2", defval: 53 },
  { id: "osLevel1", type: "int", title: "Over Sold Level 1", defval: -60 },
  { id: "osLevel2", type: "int", title: "Over Sold Level 2", defval: -53 }
];
var GRAY = "#808080";
var RED = "#FF0000";
var GREEN = "#008000";
var BLUE = "#0000FF";
var DIFF_COLOR = String(color.new(BLUE, 80));
var plotConfig = [
  { id: "zero", title: "Plot", color: GRAY, lineWidth: 1 },
  { id: "ob1", title: "Plot", color: RED, lineWidth: 1 },
  { id: "os1", title: "Plot", color: GREEN, lineWidth: 1 },
  { id: "ob2", title: "Plot", color: RED, lineWidth: 1, style: "cross" },
  { id: "os2", title: "Plot", color: GREEN, lineWidth: 1, style: "cross" },
  { id: "wt1", title: "Plot", color: GREEN, lineWidth: 1 },
  { id: "wt2", title: "Plot", color: RED, lineWidth: 1, style: "cross" },
  { id: "diff", title: "Plot", color: DIFF_COLOR, lineWidth: 1, style: "area" }
];
var metadata = {
  title: "WaveTrend Oscillator",
  shortTitle: "WT",
  overlay: false
};
var PLOT_IDS = ["zero", "ob1", "os1", "ob2", "os2", "wt1", "wt2", "diff"];
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const esa = taStep.ema(cfg.channelLength);
      const d = taStep.ema(cfg.channelLength);
      const tci = taStep.ema(cfg.avgLength);
      const wt2 = new WindowSma(4);
      const s = {
        esa,
        d,
        tci,
        wt2,
        plots: PLOT_IDS.map(() => []),
        steps: [esa, d, tci, wt2],
        vars: {},
        lists: [],
        series: []
      };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const ap = (b.high + b.low + b.close) / 3;
      const esa = s.esa.step(ap);
      const d = s.d.step(Math.abs(ap - esa));
      const ci = d === 0 ? NaN : (ap - esa) / (0.015 * d);
      const wt1 = s.tci.step(ci);
      const wt2 = s.wt2.step(wt1);
      const p = s.plots;
      p[0][i] = { time, value: 0 };
      p[1][i] = { time, value: cfg.obLevel1 };
      p[2][i] = { time, value: cfg.osLevel1 };
      p[3][i] = { time, value: cfg.obLevel2 };
      p[4][i] = { time, value: cfg.osLevel2 };
      p[5][i] = { time, value: wt1 };
      p[6][i] = { time, value: wt2 };
      p[7][i] = { time, value: wt1 - wt2 };
    },
    result(s) {
      const plots = {};
      PLOT_IDS.forEach((id, k) => {
        plots[id] = s.plots[k].slice();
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
var WavetrendOscillator = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  WavetrendOscillator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
