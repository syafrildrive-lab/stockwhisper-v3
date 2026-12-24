import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/relative-volume-indicator.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  lookbackPeriod: 20,
  averageVolumeThreshold: 0.8,
  aboveAverageThreshold: 1.25,
  extremeVolumeThreshold: 4,
  belowAvgColor: color.red,
  avgColor: color.yellow,
  aboveAvgColor: color.green,
  extremeColor: color.fuchsia
};
var inputConfig = [
  { id: "lookbackPeriod", type: "int", title: "Average Volume Lookback Period", defval: 20, min: 1, group: "Settings" },
  { id: "averageVolumeThreshold", type: "float", title: "Average Volume Threshold", defval: 0.8, min: 0.1, step: 0.1, group: "Settings" },
  { id: "aboveAverageThreshold", type: "float", title: "Above Average Threshold", defval: 1.25, min: 0.5, step: 0.05, group: "Settings" },
  { id: "extremeVolumeThreshold", type: "float", title: "Extreme Volume Threshold", defval: 4, min: 1.5, step: 0.5, group: "Settings" },
  { id: "belowAvgColor", type: "color", title: "Below Average Color", defval: color.red, group: "Colors", inline: "color_below" },
  { id: "avgColor", type: "color", title: "Average Color", defval: color.yellow, group: "Colors", inline: "color_avg" },
  { id: "aboveAvgColor", type: "color", title: "Above Average Color", defval: color.green, group: "Colors", inline: "color_above" },
  { id: "extremeColor", type: "color", title: "Extreme Color", defval: color.fuchsia, group: "Colors", inline: "color_extreme" }
];
var plotConfig = [
  { id: "plot0", title: "Relative Volume", color: color.red, lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "Relative Volume Indicator (RVOL)",
  shortTitle: "Relative Volume Indicator (RVOL)",
  overlay: false,
  precision: 1,
  format: "volume"
};
var lt = (a, b) => b - a > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const avg = new WindowSma(cfg.lookbackPeriod);
      const s = { avg, plot0: [], steps: [avg], vars: {}, lists: [], series: [] };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const volume = b.volume ?? NaN;
      const averageVolume = s.avg.step(volume);
      const rv = volume / averageVolume;
      const c = lt(rv, cfg.averageVolumeThreshold) ? cfg.belowAvgColor : lt(rv, cfg.aboveAverageThreshold) ? cfg.avgColor : lt(rv, cfg.extremeVolumeThreshold) ? cfg.aboveAvgColor : cfg.extremeColor;
      s.plot0[i] = { time: b.time, value: Number.isFinite(rv) ? rv : NaN, color: c };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay,
          precision: metadata.precision,
          format: metadata.format
        },
        plots: { plot0: s.plot0.slice() },
        hlines: [
          { value: cfg.averageVolumeThreshold, options: { title: "Average Volume Threshold", color: color.gray, linestyle: "dotted", linewidth: 1 } },
          { value: cfg.aboveAverageThreshold, options: { title: "Above Average Threshold", color: color.gray, linestyle: "dotted", linewidth: 1 } },
          { value: cfg.extremeVolumeThreshold, options: { title: "Extreme Volume Threshold", color: color.fuchsia, linestyle: "dotted", linewidth: 1 } }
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
var RelativeVolumeIndicator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RelativeVolumeIndicator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
