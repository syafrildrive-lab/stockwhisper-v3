import {
  WindowSma,
  WindowSum,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/gaussian-filter-trend.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  preset: "Default",
  gaussianSource: "close",
  gaussianLength: 14,
  gaussianPoles: 4,
  atrLength: 14,
  fixedMultiplier: 1.5,
  adaptiveWidth: true,
  efficiencyLength: 10,
  trendMultiplier: 0.8,
  chopMultiplier: 2.5,
  efficiencySmooth: 5,
  colorPreset: "Custom",
  bullishColor: "#00ffaa",
  bearishColor: "#ff0000",
  neutralColor: color.gray,
  lineWidth: 4,
  showTrend: true,
  showStars: true,
  showCandles: false,
  barTransparency: 0,
  showBg: false,
  bgTransparency: 90
};
var inputConfig = [
  { id: "preset", type: "string", title: "Preset Configuration", defval: "Default", options: ["Default", "Fast Response", "Smooth Trend"] },
  { id: "gaussianSource", type: "source", title: "Price Source", defval: "close" },
  { id: "gaussianLength", type: "int", title: "Length", defval: 14, min: 2 },
  { id: "gaussianPoles", type: "int", title: "Poles", defval: 4, min: 1, max: 4 },
  { id: "atrLength", type: "int", title: "ATR Length", defval: 14, min: 1 },
  { id: "fixedMultiplier", type: "float", title: "Fixed Width Multiplier", defval: 1.5, min: 0.1, step: 0.1 },
  { id: "adaptiveWidth", type: "bool", title: "Adaptive Width", defval: true },
  { id: "efficiencyLength", type: "int", title: "Efficiency Length", defval: 10, min: 2 },
  { id: "trendMultiplier", type: "float", title: "Adaptive Trend Multiplier", defval: 0.8, min: 0.1, step: 0.1 },
  { id: "chopMultiplier", type: "float", title: "Adaptive Chop Multiplier", defval: 2.5, min: 0.1, step: 0.1 },
  { id: "efficiencySmooth", type: "int", title: "Efficiency Smoothing", defval: 5, min: 1 },
  { id: "colorPreset", type: "string", title: "Color Preset", defval: "Custom", options: ["Custom", "Classic", "Aqua", "Cosmic", "Cyber", "Neon"] },
  { id: "bullishColor", type: "color", title: "Bullish Color", defval: "#00ffaa" },
  { id: "bearishColor", type: "color", title: "Bearish Color", defval: "#ff0000" },
  { id: "neutralColor", type: "color", title: "Neutral Color", defval: color.gray },
  { id: "lineWidth", type: "int", title: "Line Width", defval: 4, min: 1, max: 8 },
  { id: "showTrend", type: "bool", title: "Show Trend Line", defval: true },
  { id: "showStars", type: "bool", title: "Show Stars", defval: true },
  { id: "showCandles", type: "bool", title: "Enable Bar Coloring", defval: false },
  { id: "barTransparency", type: "int", title: "Bar Color Transparency", defval: 0, min: 0, max: 100 },
  { id: "showBg", type: "bool", title: "Enable Background Coloring", defval: false },
  { id: "bgTransparency", type: "int", title: "Background Transparency", defval: 90, min: 0, max: 100 }
];
var plotConfig = [
  { id: "plot0", title: "Gaussian Filter Trend", color: "#00ffaa", lineWidth: 4 },
  { id: "plot1", title: "Inner Star A", color: "#00ffaa", lineWidth: 2, style: "circles", display: "pane" },
  { id: "plot2", title: "Inner Star B", color: "#00ffaa", lineWidth: 2, style: "circles", display: "pane" },
  { id: "plot3", title: "Outer Star A", color: "#00ffaa", lineWidth: 1, style: "circles", display: "pane" },
  { id: "plot4", title: "Outer Star B", color: "#00ffaa", lineWidth: 1, style: "circles", display: "pane" }
];
var metadata = {
  title: "Gaussian Filter Trend [QuantAlgo]",
  shortTitle: "Gaussian Filter Trend [QuantAlgo]",
  overlay: true
};
var COLOR_PRESETS = {
  Classic: ["#00ff00", "#ff0000"],
  Aqua: ["#00d4ff", "#ff8c00"],
  Cosmic: ["#49ffce", "#9932cc"],
  Cyber: ["#00cccc", "#ff6600"],
  Neon: ["#ffff00", "#ff00ff"]
};
var gt = (a, b) => a - b > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  let {
    gaussianLength,
    gaussianPoles,
    atrLength,
    fixedMultiplier,
    efficiencyLength,
    trendMultiplier,
    chopMultiplier,
    efficiencySmooth
  } = cfg;
  if (cfg.preset === "Fast Response") {
    gaussianLength = 8;
    gaussianPoles = 2;
    atrLength = 10;
    fixedMultiplier = 1.2;
    efficiencyLength = 7;
    trendMultiplier = 0.6;
    chopMultiplier = 1.8;
    efficiencySmooth = 3;
  } else if (cfg.preset === "Smooth Trend") {
    gaussianLength = 21;
    gaussianPoles = 4;
    atrLength = 21;
    fixedMultiplier = 2;
    efficiencyLength = 18;
    trendMultiplier = 1;
    chopMultiplier = 3.2;
    efficiencySmooth = 8;
  }
  const [bullishColor, bearishColor] = cfg.colorPreset === "Custom" ? [cfg.bullishColor, cfg.bearishColor] : COLOR_PRESETS[cfg.colorPreset];
  const nz = (v, r) => isNaN(v) ? r : v;
  const value = barSource(cfg.gaussianSource);
  const beta = (1 - Math.cos(2 * Math.PI / gaussianLength)) / (Math.pow(1.414, 2 / gaussianPoles) - 1);
  const alpha = -beta + Math.sqrt(beta * beta + 2 * beta);
  return {
    fullRunReason: () => isBarSource(cfg.gaussianSource) ? null : "source of another study",
    init() {
      const s = {
        pathSum: new WindowSum(efficiencyLength),
        effEma: taStep.ema(efficiencySmooth),
        atr: taStep.atr(atrLength),
        span: new WindowSma(14),
        src: [],
        trendLine: [],
        trendDir: [],
        plots: Array.from({ length: 5 }, () => []),
        barColors: [],
        bgColors: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: { stage1: NaN, stage2: NaN, stage3: NaN, stage4: NaN, dir: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.pathSum, s.effEma, s.atr, s.span];
      s.lists = [s.barColors, s.bgColors, ...s.times];
      s.series = [s.src, s.trendLine, s.trendDir, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const sv = value(b);
      s.src[i] = sv;
      v.stage1 = alpha * sv + (1 - alpha) * nz(v.stage1, sv);
      v.stage2 = alpha * v.stage1 + (1 - alpha) * nz(v.stage2, sv);
      v.stage3 = alpha * v.stage2 + (1 - alpha) * nz(v.stage3, sv);
      v.stage4 = alpha * v.stage3 + (1 - alpha) * nz(v.stage4, sv);
      const filtered = gaussianPoles <= 1 ? v.stage1 : gaussianPoles === 2 ? v.stage2 : gaussianPoles === 3 ? v.stage3 : v.stage4;
      const absChange = i > 0 ? Math.abs(sv - s.src[i - 1]) : NaN;
      const pathLength = s.pathSum.step(absChange);
      const netMove = i >= efficiencyLength ? Math.abs(sv - s.src[i - efficiencyLength]) : NaN;
      const efficiencyRatio = pathLength === 0 ? 0 : netMove / pathLength;
      const smoothedEfficiency = s.effEma.step(efficiencyRatio);
      const atr = s.atr.step(b.high, b.low, b.close);
      const widthMultiplier = cfg.adaptiveWidth ? chopMultiplier + (trendMultiplier - chopMultiplier) * smoothedEfficiency : fixedMultiplier;
      const trendWidth = atr * widthMultiplier;
      const upper = filtered + trendWidth;
      const lower = filtered - trendWidth;
      let tl = i > 0 ? nz(s.trendLine[i - 1], filtered) : filtered;
      if (gt(tl, upper))
        tl = upper;
      if (gt(lower, tl))
        tl = lower;
      s.trendLine[i] = tl;
      const prev = i > 0 ? s.trendLine[i - 1] : NaN;
      if (gt(tl, prev))
        v.dir = 1;
      else if (gt(prev, tl))
        v.dir = -1;
      const dir = v.dir;
      s.trendDir[i] = dir;
      const c = dir === 1 ? bullishColor : dir === -1 ? bearishColor : cfg.neutralColor;
      const visualSpan = s.span.step(b.high - b.low);
      const t = b.time;
      const theta = i * 0.52;
      const innerOrbit = visualSpan * 0.85;
      const outerOrbit = visualSpan * 1.75;
      const inner = String(color.new(c, 30));
      const outer = String(color.new(c, 70));
      const p = s.plots;
      p[0][i] = { time: t, value: cfg.showTrend ? tl : NaN, color: c };
      p[1][i] = { time: t, value: cfg.showStars ? tl + Math.sin(theta) * innerOrbit : NaN, color: inner };
      p[2][i] = { time: t, value: cfg.showStars ? tl + Math.sin(theta + Math.PI) * innerOrbit : NaN, color: inner };
      p[3][i] = { time: t, value: cfg.showStars ? tl + Math.cos(theta * 0.71 + 1.1) * outerOrbit : NaN, color: outer };
      p[4][i] = { time: t, value: cfg.showStars ? tl + Math.cos(theta * 0.71 + 1.1 + Math.PI) * outerOrbit : NaN, color: outer };
      if (cfg.showCandles && dir !== 0)
        s.barColors.push({ time: t, color: String(color.new(c, cfg.barTransparency)) });
      if (cfg.showBg && dir !== 0)
        s.bgColors.push({ time: t, color: String(color.new(c, cfg.bgTransparency)) });
      const turnedBull = dir === 1 && i > 0 && s.trendDir[i - 1] !== 1;
      const turnedBear = dir === -1 && i > 0 && s.trendDir[i - 1] !== -1;
      const flags = [turnedBull, turnedBear, turnedBull || turnedBear];
      for (let k = 0; k < 3; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(t);
      }
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice(), plot4: p[4].slice() },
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
  {
    id: "alert0",
    title: "Bullish Trend Signal",
    message: "Gaussian Filter Trend: BULLISH trend confirmed on {{exchange}}:{{ticker}} - {{interval}}"
  },
  {
    id: "alert1",
    title: "Bearish Trend Signal",
    message: "Gaussian Filter Trend: BEARISH trend confirmed on {{exchange}}:{{ticker}} - {{interval}}"
  },
  {
    id: "alert2",
    title: "Any Trend Change",
    message: "Gaussian Filter Trend: Trend state changed on {{exchange}}:{{ticker}} - {{interval}}"
  }
];
var GaussianFilterTrend = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  GaussianFilterTrend,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
