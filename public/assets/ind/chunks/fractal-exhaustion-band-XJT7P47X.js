import {
  WindowExtreme,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fractal-exhaustion-band.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  presetInput: "Default",
  src: "close",
  power: 20,
  sensitivity: 1.2,
  colorPresetInput: "Custom",
  bullColorInput: "#00ffaa",
  bearColorInput: "#ff0000",
  paintBarsInput: false,
  barTranspInput: 30,
  paintBgInput: false,
  bgTranspInput: 90,
  showFillInput: true
};
var inputConfig = [
  { id: "presetInput", type: "string", title: "Preset Configuration", defval: "Default", options: ["Default", "Fast Response", "Smooth Trend"] },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "power", type: "int", title: "FDI Period", defval: 20 },
  { id: "sensitivity", type: "float", title: "Band Width Multiplier", defval: 1.2, step: 0.1 },
  { id: "colorPresetInput", type: "string", title: "Colour Preset", defval: "Custom", options: ["Classic", "Aqua", "Cosmic", "Cyber", "Neon", "Custom"] },
  { id: "bullColorInput", type: "color", title: "Uptrend", defval: "#00ffaa" },
  { id: "bearColorInput", type: "color", title: "Downtrend", defval: "#ff0000" },
  { id: "paintBarsInput", type: "bool", title: "Colour Candles", defval: false },
  { id: "barTranspInput", type: "int", title: "Candle Transparency", defval: 30, min: 0, max: 100 },
  { id: "paintBgInput", type: "bool", title: "Colour Background", defval: false },
  { id: "bgTranspInput", type: "int", title: "Background Transparency", defval: 90, min: 0, max: 100 },
  { id: "showFillInput", type: "bool", title: "Show Band Fill", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Band Edge", color: "#00ffaa", lineWidth: 1, style: "linebr" },
  { id: "plot1", title: "Band Mid", color: "#00ffaa", lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "Fractal Line", color: "#00ffaa", lineWidth: 3, style: "linebr" }
];
var metadata = {
  title: "Fractal Exhaustion Band",
  shortTitle: "Fractal Exhaustion Band",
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
var max = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
var min = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.min(a, b);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  let { power, sensitivity } = cfg;
  if (cfg.presetInput === "Fast Response") {
    power = 10;
    sensitivity = 0.7;
  } else if (cfg.presetInput === "Smooth Trend") {
    power = 40;
    sensitivity = 2;
  }
  const [bullColor, bearColor] = cfg.colorPresetInput === "Custom" ? [cfg.bullColorInput, cfg.bearColorInput] : COLOR_PRESETS[cfg.colorPresetInput];
  const source = barSource(cfg.src);
  const c = (col, transp) => String(color.new(col, transp));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        highest: new WindowExtreme(false, power),
        lowest: new WindowExtreme(true, power),
        atr: taStep.atr(10),
        src: [],
        trendDir: [],
        ex: [],
        plots: [[], [], []],
        edgeFill: [],
        trailFill: [],
        markers: [],
        barColors: [],
        bgColors: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: { tl: NaN, dir: 1 },
        lists: [],
        series: []
      };
      s.steps = [s.highest, s.lowest, s.atr];
      s.lists = [s.markers, s.barColors, s.bgColors, ...s.times];
      s.series = [s.src, s.trendDir, s.ex, ...s.plots, s.edgeFill, s.trailFill, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const bar = bars[i];
      const src = s.src;
      src[i] = source(bar);
      let len = 0;
      for (let k = 0; k <= power - 2; k++) {
        const a = i - k >= 0 ? src[i - k] : NaN;
        const b = i - k - 1 >= 0 ? src[i - k - 1] : NaN;
        len += Math.abs(a - b);
      }
      const range = s.highest.step(bar.high) - s.lowest.step(bar.low);
      const fdi = gt(range, 0) ? (Math.log(len) - Math.log(range)) / Math.log(power) : 0;
      const buffer = s.atr.step(bar.high, bar.low, bar.close) * (sensitivity * (1 + fdi));
      const close = bar.close;
      if (isNaN(v.tl))
        v.tl = src[i];
      if (v.dir >= 0) {
        if (gt(v.tl - buffer, close)) {
          v.dir = -1;
          v.tl = close + buffer * 0.5;
        } else if (gt(1.5, fdi)) {
          v.tl = max(v.tl, close - buffer);
        }
      } else if (gt(close, v.tl + buffer)) {
        v.dir = 1;
        v.tl = close - buffer * 0.5;
      } else if (gt(1.5, fdi)) {
        v.tl = min(v.tl, close + buffer);
      }
      const trendLine = v.tl;
      const dir = v.dir;
      s.trendDir[i] = dir;
      const prevDir = i > 0 ? s.trendDir[i - 1] : NaN;
      const prevEx = i > 0 && !isNaN(s.ex[i - 1]) ? s.ex[i - 1] : NaN;
      let ex;
      if (i > 0 && dir !== prevDir)
        ex = dir === 1 ? bar.high : bar.low;
      else
        ex = dir === 1 ? Math.max(isNaN(prevEx) ? bar.high : prevEx, bar.high) : Math.min(isNaN(prevEx) ? bar.low : prevEx, bar.low);
      s.ex[i] = ex;
      const t = bar.time;
      const currentColor = dir === 1 ? bullColor : bearColor;
      const noColor = i > 0 && dir !== prevDir;
      const mid = (ex + trendLine) / 2;
      s.plots[0][i] = { time: t, value: ex, color: noColor ? "transparent" : c(currentColor, 40) };
      s.plots[1][i] = { time: t, value: mid, color: noColor ? "transparent" : c(currentColor, 55) };
      s.plots[2][i] = { time: t, value: trendLine, color: noColor ? "transparent" : currentColor };
      s.edgeFill[i] = noColor || !cfg.showFillInput ? "transparent" : c(currentColor, 85);
      s.trailFill[i] = noColor || !cfg.showFillInput ? "transparent" : c(currentColor, 70);
      const bullFlip = dir === 1 && prevDir === -1;
      const bearFlip = dir === -1 && prevDir === 1;
      if (bullFlip && !isNaN(trendLine)) {
        s.markers.push({ time: t, position: "atPriceMiddle", price: trendLine, shape: "circle", color: bullColor, size: "tiny", id: "shape0" });
        s.markers.push({ time: t, position: "atPriceMiddle", price: trendLine, shape: "circle", color: c(bullColor, 50), size: "small", id: "shape1" });
      }
      if (bearFlip && !isNaN(trendLine)) {
        s.markers.push({ time: t, position: "atPriceMiddle", price: trendLine, shape: "circle", color: bearColor, size: "tiny", id: "shape2" });
        s.markers.push({ time: t, position: "atPriceMiddle", price: trendLine, shape: "circle", color: c(bearColor, 50), size: "small", id: "shape3" });
      }
      if (cfg.paintBarsInput)
        s.barColors.push({ time: t, color: c(currentColor, cfg.barTranspInput) });
      if (cfg.paintBgInput)
        s.bgColors.push({ time: t, color: c(currentColor, cfg.bgTranspInput) });
      const any = bullFlip || bearFlip;
      s.flags[0][i] = bullFlip;
      s.flags[1][i] = bearFlip;
      s.flags[2][i] = any;
      if (bullFlip)
        s.times[0].push(t);
      if (bearFlip)
        s.times[1].push(t);
      if (any)
        s.times[2].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice() },
        fills: [
          { plot1: "plot0", plot2: "plot1", colors: s.edgeFill.slice() },
          { plot1: "plot1", plot2: "plot2", colors: s.trailFill.slice() }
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
  { id: "alert0", title: "Bullish Trend", message: "Fractal Exhaustion Band [QuantAlgo]: Bullish trend confirmed on {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert1", title: "Bearish Trend", message: "Fractal Exhaustion Band [QuantAlgo]: Bearish trend confirmed on {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert2", title: "Any Signal Change", message: "Fractal Exhaustion Band [QuantAlgo]: Trend direction flipped on {{exchange}}:{{ticker}} - {{interval}}" }
];
var FractalExhaustionBand = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  FractalExhaustionBand,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
