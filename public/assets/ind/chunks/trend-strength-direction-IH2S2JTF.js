import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trend-strength-direction.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  hmaLength1: 20,
  hmaLength2: 40,
  hmaLength3: 60,
  hmaLength4: 80,
  hmaLength5: 100,
  hmaLengthCustom: 5,
  hmaCustomLabel: "Custom HMA"
};
var inputConfig = [
  { id: "hmaLength1", type: "int", title: "HMA Length 1", defval: 20, min: 1 },
  { id: "hmaLength2", type: "int", title: "HMA Length 2", defval: 40, min: 1 },
  { id: "hmaLength3", type: "int", title: "HMA Length 3", defval: 60, min: 1 },
  { id: "hmaLength4", type: "int", title: "HMA Length 4", defval: 80, min: 1 },
  { id: "hmaLength5", type: "int", title: "HMA Length 5", defval: 100, min: 1 },
  { id: "hmaLengthCustom", type: "int", title: "Custom HMA Length", defval: 5, min: 1 },
  { id: "hmaCustomLabel", type: "string", title: "Custom HMA Label", defval: "Custom HMA" }
];
var PLOT_COLORS = [color.blue, color.green, color.orange, color.purple, color.red, "#80807c"];
var PLOT_TITLES = ["HMA Angle 1", "HMA Angle 2", "HMA Angle 3", "HMA Angle 4", "HMA Angle 5", "Custom HMA Angle"];
var plotConfig = PLOT_TITLES.map((title, k) => ({
  id: `plot${k}`,
  title,
  color: PLOT_COLORS[k],
  lineWidth: 2
}));
var HLINE_COLOR = "#787B86";
var hlineConfig = [
  { id: "hline_zero", price: 0, title: "Zero Line", color: color.gray, linestyle: "dotted", linewidth: 1 },
  { id: "hline_upper", price: 45, title: "Level", color: HLINE_COLOR, linestyle: "dashed" },
  { id: "hline_lower", price: -45, title: "Level", color: HLINE_COLOR, linestyle: "dashed" }
];
var fillConfig = [
  { id: "fill_angle", plot1: "hline_upper", plot2: "hline_lower", color: String(color.new(color.gray, 90)), title: "Angle Range Fill" }
];
var metadata = {
  title: "Trend Strength/Direction",
  shortTitle: "Trend Strength/Direction",
  overlay: false
};
var ANGLE_FILL = String(color.new(color.gray, 90));
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lengths = [cfg.hmaLength1, cfg.hmaLength2, cfg.hmaLength3, cfg.hmaLength4, cfg.hmaLength5, cfg.hmaLengthCustom];
  return {
    init() {
      const hmas = lengths.map((len) => ({
        half: Math.round(len / 2),
        root: Math.round(Math.sqrt(len)),
        len,
        wma1: taStep.wma(),
        wma2: taStep.wma(),
        wma3: taStep.wma(),
        hma: []
      }));
      const s = {
        hmas,
        plots: lengths.map(() => []),
        flags: [[], []],
        times: [[], []],
        steps: hmas.flatMap((h) => [h.wma1, h.wma2, h.wma3]),
        vars: {},
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [...hmas.map((h) => h.hma), ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const close = b.close;
      let angle1 = NaN;
      s.hmas.forEach((h, k) => {
        const diff = 2 * h.wma1.step(close, h.half) - h.wma2.step(close, h.len);
        const v = h.wma3.step(diff, h.root);
        h.hma[i] = v;
        const raw = Math.atan(v - (i > 0 ? h.hma[i - 1] : NaN)) * 180 / Math.PI;
        const a = Number.isFinite(raw) ? raw : NaN;
        if (k === 0)
          angle1 = a;
        s.plots[k][i] = { time: b.time, value: a, color: PLOT_COLORS[k] };
      });
      [angle1 > 45, angle1 < -45].forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(b.time);
      });
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        hlines: hlineConfig.map((h) => ({
          value: h.price,
          options: { title: h.title, color: h.color, linestyle: h.linestyle, linewidth: h.linewidth ?? 1 }
        })),
        fills: [
          {
            plot1: "hline_upper",
            plot2: "hline_lower",
            options: { title: "Angle Range Fill" },
            colors: new Array(n).fill(ANGLE_FILL)
          }
        ],
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "HMA1 Above Upper Angle Level", message: "HMA Angle 1 is above the upper angle level" },
  { id: "alert1", title: "HMA1 Below Lower Angle Level", message: "HMA Angle 1 is below the lower angle level" }
];
var TrendStrengthDirection = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig,
  alertConditions
};
export {
  TrendStrengthDirection,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
