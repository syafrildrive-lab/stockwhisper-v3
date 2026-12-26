import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/disparity-index.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lengthFirst: 200,
  lengthSecond: 50,
  lengthThird: 20,
  showFirst: true,
  showSecond: true,
  showThird: true
};
var inputConfig = [
  { id: "lengthFirst", type: "int", title: "LengthFirst", defval: 200, min: 1 },
  { id: "lengthSecond", type: "int", title: "LengthSecond", defval: 50, min: 1 },
  { id: "lengthThird", type: "int", title: "LengthThird", defval: 20, min: 1 },
  { id: "showFirst", type: "bool", title: "ShowFirst", defval: true },
  { id: "showSecond", type: "bool", title: "ShowSecond", defval: true },
  { id: "showThird", type: "bool", title: "ShowThird", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "DIX 1", color: color.red, lineWidth: 1 },
  { id: "plot1", title: "DIX 2", color: color.blue, lineWidth: 1 },
  { id: "plot2", title: "DIX 3", color: color.green, lineWidth: 1 }
];
var metadata = {
  title: "CMOaDisparity Index",
  shortTitle: "CMOaDisparity Index",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lines = [
    { len: cfg.lengthFirst, show: cfg.showFirst, col: color.red },
    { len: cfg.lengthSecond, show: cfg.showSecond, col: color.blue },
    { len: cfg.lengthThird, show: cfg.showThird, col: color.green }
  ];
  return {
    init() {
      const emas = lines.map((l) => taStep.ema(l.len));
      const plots = [[], [], []];
      return { emas, plots, steps: emas, vars: {}, lists: [], series: plots };
    },
    bar(s, i, bars) {
      const b = bars[i];
      for (let k = 0; k < 3; k++) {
        const l = lines[k];
        const ema = s.emas[k].step(b.close);
        const v = 100 * (b.close - ema) / ema;
        s.plots[k][i] = { time: b.time, value: l.show && Number.isFinite(v) ? v : NaN, color: l.col };
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice() },
        hlines: [{ value: 0, options: { title: "0", color: String(color.new(color.yellow, 0)), linestyle: "dotted" } }]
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
var DisparityIndex = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  DisparityIndex,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
