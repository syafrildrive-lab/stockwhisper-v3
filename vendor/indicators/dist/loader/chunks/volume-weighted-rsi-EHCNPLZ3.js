import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-weighted-rsi.ts
import { taStep, color, str } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  length: 14,
  overbought: 70,
  oversold: 30,
  showCenterline: true,
  showOverboughtOversold: true
};
var inputConfig = [
  { id: "length", type: "int", title: "VW RSI Length", defval: 14, min: 1, step: 1 },
  { id: "overbought", type: "float", title: "Overbought Level", defval: 70, min: 50, max: 100, step: 1 },
  { id: "oversold", type: "float", title: "Oversold Level", defval: 30, min: 0, max: 50, step: 1 },
  { id: "showCenterline", type: "bool", title: "Show Centerline", defval: true },
  { id: "showOverboughtOversold", type: "bool", title: "Show Overbought/Oversold Lines", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "VW RSI", color: color.green, lineWidth: 2 }
];
var metadata = {
  title: "Volume Weighted RSI (VW RSI)",
  shortTitle: "Volume Weighted RSI (VW RSI)",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const obBg = String(color.new(color.red, 90));
  const osBg = String(color.new(color.green, 90));
  const messages = [
    "VW RSI Bullish: Crossed above 50",
    "VW RSI Bearish: Crossed below 50",
    "VW RSI Overbought: Crossed above " + str.tostring(cfg.overbought),
    "VW RSI Oversold: Crossed below " + str.tostring(cfg.oversold)
  ];
  return {
    init() {
      const avgUp = taStep.rma(cfg.length);
      const avgDown = taStep.rma(cfg.length);
      const s = {
        avgUp,
        avgDown,
        rsi: [],
        plot0: [],
        bgColors: [],
        alertCalls: [],
        steps: [avgUp, avgDown],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.bgColors, s.alertCalls];
      s.series = [s.rsi, s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const vol = b.volume ?? NaN;
      const upVolume = i > 0 && gt(b.close, bars[i - 1].close) ? vol : 0;
      const downVolume = i > 0 && lt(b.close, bars[i - 1].close) ? vol : 0;
      const avgUp = s.avgUp.step(upVolume);
      const avgDown = s.avgDown.step(downVolume);
      const vwRs = avgUp / avgDown;
      const vwRsi = 100 - 100 / (1 + vwRs);
      s.rsi[i] = vwRsi;
      const c = gt(vwRsi, 50) ? color.green : lt(vwRsi, 50) ? color.red : color.gray;
      s.plot0[i] = { time, value: Number.isFinite(vwRsi) ? vwRsi : NaN, color: c };
      if (gt(vwRsi, cfg.overbought))
        s.bgColors.push({ time, color: obBg });
      else if (lt(vwRsi, cfg.oversold))
        s.bgColors.push({ time, color: osBg });
      const pv = i > 0 ? s.rsi[i - 1] : NaN;
      if (vwRsi > 50 && pv <= 50)
        s.alertCalls.push({ time, message: messages[0], freq: "once_per_bar" });
      if (vwRsi < 50 && pv >= 50)
        s.alertCalls.push({ time, message: messages[1], freq: "once_per_bar" });
      if (vwRsi > cfg.overbought && pv <= cfg.overbought)
        s.alertCalls.push({ time, message: messages[2], freq: "once_per_bar" });
      if (vwRsi < cfg.oversold && pv >= cfg.oversold)
        s.alertCalls.push({ time, message: messages[3], freq: "once_per_bar" });
    },
    result(s) {
      const hlines = [];
      if (cfg.showCenterline) {
        hlines.push({ value: 50, options: { title: "Centerline", color: color.gray, linestyle: "dashed" } });
      }
      if (cfg.showOverboughtOversold) {
        hlines.push({ value: cfg.overbought, options: { title: "Overbought", color: color.red, linestyle: "dashed" } });
        hlines.push({ value: cfg.oversold, options: { title: "Oversold", color: color.green, linestyle: "dashed" } });
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines,
        bgColors: s.bgColors.slice(),
        alertCalls: s.alertCalls.slice()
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
var VolumeWeightedRsi = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  VolumeWeightedRsi,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
