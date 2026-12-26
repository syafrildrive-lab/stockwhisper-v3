import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/dynamic-volatility-filter.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  preset: "Default",
  src: "close",
  noiseMult: 2,
  lookback: 20,
  snapSpeed: 0.3,
  showBands: true,
  showNeutral: false,
  colorPreset: "Custom",
  bullishColor: "#00ffaa",
  bearishColor: "#ff0000",
  neutralColor: "#808080",
  showCandles: false,
  barTransparency: 0,
  showBgColor: false,
  bgTransparency: 90
};
var inputConfig = [
  { id: "preset", type: "string", title: "Preset Configuration", defval: "Default", options: ["Default", "Fast Response", "Smooth Trend"] },
  { id: "src", type: "source", title: "Price Source", defval: "close" },
  { id: "noiseMult", type: "float", title: "Noise Filter", defval: 2, min: 0.5, step: 0.1 },
  { id: "lookback", type: "int", title: "Volatility Period", defval: 20, min: 1 },
  { id: "snapSpeed", type: "float", title: "Catch-up Speed", defval: 0.3, min: 0.05, max: 1, step: 0.05 },
  { id: "showBands", type: "bool", title: "Show Volatility Bands", defval: true },
  { id: "showNeutral", type: "bool", title: "Show Neutral", defval: false },
  { id: "colorPreset", type: "string", title: "Color Preset", defval: "Custom", options: ["Classic", "Aqua", "Cosmic", "Cyber", "Neon", "Custom"] },
  { id: "bullishColor", type: "color", title: "Bullish Color", defval: "#00ffaa" },
  { id: "bearishColor", type: "color", title: "Bearish Color", defval: "#ff0000" },
  { id: "neutralColor", type: "color", title: "Neutral Color", defval: "#808080" },
  { id: "showCandles", type: "bool", title: "Enable Bar Coloring", defval: false },
  { id: "barTransparency", type: "int", title: "Bar Color Transparency", defval: 0, min: 0, max: 100 },
  { id: "showBgColor", type: "bool", title: "Enable Background Coloring", defval: false },
  { id: "bgTransparency", type: "int", title: "Background Color Transparency", defval: 90, min: 0, max: 100 }
];
var plotConfig = [
  { id: "plot0", title: "Dynamic Volatility Filter Line", color: "#00ffaa", lineWidth: 4, style: "linebr" },
  { id: "plot1", title: "Filter Line (fill)", color: "#2962ff", lineWidth: 1, display: "none" },
  { id: "plot2", title: "Mid 1", color: "#2962ff", lineWidth: 1, display: "none" },
  { id: "plot3", title: "Mid 2", color: "#2962ff", lineWidth: 1, display: "none" },
  { id: "plot4", title: "Mid 3", color: "#2962ff", lineWidth: 1, display: "none" },
  { id: "plot5", title: "Source", color: "#2962ff", lineWidth: 1, display: "none" },
  { id: "plot6", title: "Upper Band", color: String(color.new("#00ffaa", 60)), lineWidth: 2 },
  { id: "plot7", title: "Lower Band", color: String(color.new("#00ffaa", 60)), lineWidth: 2 }
];
var metadata = {
  title: "Dynamic Volatility Filter [QuantAlgo]",
  shortTitle: "Dynamic Volatility Filter [QuantAlgo]",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var COLOR_PRESETS = {
  Classic: ["#00ff00", "#ff0000"],
  Aqua: ["#00d4ff", "#ff8c00"],
  Cosmic: ["#49ffce", "#9932cc"],
  Cyber: ["#00cccc", "#ff6600"],
  Neon: ["#ffff00", "#ff00ff"]
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  let { noiseMult, lookback, snapSpeed } = cfg;
  if (cfg.preset === "Fast Response") {
    noiseMult = 1.2;
    lookback = 12;
    snapSpeed = 0.5;
  } else if (cfg.preset === "Smooth Trend") {
    noiseMult = 2.8;
    lookback = 35;
    snapSpeed = 0.2;
  }
  const [bullish, bearish] = COLOR_PRESETS[cfg.colorPreset] ?? [cfg.bullishColor, cfg.bearishColor];
  const value = barSource(cfg.src);
  const layerTransp = [55, 70, 82, 92, cfg.showBands ? 92 : 100];
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const atr = taStep.atr(lookback);
      const s = {
        atr,
        plots: Array.from({ length: 8 }, () => []),
        layers: Array.from({ length: 5 }, () => []),
        barColors: [],
        bgColors: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [atr],
        vars: { dvf: NaN, trendDir: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.barColors, s.bgColors, ...s.times];
      s.series = [...s.plots, ...s.layers, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const time = b.time;
      const src = value(b) ?? NaN;
      const atr = s.atr.step(b.high, b.low, b.close) ?? NaN;
      const prevDir = i > 0 ? v.trendDir : NaN;
      const threshold = atr * noiseMult;
      const prev = v.dvf;
      if (isNaN(v.dvf)) {
        v.dvf = src;
      } else {
        const diff = src - v.dvf;
        if (gt(Math.abs(diff), threshold))
          v.dvf = v.dvf + diff * snapSpeed;
      }
      const line = v.dvf;
      if (gt(line, prev))
        v.trendDir = 1;
      else if (gt(prev, line))
        v.trendDir = -1;
      else
        v.trendDir = cfg.showNeutral ? 0 : v.trendDir;
      const trendDir = v.trendDir;
      const lineColor = trendDir === 1 ? bullish : trendDir === -1 ? bearish : cfg.neutralColor;
      const turnedBull = trendDir === 1 && !isNaN(prevDir) && prevDir !== 1;
      const turnedBear = trendDir === -1 && !isNaN(prevDir) && prevDir !== -1;
      const changed = turnedBull || turnedBear;
      s.flags[0][i] = turnedBull;
      s.flags[1][i] = turnedBear;
      s.flags[2][i] = changed;
      if (turnedBull)
        s.times[0].push(time);
      if (turnedBear)
        s.times[1].push(time);
      if (changed)
        s.times[2].push(time);
      const mid = (k) => line + (src - line) * k;
      const band60 = String(color.new(lineColor, 60));
      const p = s.plots;
      p[0][i] = { time, value: line, color: lineColor };
      p[1][i] = { time, value: line };
      p[2][i] = { time, value: mid(0.25) };
      p[3][i] = { time, value: mid(0.5) };
      p[4][i] = { time, value: mid(0.75) };
      p[5][i] = { time, value: src };
      p[6][i] = { time, value: cfg.showBands ? line + threshold : NaN, color: band60 };
      p[7][i] = { time, value: cfg.showBands ? line - threshold : NaN, color: band60 };
      for (let k = 0; k < 5; k++)
        s.layers[k][i] = String(color.new(lineColor, layerTransp[k]));
      if (cfg.showCandles)
        s.barColors.push({ time, color: String(color.new(lineColor, cfg.barTransparency)) });
      if (cfg.showBgColor)
        s.bgColors.push({ time, color: String(color.new(lineColor, cfg.bgTransparency)) });
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      const plots = {};
      for (let k = 0; k < 8; k++)
        plots[`plot${k}`] = p[k].slice();
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills: [
          { plot1: "plot1", plot2: "plot2", colors: s.layers[0].slice() },
          { plot1: "plot2", plot2: "plot3", colors: s.layers[1].slice() },
          { plot1: "plot3", plot2: "plot4", colors: s.layers[2].slice() },
          { plot1: "plot4", plot2: "plot5", colors: s.layers[3].slice() },
          { plot1: "plot6", plot2: "plot7", colors: s.layers[4].slice() }
        ],
        markers: [],
        barColors: s.barColors.slice(),
        bgColors: s.bgColors.slice(),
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
  { id: "alert0", title: "Bullish Trend Signal", message: "Dynamic Volatility Filter: BULLISH trend confirmed on {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert1", title: "Bearish Trend Signal", message: "Dynamic Volatility Filter: BEARISH trend confirmed on {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert2", title: "Any Trend Change", message: "Dynamic Volatility Filter: Trend direction changed on {{exchange}}:{{ticker}} - {{interval}}" }
];
var DynamicVolatilityFilter = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  DynamicVolatilityFilter,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
