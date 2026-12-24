import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volatility-gated-trend-oscillator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "hlc3",
  sensitivity: 20,
  maType: "SMA",
  noiseMult: 1.5,
  presetConfig: "Default",
  colorPreset: "Custom",
  bullColor: "#00ffaa",
  bearColor: "#ff0000",
  enableBarcolor: true
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "hlc3" },
  { id: "sensitivity", type: "int", title: "Filter Strength", defval: 20 },
  { id: "maType", type: "string", title: "Baseline MA Type", defval: "SMA", options: ["SMA", "EMA", "WMA", "HMA", "RMA"] },
  { id: "noiseMult", type: "float", title: "Noise Threshold", defval: 1.5, step: 0.1 },
  { id: "presetConfig", type: "string", title: "Preset Configuration", defval: "Default", options: ["Default", "Fast Response", "Smooth Trend"] },
  { id: "colorPreset", type: "string", title: "Color Preset", defval: "Custom", options: ["Classic", "Aqua", "Cosmic", "Cyber", "Neon", "Custom"] },
  { id: "bullColor", type: "color", title: "Bullish Color", defval: "#00ffaa" },
  { id: "bearColor", type: "color", title: "Bearish Color", defval: "#ff0000" },
  { id: "enableBarcolor", type: "bool", title: "Enable Bar Coloring", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Main", color: "#00ffaa", lineWidth: 2 },
  { id: "plot1", title: "Inner Layer", color: "transparent", lineWidth: 1 },
  { id: "plot2", title: "Mid Layer", color: "transparent", lineWidth: 1 },
  { id: "plot3", title: "Outer Layer", color: "transparent", lineWidth: 1 },
  { id: "plot4", title: "Zero", color: "transparent", lineWidth: 1 }
];
var metadata = {
  title: "Volatility-Gated Trend Oscillator [QuantAlgo]",
  shortTitle: "Volatility-Gated Trend Oscillator [QuantAlgo]",
  overlay: false
};
var COLOR_PRESETS = {
  Classic: ["#00ff00", "#ff0000"],
  Aqua: ["#00d4ff", "#ff8c00"],
  Cosmic: ["#49ffce", "#9932cc"],
  Cyber: ["#00cccc", "#ff6600"],
  Neon: ["#ffff00", "#ff00ff"]
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  let { sensitivity, maType, noiseMult } = cfg;
  if (cfg.presetConfig === "Fast Response") {
    sensitivity = 12;
    maType = "EMA";
    noiseMult = 1.1;
  } else if (cfg.presetConfig === "Smooth Trend") {
    sensitivity = 34;
    maType = "HMA";
    noiseMult = 2;
  }
  const [bullCol, bearCol] = COLOR_PRESETS[cfg.colorPreset] ?? [cfg.bullColor, cfg.bearColor];
  const value = barSource(cfg.src);
  const shades = [bullCol, bearCol, color.gray].map((c) => [0, 100, 55, 72, 84, 93, 20].map((t) => String(color.new(c, t))));
  const maStep = () => {
    switch (maType) {
      case "EMA":
        return taStep.ema(sensitivity);
      case "RMA":
        return taStep.rma(sensitivity);
      case "HMA":
        return taStep.hma(sensitivity);
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, sensitivity), commit: () => m.commit() };
      }
      default:
        return new WindowSma(sensitivity);
    }
  };
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        baseline: maStep(),
        noise: new WindowSma(sensitivity),
        atr: taStep.atr(sensitivity),
        wma: taStep.wma(),
        trend: [],
        plots: [[], [], [], [], []],
        fillCols: [[], [], [], []],
        barColors: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: { trendState: 0, locked: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.baseline, s.noise, s.atr, s.wma];
      s.lists = [s.barColors, ...s.times];
      s.series = [s.trend, ...s.plots, ...s.fillCols, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = s.vars;
      const src = value(b);
      const rawDiff = src - s.baseline.step(src);
      const noiseFloor = s.noise.step(Math.abs(rawDiff)) * noiseMult;
      const atr = s.atr.step(b.high, b.low, b.close);
      if (gt(rawDiff, noiseFloor)) {
        v.trendState = 1;
        v.locked = rawDiff;
      } else if (lt(rawDiff, -noiseFloor)) {
        v.trendState = -1;
        v.locked = rawDiff;
      } else {
        v.locked = v.locked * 0.9;
      }
      const trend = v.trendState;
      s.trend[i] = trend;
      const nv = v.locked / atr;
      const f = s.wma.step(Number.isFinite(nv) ? nv : NaN, 5);
      const k = trend === 1 ? 0 : trend === -1 ? 1 : 2;
      const hidden = shades[k][1];
      const p = s.plots;
      p[0][i] = { time: t, value: f, color: shades[k][0] };
      p[1][i] = { time: t, value: f * 0.8, color: hidden };
      p[2][i] = { time: t, value: f * 0.55, color: hidden };
      p[3][i] = { time: t, value: f * 0.3, color: hidden };
      p[4][i] = { time: t, value: 0, color: hidden };
      s.fillCols[0][i] = shades[k][2];
      s.fillCols[1][i] = shades[k][3];
      s.fillCols[2][i] = shades[k][4];
      s.fillCols[3][i] = shades[k][5];
      if (cfg.enableBarcolor && trend !== 0)
        s.barColors.push({ time: t, color: shades[k][6] });
      const turnedBull = trend === 1 && i > 0 && s.trend[i - 1] !== 1;
      const turnedBear = trend === -1 && i > 0 && s.trend[i - 1] !== -1;
      const flags = s.flags;
      flags[0][i] = turnedBull;
      flags[1][i] = turnedBear;
      flags[2][i] = turnedBull || turnedBear;
      for (let k2 = 0; k2 < 3; k2++)
        if (flags[k2][i])
          s.times[k2].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      const fc = s.fillCols;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice(), plot4: p[4].slice() },
        hlines: [{ value: 0, options: { title: "Zero Line", color: String(color.new(color.white, 75)), linestyle: "solid", linewidth: 1 } }],
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { title: "Luminance Layer 1" }, colors: fc[0].slice() },
          { plot1: "plot1", plot2: "plot2", options: { title: "Luminance Layer 2" }, colors: fc[1].slice() },
          { plot1: "plot2", plot2: "plot3", options: { title: "Luminance Layer 3" }, colors: fc[2].slice() },
          { plot1: "plot3", plot2: "plot4", options: { title: "Luminance Layer 4" }, colors: fc[3].slice() }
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
  { id: "alert0", title: "Bullish Trend Signal", message: "Volatility-Gated Trend Oscillator: BULLISH trend confirmed on {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert1", title: "Bearish Trend Signal", message: "Volatility-Gated Trend Oscillator: BEARISH trend confirmed on {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert2", title: "Trend Direction Changed", message: "Volatility-Gated Trend Oscillator: Trend direction changed on {{exchange}}:{{ticker}} - {{interval}}" }
];
var VolatilityGatedTrendOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  VolatilityGatedTrendOscillator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
