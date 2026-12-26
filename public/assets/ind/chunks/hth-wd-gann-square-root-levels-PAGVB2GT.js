import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/hth-wd-gann-square-root-levels.ts
import { math, color } from "oakscriptjs";
var defaultInputs = {
  basePrice: 55168.9
};
var inputConfig = [
  { id: "basePrice", type: "float", title: "Base Price", defval: 55168.9 }
];
var plotConfig = [
  { id: "plot0", title: "Resistance 1", color: color.red, lineWidth: 1 },
  { id: "plot1", title: "Resistance 2", color: color.red, lineWidth: 1 },
  { id: "plot2", title: "Resistance 3", color: color.red, lineWidth: 1 },
  { id: "plot3", title: "Resistance 4", color: color.red, lineWidth: 1 },
  { id: "plot4", title: "Support 1", color: color.green, lineWidth: 1 },
  { id: "plot5", title: "Support 2", color: color.green, lineWidth: 1 },
  { id: "plot6", title: "Support 3", color: color.green, lineWidth: 1 },
  { id: "plot7", title: "Support 4", color: color.green, lineWidth: 1 },
  { id: "plot8", title: "Base Price", color: color.blue, lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "WD Gann Square Root Levels",
  shortTitle: "WD Gann Square Root Levels",
  overlay: true
};
var ANGLE_FRACTIONS = [0.25, 0.5, 1, 1.5];
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const sqrtPrice = math.sqrt(cfg.basePrice);
  const res = ANGLE_FRACTIONS.map((f) => math.pow(sqrtPrice + f, 2));
  const sup = ANGLE_FRACTIONS.map((f) => math.pow(sqrtPrice - f, 2));
  const levels = [...res, ...sup, cfg.basePrice].map((level) => Number.isFinite(level) ? level : NaN);
  const colors = [...res.map(() => color.red), ...sup.map(() => color.green), color.blue];
  return {
    init() {
      const s = { plots: levels.map(() => []), steps: [], vars: {}, lists: [], series: [] };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      for (let k = 0; k < levels.length; k++)
        s.plots[k][i] = { time, value: levels[k], color: colors[k] };
    },
    result(s) {
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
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
var HthWdGannSquareRootLevels = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  HthWdGannSquareRootLevels,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
