import {
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-weighted-price-z-score.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  priceSource: "close",
  lookbackPeriod: 100,
  smoothingPeriod: 5,
  presetConfig: "Default",
  extremeThreshold: 2.5,
  colorPreset: "Custom",
  positiveColor: "#ff0000",
  negativeColor: "#00ffaa",
  fillTransparency: 70,
  enableBarColoring: true
};
var inputConfig = [
  { id: "priceSource", type: "source", title: "Price Source", defval: "close" },
  { id: "lookbackPeriod", type: "int", title: "Lookback Period", defval: 100 },
  { id: "smoothingPeriod", type: "int", title: "Smoothing Period", defval: 5, min: 1 },
  { id: "presetConfig", type: "string", title: "Preset Configuration", defval: "Default", options: ["Default", "Fast Response", "Smooth Trend"] },
  { id: "extremeThreshold", type: "float", title: "Extreme Threshold", defval: 2.5, min: 1, max: 4, step: 0.5 },
  { id: "colorPreset", type: "string", title: "Color Preset", defval: "Custom", options: ["Classic", "Aqua", "Cosmic", "Ember", "Neon", "Custom"] },
  { id: "positiveColor", type: "color", title: "Positive Deviation Color", defval: "#ff0000" },
  { id: "negativeColor", type: "color", title: "Negative Deviation Color", defval: "#00ffaa" },
  { id: "fillTransparency", type: "int", title: "Fill Transparency", defval: 70, min: 0, max: 100 },
  { id: "enableBarColoring", type: "bool", title: "Enable Bar Coloring", defval: true }
];
var GRAY50 = String(color.new(color.gray, 50));
var NEUTRAL = "#808080";
var plotConfig = [
  { id: "plot0", title: "Z-Score", color: NEUTRAL, lineWidth: 3 },
  // Pine linestyle = plot.linestyle_dotted (dashed for the extreme levels): PlotConfig has no line style, drawn solid
  { id: "plot1", title: "Zero Line", color: GRAY50, lineWidth: 1 },
  { id: "plot2", title: "Extreme Positive Level", color: "#ff0000", lineWidth: 1 },
  { id: "plot3", title: "Extreme Negative Level", color: "#00ffaa", lineWidth: 1 },
  { id: "plot4", title: "+2\u03C3", color: GRAY50, lineWidth: 1, display: "none" },
  { id: "plot5", title: "-2\u03C3", color: GRAY50, lineWidth: 1, display: "none" },
  { id: "plot6", title: "+1\u03C3", color: GRAY50, lineWidth: 1 },
  { id: "plot7", title: "-1\u03C3", color: GRAY50, lineWidth: 1 }
];
var metadata = {
  title: "Volume-Weighted Price Z-Score [QuantAlgo]",
  shortTitle: "Volume-Weighted Price Z-Score [QuantAlgo]",
  overlay: false
};
var PRESETS = {
  Classic: ["#ff0000", "#00ff00"],
  Aqua: ["#ff8c00", "#00bfff"],
  Cosmic: ["#9932cc", "#49ffce"],
  Ember: ["#00cccc", "#ff6600"],
  Neon: ["#ff00ff", "#ffff00"]
};
var gt = (a, b) => a - b > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  let lookback = cfg.lookbackPeriod;
  let smoothing = cfg.smoothingPeriod;
  if (cfg.presetConfig === "Fast Response") {
    lookback = 50;
    smoothing = 3;
  } else if (cfg.presetConfig === "Smooth Trend") {
    lookback = 200;
    smoothing = 8;
  }
  const [positiveColor, negativeColor] = cfg.colorPreset === "Custom" ? [cfg.positiveColor, cfg.negativeColor] : PRESETS[cfg.colorPreset];
  const thr = cfg.extremeThreshold;
  const value = barSource(cfg.priceSource);
  const topT = cfg.fillTransparency;
  const bottomT = Math.min(cfg.fillTransparency + 20, 100);
  const lines = [[0, GRAY50], [thr, positiveColor], [-thr, negativeColor], [2, GRAY50], [-2, GRAY50], [1, GRAY50], [-1, GRAY50]];
  return {
    fullRunReason: () => isBarSource(cfg.priceSource) ? null : "source of another study",
    init() {
      const s = {
        num: new WindowSma(lookback),
        den: new WindowSma(lookback),
        vol: new WindowStdev(lookback),
        ema: taStep.ema(smoothing),
        z: [],
        plots: Array.from({ length: 8 }, () => []),
        topValue: [],
        bottomValue: [],
        topColor: [],
        bottomColor: [],
        barColors: [],
        flags: Array.from({ length: 7 }, () => []),
        times: Array.from({ length: 7 }, () => []),
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      taStep.vwma(lookback);
      taStep.sma().step(0, lookback);
      taStep.stdev().step(0, lookback);
      s.steps = [s.num, s.den, s.vol, s.ema];
      s.lists = s.times;
      s.series = [s.z, ...s.plots, s.topValue, s.bottomValue, s.topColor, s.bottomColor, ...s.flags];
      if (cfg.enableBarColoring)
        s.series.push(s.barColors);
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const src = value(b);
      const volume = b.volume ?? NaN;
      const num = s.num.step(src * volume);
      const den = s.den.step(volume);
      const vwma = den === 0 || Number.isNaN(den) ? NaN : num / den;
      const logDev = vwma === 0 ? NaN : Math.log(src / vwma);
      const vol = s.vol.step(logDev);
      const raw = vol === 0 ? NaN : logDev / vol;
      const z = s.ema.step(raw);
      s.z[i] = z;
      const grad = gt(z, 0) ? color.from_gradient(z, 0, thr, NEUTRAL, positiveColor) : color.from_gradient(z, -thr, 0, negativeColor, NEUTRAL);
      s.plots[0][i] = { time, value: z, color: grad };
      for (let k = 0; k < 7; k++)
        s.plots[k + 1][i] = { time, value: lines[k][0], color: lines[k][1] };
      s.topValue[i] = z;
      s.bottomValue[i] = 0;
      s.topColor[i] = String(color.new(grad, topT));
      s.bottomColor[i] = String(color.new(grad, bottomT));
      if (cfg.enableBarColoring)
        s.barColors[i] = { time, color: grad };
      const pz = i > 0 ? s.z[i - 1] : NaN;
      const f = s.flags;
      const enterExtremePositive = z > thr && pz <= thr;
      const enterExtremeNegative = z < -thr && pz >= -thr;
      f[0][i] = enterExtremePositive;
      f[1][i] = enterExtremeNegative;
      f[2][i] = z < thr && pz >= thr;
      f[3][i] = z > -thr && pz <= -thr;
      f[4][i] = z > 0 && pz <= 0;
      f[5][i] = z < 0 && pz >= 0;
      f[6][i] = enterExtremePositive || enterExtremeNegative;
      for (let k = 0; k < 7; k++)
        if (f[k][i])
          s.times[k].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      const [plot0, plot1, plot2, plot3, plot4, plot5, plot6, plot7] = s.plots.map((p) => p.slice());
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0, plot1, plot2, plot3, plot4, plot5, plot6, plot7 },
        fills: [
          {
            plot1: "plot0",
            plot2: "plot1",
            options: { title: "Z-Score Fill" },
            gradient: {
              topValue: s.topValue.slice(),
              bottomValue: s.bottomValue.slice(),
              topColor: s.topColor.slice(),
              bottomColor: s.bottomColor.slice()
            }
          }
        ],
        barColors: s.barColors.slice(),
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
  { id: "alert0", title: "Extreme Overbought", message: "VWPZ: Extreme OVERBOUGHT condition detected! {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert1", title: "Extreme Oversold", message: "VWPZ: Extreme OVERSOLD condition detected! {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert2", title: "Exit Extreme Overbought", message: "VWPZ: Exiting extreme overbought zone {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert3", title: "Exit Extreme Oversold", message: "VWPZ: Exiting extreme oversold zone {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert4", title: "Bullish Mean Reversion", message: "VWPZ: Crossed above zero - Bullish momentum {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert5", title: "Bearish Mean Reversion", message: "VWPZ: Crossed below zero - Bearish momentum {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert6", title: "Any Extreme Level", message: "VWPZ: Extreme deviation detected! Check chart {{exchange}}:{{ticker}} - {{interval}}" }
];
var VolumeWeightedPriceZScore = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  VolumeWeightedPriceZScore,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
