import {
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/asymmetric-volatility-trend-line.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  preset: "Default",
  src: "close",
  thresholdMult: 1.5,
  lookback: 20,
  colorPreset: "Custom",
  bullishColor: "#00ffaa",
  bearishColor: "#ff0000",
  showCandles: false,
  barTransparency: 0,
  showBgColor: false,
  bgTransparency: 90
};
var inputConfig = [
  { id: "preset", type: "string", title: "Preset Configuration", defval: "Default", options: ["Default", "Fast Response", "Smooth Trend"] },
  { id: "src", type: "source", title: "Price Source", defval: "close" },
  { id: "thresholdMult", type: "float", title: "Threshold Multiplier", defval: 1.5, min: 0.1, step: 0.05 },
  { id: "lookback", type: "int", title: "Volatility Lookback", defval: 20, min: 1 },
  { id: "colorPreset", type: "string", title: "Colour Preset", defval: "Custom", options: ["Classic", "Aqua", "Cosmic", "Cyber", "Neon", "Custom"] },
  { id: "bullishColor", type: "color", title: "Bullish Colour", defval: "#00ffaa" },
  { id: "bearishColor", type: "color", title: "Bearish Colour", defval: "#ff0000" },
  { id: "showCandles", type: "bool", title: "Enable Bar Colouring", defval: false },
  { id: "barTransparency", type: "int", title: "Bar Colour Transparency", defval: 0, min: 0, max: 100 },
  { id: "showBgColor", type: "bool", title: "Enable Background Colouring", defval: false },
  { id: "bgTransparency", type: "int", title: "Background Colour Transparency", defval: 90, min: 0, max: 100 }
];
var plotConfig = [
  { id: "plot0", title: "Trend Line", color: "#00ffaa", lineWidth: 4, style: "linebr" },
  { id: "plot1", title: "Trend Line (fill)", color: "#2962ff", lineWidth: 1, display: "none" },
  { id: "plot2", title: "Mid 1", color: "#2962ff", lineWidth: 1, display: "none" },
  { id: "plot3", title: "Mid 2", color: "#2962ff", lineWidth: 1, display: "none" },
  { id: "plot4", title: "Mid 3", color: "#2962ff", lineWidth: 1, display: "none" },
  { id: "plot5", title: "Source", color: "#2962ff", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Asymmetric Volatility Trend Line [QuantAlgo]",
  shortTitle: "Asymmetric Volatility Trend Line [QuantAlgo]",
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
var LAYER_TRANSP = [55, 70, 82, 92];
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  let { thresholdMult, lookback } = cfg;
  if (cfg.preset === "Fast Response") {
    thresholdMult = 1;
    lookback = 12;
  } else if (cfg.preset === "Smooth Trend") {
    thresholdMult = 2.5;
    lookback = 35;
  }
  const [bullish, bearish] = COLOR_PRESETS[cfg.colorPreset] ?? [cfg.bullishColor, cfg.bearishColor];
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        sd: new WindowStdev(lookback),
        line: [],
        dirs: [],
        plots: Array.from({ length: 6 }, () => []),
        layers: LAYER_TRANSP.map(() => []),
        markers: [],
        barColors: [],
        bgColors: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: { tl: NaN, dir: 0, prevDir: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.sd];
      s.lists = [s.markers, s.barColors, s.bgColors, ...s.times];
      s.series = [s.line, s.dirs, ...s.plots, ...s.layers, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const src = value(b);
      const vt = s.sd.step(src) * thresholdMult;
      if (isNaN(v.tl)) {
        v.tl = src;
      } else {
        v.prevDir = v.dir;
        if (v.dir >= 0) {
          if (gt(src, v.tl + vt * 0.5)) {
            v.tl = Math.max(v.tl, src - vt * 0.25);
            v.dir = 1;
          } else if (gt(v.tl - vt, src)) {
            v.tl = src + vt * 0.25;
            v.dir = -1;
          }
        } else if (gt(v.tl - vt * 0.5, src)) {
          v.tl = Math.min(v.tl, src + vt * 0.25);
          v.dir = -1;
        } else if (gt(src, v.tl + vt)) {
          v.tl = src - vt * 0.25;
          v.dir = 1;
        }
      }
      const tl = v.tl;
      const dir = v.dir;
      s.line[i] = tl;
      s.dirs[i] = dir;
      const reversal = dir !== v.prevDir && i > 0;
      const lineColor = dir === 1 ? bullish : bearish;
      const prev = i > 0 ? s.dirs[i - 1] : NaN;
      const turnedBullish = i > 0 && dir === 1 && prev === -1;
      const turnedBearish = i > 0 && dir === -1 && prev === 1;
      const trendChanged = turnedBullish || turnedBearish;
      const t = b.time;
      s.flags[0][i] = turnedBullish;
      s.flags[1][i] = turnedBearish;
      s.flags[2][i] = trendChanged;
      if (turnedBullish)
        s.times[0].push(t);
      if (turnedBearish)
        s.times[1].push(t);
      if (trendChanged)
        s.times[2].push(t);
      s.plots[0][i] = { time: t, value: tl, color: lineColor };
      s.plots[1][i] = { time: t, value: tl };
      s.plots[2][i] = { time: t, value: tl + (src - tl) * 0.25 };
      s.plots[3][i] = { time: t, value: tl + (src - tl) * 0.5 };
      s.plots[4][i] = { time: t, value: tl + (src - tl) * 0.75 };
      s.plots[5][i] = { time: t, value: src };
      for (let k = 0; k < LAYER_TRANSP.length; k++)
        s.layers[k][i] = String(color.new(lineColor, LAYER_TRANSP[k]));
      if (reversal && i > 0 && !isNaN(s.line[i - 1])) {
        s.markers.push({
          time: bars[i - 1].time,
          position: "atPriceMiddle",
          price: s.line[i - 1],
          shape: "circle",
          color: "transparent",
          text: "\u29BF",
          textColor: lineColor,
          size: "small"
        });
      }
      if (cfg.showCandles)
        s.barColors.push({ time: t, color: String(color.new(lineColor, cfg.barTransparency)) });
      if (cfg.showBgColor)
        s.bgColors.push({ time: t, color: String(color.new(lineColor, cfg.bgTransparency)) });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: Object.fromEntries(s.plots.map((p, k) => [`plot${k}`, p.slice()])),
        fills: [
          { plot1: "plot1", plot2: "plot2", colors: s.layers[0].slice() },
          { plot1: "plot2", plot2: "plot3", colors: s.layers[1].slice() },
          { plot1: "plot3", plot2: "plot4", colors: s.layers[2].slice() },
          { plot1: "plot4", plot2: "plot5", colors: s.layers[3].slice() }
        ],
        markers: s.markers.slice(),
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
    message: "Asymmetric Volatility Trend Line: BULLISH trend confirmed on {{exchange}}:{{ticker}} - {{interval}}"
  },
  {
    id: "alert1",
    title: "Bearish Trend Signal",
    message: "Asymmetric Volatility Trend Line: BEARISH trend confirmed on {{exchange}}:{{ticker}} - {{interval}}"
  },
  {
    id: "alert2",
    title: "Any Trend Change",
    message: "Asymmetric Volatility Trend Line: Trend direction changed on {{exchange}}:{{ticker}} - {{interval}}"
  }
];
var AsymmetricVolatilityTrendLine = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  AsymmetricVolatilityTrendLine,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
