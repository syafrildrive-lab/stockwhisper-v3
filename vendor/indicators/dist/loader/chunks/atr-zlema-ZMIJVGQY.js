import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/atr-zlema.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  source: "close",
  zlemaLength: 14,
  atrLength: 14,
  atrMultiplier: 3.5,
  enableNoiseFilter: true,
  noiseFilter: 0.3,
  presetConfig: "Default",
  colorPreset: "Custom",
  bullColorInput: "#00ffaa",
  bearColorInput: "#ff0000",
  cloudTransparency: 50,
  barTransparency: 10,
  showShapes: true,
  enableBarColoring: true
};
var inputConfig = [
  { id: "source", type: "source", title: "Price Source", defval: "close" },
  { id: "zlemaLength", type: "int", title: "ZLEMA Length", defval: 14, min: 1 },
  { id: "atrLength", type: "int", title: "ATR Length", defval: 14, min: 1 },
  { id: "atrMultiplier", type: "float", title: "ATR Multiplier", defval: 3.5, min: 0.1, step: 0.1 },
  { id: "enableNoiseFilter", type: "bool", title: "Enable Noise Filter", defval: true },
  { id: "noiseFilter", type: "float", title: "Noise Filter Threshold", defval: 0.3, min: 0, step: 0.1 },
  { id: "presetConfig", type: "string", title: "Preset Configuration", defval: "Default", options: ["Default", "Fast Response", "Smooth Trend"] },
  { id: "colorPreset", type: "string", title: "Color Preset", defval: "Custom", options: ["Classic", "Aqua", "Cosmic", "Ember", "Neon", "Custom"] },
  { id: "bullColorInput", type: "color", title: "Bullish Trend Color", defval: "#00ffaa" },
  { id: "bearColorInput", type: "color", title: "Bearish Trend Color", defval: "#ff0000" },
  { id: "cloudTransparency", type: "int", title: "Cloud Transparency", defval: 50, min: 0, max: 100 },
  { id: "barTransparency", type: "int", title: "Bar Color Transparency", defval: 10, min: 0, max: 100 },
  { id: "showShapes", type: "bool", title: "Show Trend Reversal Signals", defval: true },
  { id: "enableBarColoring", type: "bool", title: "Enable Bar Coloring", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "ATR ZLEMA", color: "#00ffaa", lineWidth: 2, display: "none" },
  { id: "plot1", title: "ZLEMA", color: "#2962FF", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "ATR ZLEMA [QuantAlgo]",
  shortTitle: "ATR ZLEMA [QuantAlgo]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var COLOR_PRESETS = {
  Classic: ["#00ff00", "#ff0000"],
  Aqua: ["#00bfff", "#ff8c00"],
  Cosmic: ["#49ffce", "#9932cc"],
  Ember: ["#ff6600", "#00cccc"],
  Neon: ["#ffff00", "#ff00ff"]
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  let { zlemaLength, atrLength, atrMultiplier, noiseFilter } = cfg;
  if (cfg.presetConfig === "Fast Response") {
    zlemaLength = 10;
    atrLength = 10;
    atrMultiplier = 2.5;
    noiseFilter = 0.2;
  } else if (cfg.presetConfig === "Smooth Trend") {
    zlemaLength = 21;
    atrLength = 21;
    atrMultiplier = 5;
    noiseFilter = 0.5;
  }
  const [bullColor, bearColor] = COLOR_PRESETS[cfg.colorPreset] ?? [cfg.bullColorInput, cfg.bearColorInput];
  const lag = Math.floor((zlemaLength - 1) / 2);
  const source = barSource(cfg.source);
  const bullGlow = String(color.new(bullColor, 50));
  const bearGlow = String(color.new(bearColor, 50));
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const tr = taStep.tr(true);
      const atr = taStep.rma(atrLength);
      const ema = taStep.ema(zlemaLength);
      const s = {
        tr,
        atr,
        ema,
        src: [],
        zlemaArr: [],
        zlemaATRArr: [],
        trendArr: [],
        topColor: [],
        bottomColor: [],
        plots: [[], []],
        markers: [],
        barColors: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [tr, atr, ema],
        vars: { zlema: NaN, zlemaATR: NaN, trend: 1 },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.barColors, ...s.times];
      s.series = [s.src, s.zlemaArr, s.zlemaATRArr, s.trendArr, s.topColor, s.bottomColor, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time;
      const atr = s.atr.step(s.tr.step(b.high, b.low, b.close));
      const val = source(b);
      s.src[i] = val;
      const rawZlema = s.ema.step(i >= lag ? val + (val - s.src[i - lag]) : NaN);
      if (isNaN(v.zlema)) {
        v.zlema = rawZlema;
      } else if (cfg.enableNoiseFilter) {
        const noiseThreshold = atr * noiseFilter;
        const priceChange = Math.abs(rawZlema - v.zlema);
        if (gt(priceChange, noiseThreshold))
          v.zlema = rawZlema;
      } else {
        v.zlema = rawZlema;
      }
      const zlema = v.zlema;
      const atrBand = atr * atrMultiplier;
      if (isNaN(v.zlemaATR))
        v.zlemaATR = zlema - atrBand;
      if (v.trend === 1) {
        if (lt(zlema, v.zlemaATR)) {
          v.trend = -1;
          v.zlemaATR = zlema + atrBand;
        } else {
          v.zlemaATR = Math.max(v.zlemaATR, zlema - atrBand);
        }
      } else {
        if (gt(zlema, v.zlemaATR)) {
          v.trend = 1;
          v.zlemaATR = zlema - atrBand;
        } else {
          v.zlemaATR = Math.min(v.zlemaATR, zlema + atrBand);
        }
      }
      const trend = v.trend;
      const zlemaATR = v.zlemaATR;
      s.zlemaArr[i] = zlema;
      s.zlemaATRArr[i] = zlemaATR;
      s.trendArr[i] = trend;
      const trendColor = trend === 1 ? bullColor : bearColor;
      const bullSignal = i > 0 && trend === 1 && s.trendArr[i - 1] === -1;
      const bearSignal = i > 0 && trend === -1 && s.trendArr[i - 1] === 1;
      s.flags[0][i] = bullSignal;
      s.flags[1][i] = bearSignal;
      s.flags[2][i] = bullSignal || bearSignal;
      if (bullSignal)
        s.times[0].push(t);
      if (bearSignal)
        s.times[1].push(t);
      if (bullSignal || bearSignal)
        s.times[2].push(t);
      const price = zlemaATR;
      if (cfg.showShapes && !isNaN(price)) {
        if (bullSignal) {
          s.markers.push({ time: t, position: "atPriceMiddle", price, shape: "triangleUp", color: bullColor, size: "tiny", id: "shape0" });
          s.markers.push({ time: t, position: "atPriceMiddle", price, shape: "triangleUp", color: bullGlow, size: "small", id: "shape1" });
        }
        if (bearSignal) {
          s.markers.push({ time: t, position: "atPriceMiddle", price, shape: "triangleDown", color: bearColor, size: "tiny", id: "shape2" });
          s.markers.push({ time: t, position: "atPriceMiddle", price, shape: "triangleDown", color: bearGlow, size: "small", id: "shape3" });
        }
      }
      if (cfg.enableBarColoring)
        s.barColors.push({ time: t, color: String(color.new(trendColor, cfg.barTransparency)) });
      s.topColor[i] = String(color.new(trendColor, cfg.cloudTransparency));
      s.bottomColor[i] = String(color.new(trendColor, 100));
      s.plots[0][i] = { time: t, value: zlemaATR, color: trendColor };
      s.plots[1][i] = { time: t, value: zlema };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice() },
        fills: [{
          plot1: "plot0",
          plot2: "plot1",
          gradient: {
            topValue: s.zlemaATRArr.slice(),
            bottomValue: s.zlemaArr.slice(),
            topColor: s.topColor.slice(),
            bottomColor: s.bottomColor.slice()
          }
        }],
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        // alertcondition(bullSignal) / alertcondition(bearSignal) / alertcondition(bullSignal or bearSignal)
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
  { id: "alert0", title: "Bullish Trend", message: "ATR ZLEMA: BULLISH trend detected on {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert1", title: "Bearish Trend", message: "ATR ZLEMA: BEARISH trend detected on {{exchange}}:{{ticker}} - {{interval}}" },
  {
    id: "alert2",
    title: "Any Trend Change",
    message: "ATR ZLEMA: Trend reversal detected! Check chart {{exchange}}:{{ticker}} - {{interval}}"
  }
];
var ATRZLEMA = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  ATRZLEMA,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
