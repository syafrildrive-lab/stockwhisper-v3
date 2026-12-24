import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/adaptive-friction-filter.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  preset: "Default",
  src: "close",
  frictionMult: 1.5,
  catchupScalar: 0.5,
  lookback: 20,
  colorPreset: "Custom",
  bullishColor: "#00ffaa",
  bearishColor: "#ff0000",
  enableNeutral: false,
  neutralColor: "#787b86",
  showCandles: true,
  barTransparency: 50,
  showBgcolor: false,
  bgTransparency: 90
};
var FILTER = "AFF Settings";
var VISUAL = "Visual Settings";
var inputConfig = [
  { id: "preset", type: "string", title: "Preset Configuration", defval: "Default", options: ["Default", "Fast Response", "Smooth Trend"], group: FILTER },
  { id: "src", type: "source", title: "Price Source", defval: "close", group: FILTER },
  { id: "frictionMult", type: "float", title: "Friction Coefficient", defval: 1.5, min: 0.1, step: 0.05, group: FILTER },
  { id: "catchupScalar", type: "float", title: "Catch-Up Sensitivity", defval: 0.5, min: 0.1, max: 1, step: 0.05, group: FILTER },
  { id: "lookback", type: "int", title: "Friction Window", defval: 20, min: 1, group: FILTER },
  { id: "colorPreset", type: "string", title: "Color Preset", defval: "Custom", options: ["Classic", "Aqua", "Cosmic", "Cyber", "Neon", "Custom"], group: VISUAL },
  { id: "bullishColor", type: "color", title: "Bullish Color", defval: "#00ffaa", group: VISUAL },
  { id: "bearishColor", type: "color", title: "Bearish Color", defval: "#ff0000", group: VISUAL },
  { id: "enableNeutral", type: "bool", title: "Enable Neutral State", defval: false, group: VISUAL },
  { id: "neutralColor", type: "color", title: "Neutral Color", defval: "#787b86", group: VISUAL },
  { id: "showCandles", type: "bool", title: "Enable Bar Colouring", defval: true, group: VISUAL },
  { id: "barTransparency", type: "int", title: "Bar Colour Transparency", defval: 50, min: 0, max: 100, group: VISUAL },
  { id: "showBgcolor", type: "bool", title: "Enable Background Colouring", defval: false, group: VISUAL },
  { id: "bgTransparency", type: "int", title: "Background Colour Transparency", defval: 90, min: 0, max: 100, group: VISUAL }
];
var plotConfig = [
  { id: "plot0", title: "AFF Step", color: String(color.new("#00ffaa", 20)), lineWidth: 4, style: "stepline" },
  { id: "plot1", title: "AFF Dots", color: "#00ffaa", lineWidth: 4, style: "circles" }
];
var metadata = {
  title: "Adaptive Friction Filter (AFF) [QuantAlgo]",
  shortTitle: "Adaptive Friction Filter (AFF) [QuantAlgo]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
var PRESET_COLORS = {
  Classic: ["#00ff00", "#ff0000", "#808080"],
  Aqua: ["#00d4ff", "#ff8c00", "#78909c"],
  Cosmic: ["#49ffce", "#9932cc", "#8e8e9e"],
  Cyber: ["#00cccc", "#ff6600", "#8a8a8a"],
  Neon: ["#ffff00", "#ff00ff", "#aaaaaa"]
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  let { frictionMult, catchupScalar, lookback } = cfg;
  if (cfg.preset === "Fast Response") {
    frictionMult = 1;
    catchupScalar = 0.7;
    lookback = 14;
  } else if (cfg.preset === "Smooth Trend") {
    frictionMult = 2.2;
    catchupScalar = 0.35;
    lookback = 30;
  }
  const [bullishColor, bearishColor, neutralColor] = PRESET_COLORS[cfg.colorPreset] ?? [cfg.bullishColor, cfg.bearishColor, cfg.neutralColor];
  const bullDim = String(color.new(bullishColor, 50));
  const bearDim = String(color.new(bearishColor, 50));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const sma = taStep.sma();
      const highest = taStep.highest();
      const s = {
        sma,
        highest,
        srcArr: [],
        aff: [],
        trendDir: [],
        plot0: [],
        plot1: [],
        barColors: [],
        bgColors: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [sma, highest],
        vars: { line: NaN, dir: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.barColors, s.bgColors, ...s.times];
      s.series = [s.srcArr, s.aff, s.trendDir, s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      const v = s.vars;
      const src = value(bars[i]);
      s.srcArr[i] = src;
      const absChange = i > 0 ? Math.abs(src - s.srcArr[i - 1]) : NaN;
      const friction = s.sma.step(absChange, lookback) * frictionMult;
      if (isNaN(v.line)) {
        v.line = src;
      } else {
        const force = src - v.line;
        v.line = gt(Math.abs(force), friction) ? v.line + force * catchupScalar : v.line;
      }
      const line = v.line;
      s.aff[i] = line;
      const prev = i > 0 ? s.aff[i - 1] : NaN;
      v.dir = gt(line, prev) ? 1 : lt(line, prev) ? -1 : v.dir;
      const dir = v.dir;
      s.trendDir[i] = dir;
      const slope = i > 0 ? Math.abs(line - prev) : NaN;
      const slopeNorm = s.highest.step(slope, 100);
      const turnedBull = dir === 1 && i > 0 && s.trendDir[i - 1] === -1;
      const turnedBear = dir === -1 && i > 0 && s.trendDir[i - 1] === 1;
      const isNeutral = cfg.enableNeutral && i > 0 && eq(line, prev);
      const intensity = Math.min(slope / Math.max(slopeNorm, 1e-4), 1);
      const grad = (dim, full) => isNaN(intensity) || isNaN(slopeNorm) || isNaN(slope) ? null : String(color.from_gradient(intensity, 0, 1, dim, full));
      const lineCol = isNeutral ? neutralColor : dir === 1 ? grad(bullDim, bullishColor) : grad(bearDim, bearishColor);
      const withT = (tr) => String(color.new(lineCol ?? null, tr));
      s.plot0[i] = { time: t, value: line, color: withT(20) };
      s.plot1[i] = { time: t, value: line, color: lineCol ?? "transparent" };
      if (cfg.showCandles)
        s.barColors.push({ time: t, color: withT(cfg.barTransparency) });
      if (cfg.showBgcolor)
        s.bgColors.push({ time: t, color: withT(cfg.bgTransparency) });
      const any = turnedBull || turnedBear;
      s.flags[0][i] = turnedBull;
      s.flags[1][i] = turnedBear;
      s.flags[2][i] = any;
      if (turnedBull)
        s.times[0].push(t);
      if (turnedBear)
        s.times[1].push(t);
      if (any)
        s.times[2].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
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
  { id: "alert0", title: "Bullish Trend Signal", message: "Adaptive Friction Filter: BULLISH trend confirmed on {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert1", title: "Bearish Trend Signal", message: "Adaptive Friction Filter: BEARISH trend confirmed on {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert2", title: "Any Trend Change", message: "Adaptive Friction Filter: Trend direction changed on {{exchange}}:{{ticker}} - {{interval}}" }
];
var AdaptiveFrictionFilter = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  AdaptiveFrictionFilter,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
