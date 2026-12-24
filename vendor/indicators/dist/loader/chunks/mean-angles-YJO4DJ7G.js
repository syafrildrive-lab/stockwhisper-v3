import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/mean-angles.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  base: 5,
  mean: "EMA",
  len0: 5,
  len1: 20,
  len2: 50,
  len3: 100,
  len4: 200,
  scale: 1,
  showLeadingTrend: true,
  showLeadingTrendOnly: false,
  showRadianLevels: false
};
var inputConfig = [
  { id: "base", type: "int", title: "Range", defval: 5, min: 1 },
  { id: "mean", type: "string", title: "Mean Type", defval: "EMA", options: ["EMA", "SMA"] },
  { id: "len0", type: "int", title: "Leading Trend", defval: 5, min: 1 },
  { id: "len1", type: "int", title: "EMA 1", defval: 20, min: 1 },
  { id: "len2", type: "int", title: "EMA 2", defval: 50, min: 1 },
  { id: "len3", type: "int", title: "EMA 3", defval: 100, min: 1 },
  { id: "len4", type: "int", title: "EMA 4", defval: 200, min: 1 },
  { id: "scale", type: "int", title: "Scale", defval: 1, min: 1 },
  { id: "showLeadingTrend", type: "bool", title: "Leading Trend Angle", defval: true },
  { id: "showLeadingTrendOnly", type: "bool", title: "Only Leading Trend Angle", defval: false },
  { id: "showRadianLevels", type: "bool", title: "Angle Levels", defval: false }
];
var COL0 = String(color.new(color.navy, 33));
var COL1 = String(color.new(color.fuchsia, 35));
var COL2 = String(color.new(color.orange, 35));
var COL3 = String(color.new(color.green, 35));
var COL4 = String(color.new(color.red, 35));
var plotConfig = [
  { id: "plot0", title: "Leading Trend", color: COL0, lineWidth: 2 },
  { id: "plot1", title: "Strength 1", color: COL1, lineWidth: 2 },
  { id: "plot2", title: "Strength 2", color: COL2, lineWidth: 2 },
  { id: "plot3", title: "Strength 3", color: COL3, lineWidth: 2 },
  { id: "plot4", title: "Strength 4", color: COL4, lineWidth: 2 }
];
var metadata = {
  title: "Mean Angles",
  shortTitle: "Meangles",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { base } = cfg;
  const isEma = cfg.mean === "EMA";
  const lens = [cfg.len0, cfg.len1, cfg.len2, cfg.len3, cfg.len4];
  const shown = [cfg.showLeadingTrend, ...new Array(4).fill(!cfg.showLeadingTrendOnly)];
  const cols = [COL0, COL1, COL2, COL3, COL4];
  return {
    init() {
      const mas = lens.map((len) => isEma ? taStep.ema(len) : new WindowSma(len));
      const vals = lens.map(() => []);
      const data = lens.map(() => []);
      return { mas, vals, data, steps: mas, vars: {}, lists: [], series: [...vals, ...data] };
    },
    bar(s, i, bars) {
      const b = bars[i];
      const myClose = b.close * cfg.scale;
      for (let k = 0; k < 5; k++) {
        const m = s.mas[k].step(myClose);
        const v = isNaN(m) ? 0 : m;
        const vals = s.vals[k];
        vals[i] = v;
        const a = i - base >= 0 ? Math.atan((v - vals[i - base]) / base) : NaN;
        s.data[k][i] = { time: b.time, value: shown[k] ? a : NaN, color: cols[k] };
      }
    },
    result(s) {
      const plots = {};
      s.data.forEach((d, k) => {
        plots[`plot${k}`] = d.slice();
      });
      const piBy2 = 3.14159 / 2;
      const level = (c) => cfg.showRadianLevels ? c : "transparent";
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        hlines: [
          { value: piBy2, options: { title: "Pi / 2", color: level(color.green), linestyle: "dotted", linewidth: 3 } },
          { value: 0, options: { title: "Zero", color: level(color.gray), linestyle: "dotted", linewidth: 3 } },
          { value: -piBy2, options: { title: "-Pi / 2", color: level(color.red), linestyle: "dotted", linewidth: 3 } }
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
var MeanAngles = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MeanAngles,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
