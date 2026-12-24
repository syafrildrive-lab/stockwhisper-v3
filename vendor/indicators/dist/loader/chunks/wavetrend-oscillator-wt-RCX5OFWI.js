import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/wavetrend-oscillator-wt.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  n1: 10,
  n2: 21,
  obLevel1: 60,
  obLevel2: 53,
  osLevel1: -60,
  osLevel2: -53
};
var inputConfig = [
  { id: "n1", type: "int", title: "Channel Length", defval: 10 },
  { id: "n2", type: "int", title: "Average Length", defval: 21 },
  { id: "obLevel1", type: "int", title: "Over Bought Level 1", defval: 60 },
  { id: "obLevel2", type: "int", title: "Over Bought Level 2", defval: 53 },
  { id: "osLevel1", type: "int", title: "Over Sold Level 1", defval: -60 },
  { id: "osLevel2", type: "int", title: "Over Sold Level 2", defval: -53 }
];
var GRAY = String(color.new("#808080", 35));
var RED = String(color.new("#FF0000", 35));
var GREEN = String(color.new("#008000", 35));
var BLUE = String(color.new("#0000FF", 80));
var plotConfig = [
  { id: "plot0", title: "Zero", color: GRAY, lineWidth: 1 },
  { id: "plot1", title: "Over Bought Level 1", color: RED, lineWidth: 1 },
  { id: "plot2", title: "Over Sold Level 1", color: GREEN, lineWidth: 1 },
  { id: "plot3", title: "Over Bought Level 2", color: RED, lineWidth: 1, style: "cross" },
  { id: "plot4", title: "Over Sold Level 2", color: GREEN, lineWidth: 1, style: "cross" },
  { id: "plot5", title: "WT1", color: GREEN, lineWidth: 1 },
  { id: "plot6", title: "WT2", color: RED, lineWidth: 1, style: "cross" },
  { id: "plot7", title: "WT1 - WT2", color: BLUE, lineWidth: 1, style: "area" }
];
var metadata = {
  title: "WaveTrend [LazyBear]",
  shortTitle: "WT_LB",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { n1, n2, obLevel1, obLevel2, osLevel1, osLevel2 } = cfg;
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const esa = taStep.ema(n1);
      const d = taStep.ema(n1);
      const wt1 = taStep.ema(n2);
      const wt2 = new WindowSma(4);
      const s = {
        esa,
        d,
        wt1,
        wt2,
        plots: [[], [], [], [], [], [], [], []],
        steps: [esa, d, wt1, wt2],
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
      const esa = s.esa.step(ap) ?? NaN;
      const d = s.d.step(Math.abs(ap - esa)) ?? NaN;
      const ci = (ap - esa) / (0.015 * d);
      const wt1 = s.wt1.step(ci) ?? NaN;
      const wt2 = s.wt2.step(wt1) ?? NaN;
      const values = [0, obLevel1, osLevel1, obLevel2, osLevel2, wt1, wt2, wt1 - wt2];
      for (let k = 0; k < 8; k++)
        s.plots[k][i] = { time, value: fin(values[k]) };
    },
    result(s) {
      const p = s.plots.map((x) => x.slice());
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0], plot1: p[1], plot2: p[2], plot3: p[3], plot4: p[4], plot5: p[5], plot6: p[6], plot7: p[7] }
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
var WavetrendOscillatorWt = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  WavetrendOscillatorWt,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
