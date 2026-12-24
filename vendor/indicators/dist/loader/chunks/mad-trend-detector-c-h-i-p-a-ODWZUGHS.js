import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/mad-trend-detector-c-h-i-p-a.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  maLength: 8,
  madLength: 20,
  madMultiplier: 0.9,
  upperDeviation: 1,
  lowerDeviation: 1,
  maType: "EMA"
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "maLength", type: "int", title: "MA Length", defval: 8, min: 1 },
  { id: "madLength", type: "int", title: "MAD Length", defval: 20, min: 1 },
  { id: "madMultiplier", type: "float", title: "MAD Multiplier", defval: 0.9, min: 0.1, step: 0.1 },
  { id: "upperDeviation", type: "float", title: "Upper Band Strength", defval: 1, min: 0.1, max: 10, step: 0.02 },
  { id: "lowerDeviation", type: "float", title: "Lower Band Strength", defval: 1, min: 0.1, max: 10, step: 0.02 },
  { id: "maType", type: "string", title: "MA Type", defval: "EMA", options: ["EMA", "SMA"] }
];
var plotConfig = [
  { id: "plot0", title: "Upper Band", color: color.gray, lineWidth: 1 },
  { id: "plot1", title: "Lower Band", color: color.gray, lineWidth: 1 }
];
var metadata = {
  title: "MAD Trend Detector ~ C H I P A",
  shortTitle: "MAD Trend Detector ~ C H I P A",
  overlay: false
};
var gt = (a, b) => a - b > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const up = String(color.rgb(0, 180, 255));
  const down = String(color.rgb(255, 80, 60));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const ma = cfg.maType === "EMA" ? taStep.ema(cfg.maLength) : new WindowSma(cfg.maLength);
      const med = taStep.median(cfg.madLength);
      const mad = new WindowSma(cfg.madLength);
      const s = {
        ma,
        med,
        mad,
        pane: [],
        overlay: [],
        plot0: [],
        plot1: [],
        steps: [ma, med, mad],
        vars: { signal: 0 },
        lists: [],
        series: []
      };
      s.series = [s.pane, s.overlay, s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const src = value(b);
      const ma = s.ma.step(src);
      const med = s.med.step(src);
      const mad = s.mad.step(Math.abs(src - med));
      const madScaled = mad * cfg.madMultiplier;
      const upper = ma + madScaled * cfg.upperDeviation;
      const lower = ma - madScaled * cfg.lowerDeviation;
      if (gt(b.close, upper))
        s.vars.signal = 1;
      if (gt(lower, b.close))
        s.vars.signal = -1;
      const signal = s.vars.signal;
      s.plot0[i] = { time: b.time, value: upper };
      s.plot1[i] = { time: b.time, value: lower };
      const c = signal === 1 ? up : signal === -1 ? down : "transparent";
      const candle = { time: b.time, open: b.open, high: b.high, low: b.low, close: b.close, color: c, wickColor: c, borderColor: c };
      s.pane[i] = candle;
      s.overlay[i] = { ...candle, forceOverlay: true };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: [],
        plotCandles: { barColoring: s.pane.slice(), barColoringOverlay: s.overlay.slice() }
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
var MadTrendDetector = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MadTrendDetector,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
