import {
  WindowSum,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-weighted-trend.ts
import { taStep, color } from "oakscriptjs";
var PRESETS = ["Default", "Fast Response", "Smooth Trend"];
var COLOR_PRESETS = ["Classic", "Aqua", "Cosmic", "Cyber", "Neon", "Custom"];
var COLOR_PAIRS = {
  Classic: ["#00ff00", "#ff0000"],
  Aqua: ["#00d4ff", "#ff8c00"],
  Cosmic: ["#49ffce", "#9932cc"],
  Cyber: ["#00cccc", "#ff6600"],
  Neon: ["#ffff00", "#ff00ff"]
};
var defaultInputs = {
  vwmaLength: 34,
  atrMultiplier: 1.5,
  presetConfig: "Default",
  colorPreset: "Custom",
  bullishColor: "#00ffaa",
  bearishColor: "#ff0000",
  enableGlow: true,
  enableRibbons: true,
  bandTransparency: 90,
  enableBarcolor: true
};
var inputConfig = [
  { id: "vwmaLength", type: "int", title: "VWMA Length", defval: 34, min: 5 },
  { id: "atrMultiplier", type: "float", title: "ATR Multiplier", defval: 1.5, min: 0.5, step: 0.1 },
  { id: "presetConfig", type: "string", title: "Preset Configuration", defval: "Default", options: PRESETS },
  { id: "colorPreset", type: "string", title: "Color Preset", defval: "Custom", options: COLOR_PRESETS },
  { id: "bullishColor", type: "color", title: "Bullish Trend Color", defval: "#00ffaa" },
  { id: "bearishColor", type: "color", title: "Bearish Trend Color", defval: "#ff0000" },
  { id: "enableGlow", type: "bool", title: "Enable Neon Glow Effect", defval: true },
  { id: "enableRibbons", type: "bool", title: "Enable Volatility Ribbons", defval: true },
  { id: "bandTransparency", type: "int", title: "Band Transparency", defval: 90, min: 0, max: 100 },
  { id: "enableBarcolor", type: "bool", title: "Enable Bar Coloring", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "VWMA Glow Outer", color: "#00ffaa", lineWidth: 8 },
  { id: "plot1", title: "VWMA Glow Inner", color: "#00ffaa", lineWidth: 4 },
  { id: "plot2", title: "VWMA Line", color: "#00ffaa", lineWidth: 2 },
  { id: "plot3", title: "Upper Band", color: "#00ffaa", lineWidth: 1 },
  { id: "plot4", title: "Upper Mid", color: "#00ffaa", lineWidth: 1 },
  { id: "plot5", title: "Lower Band", color: "#00ffaa", lineWidth: 1 },
  { id: "plot6", title: "Lower Mid", color: "#00ffaa", lineWidth: 1 }
];
var metadata = {
  title: "Volume Weighted Trend [QuantAlgo]",
  shortTitle: "Volume Weighted Trend",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  let { vwmaLength, atrMultiplier } = cfg;
  if (cfg.presetConfig === "Fast Response") {
    vwmaLength = 21;
    atrMultiplier = 1.2;
  } else if (cfg.presetConfig === "Smooth Trend") {
    vwmaLength = 55;
    atrMultiplier = 2;
  }
  const [bullish, bearish] = COLOR_PAIRS[cfg.colorPreset] ?? [cfg.bullishColor, cfg.bearishColor];
  const len = Math.floor(vwmaLength);
  const c = (col, transp) => String(color.new(col, transp));
  return {
    init() {
      const s = {
        num: new WindowSum(vwmaLength),
        den: new WindowSum(vwmaLength),
        atr: taStep.atr(vwmaLength),
        plots: Array.from({ length: 7 }, () => []),
        ribbons: [[], [], [], []],
        barColors: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: { dir: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.num, s.den, s.atr];
      s.lists = [s.barColors, ...s.times];
      s.series = [...s.plots, ...s.ribbons, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time;
      const volume = b.volume ?? NaN;
      const num = s.num.step(b.close * volume) / len;
      const den = s.den.step(volume) / len;
      const vwma = den === 0 || Number.isNaN(den) ? NaN : num / den;
      const atr = s.atr.step(b.high, b.low, b.close);
      const upper = vwma + atr * atrMultiplier;
      const lower = vwma - atr * atrMultiplier;
      const prevDir = v.dir;
      if (b.close > upper)
        v.dir = 1;
      else if (b.close < lower)
        v.dir = -1;
      const dir = v.dir;
      const up = i > 0 && dir === 1 && prevDir !== 1;
      const down = i > 0 && dir === -1 && prevDir !== -1;
      const flags = [up, down, up || down];
      for (let k = 0; k < 3; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(t);
      }
      const trend = dir === 1 ? bullish : bearish;
      const upperMid = (upper + vwma) / 2;
      const lowerMid = (lower + vwma) / 2;
      const p = s.plots;
      p[0][i] = { time: t, value: cfg.enableGlow ? vwma : NaN, color: c(trend, 80) };
      p[1][i] = { time: t, value: cfg.enableGlow ? vwma : NaN, color: c(trend, 50) };
      p[2][i] = { time: t, value: vwma, color: c(trend, 0) };
      p[3][i] = { time: t, value: upper, color: c(trend, cfg.bandTransparency) };
      p[4][i] = { time: t, value: upperMid, color: c(trend, 95) };
      p[5][i] = { time: t, value: lower, color: c(trend, cfg.bandTransparency) };
      p[6][i] = { time: t, value: lowerMid, color: c(trend, 95) };
      const outer = cfg.enableRibbons ? c(trend, 85) : "transparent";
      const inner = cfg.enableRibbons ? c(trend, 70) : "transparent";
      s.ribbons[0][i] = outer;
      s.ribbons[1][i] = inner;
      s.ribbons[2][i] = outer;
      s.ribbons[3][i] = inner;
      if (cfg.enableBarcolor)
        s.barColors.push({ time: t, color: c(dir === 1 ? bullish : bearish, 20) });
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice(),
          plot5: p[5].slice(),
          plot6: p[6].slice()
        },
        fills: [
          { plot1: "plot3", plot2: "plot4", colors: s.ribbons[0].slice() },
          { plot1: "plot4", plot2: "plot2", colors: s.ribbons[1].slice() },
          { plot1: "plot5", plot2: "plot6", colors: s.ribbons[2].slice() },
          { plot1: "plot6", plot2: "plot2", colors: s.ribbons[3].slice() }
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
  { id: "alert0", title: "Bullish Trend Signal", message: "Volume Weighted Trend: BULLISH trend confirmed on {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert1", title: "Bearish Trend Signal", message: "Volume Weighted Trend: BEARISH trend confirmed on {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert2", title: "Trend Direction Changed", message: "Volume Weighted Trend: Trend direction changed on {{exchange}}:{{ticker}} - {{interval}}" }
];
var VolumeWeightedTrend = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  VolumeWeightedTrend,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
