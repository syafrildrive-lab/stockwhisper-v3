import {
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/madz-moving-average-deviation-z-score.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 150,
  src: "close",
  maType: "VWMA",
  lookback: 85,
  smoothLength: 14,
  obLevel: 1.5,
  osLevel: -1.5,
  dynLength: 60,
  showDynBands: false,
  showExtreme: true
};
var G_MA = "Moving Average Settings";
var G_Z = "Z-Score & Smoothing";
var G_LEVELS = "Threshold Levels";
var G_DISPLAY = "Display Options";
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 150, min: 1, group: G_MA },
  { id: "src", type: "source", title: "Source", defval: "close", group: G_MA },
  { id: "maType", type: "string", title: "MA Type", defval: "VWMA", options: ["SMA", "EMA", "WMA", "VWMA", "HMA", "RMA"], group: G_MA },
  {
    id: "lookback",
    type: "int",
    title: "Z-Score Lookback Period",
    defval: 85,
    min: 1,
    group: G_Z,
    tooltip: "Number of bars used to calculate the Z-Score (longer = smoother, shorter = more reactive)"
  },
  { id: "smoothLength", type: "int", title: "Smoothing Period", defval: 14, min: 1, group: G_Z },
  { id: "obLevel", type: "float", title: "Overbought Level (+%)", defval: 1.5, step: 0.01, group: G_LEVELS },
  { id: "osLevel", type: "float", title: "Oversold Level (-%)", defval: -1.5, step: 0.01, group: G_LEVELS },
  { id: "dynLength", type: "int", title: "Dynamic Bands Length", defval: 60, min: 1, group: G_DISPLAY },
  { id: "showDynBands", type: "bool", title: "Show Dynamic Extreme Bands", defval: false, group: G_DISPLAY },
  { id: "showExtreme", type: "bool", title: "Highlight Extreme Zones (Background)", defval: true, group: G_DISPLAY }
];
var OB_COLOR = String(color.rgb(255, 0, 0));
var OS_COLOR = String(color.rgb(0, 255, 21));
var plotConfig = [
  { id: "plot0", title: "MADZ", color: color.gray, lineWidth: 2 },
  { id: "plot1", title: "Dynamic OB Band", color: OB_COLOR, lineWidth: 1 },
  { id: "plot2", title: "Dynamic OS Band", color: OS_COLOR, lineWidth: 1 },
  { id: "plot3", title: "Midline", color: color.white, lineWidth: 1 },
  { id: "plot4", title: "Overbought", color: OB_COLOR, lineWidth: 1, style: "circles" },
  { id: "plot5", title: "Oversold", color: OS_COLOR, lineWidth: 1, style: "circles" }
];
var metadata = {
  title: "MADZ - Moving Average Deviation Z-Score",
  shortTitle: "MADZ",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var OB_BG = String(color.new(OB_COLOR, 50));
var OS_BG = String(color.new(OS_COLOR, 50));
var NO_BG = String(color.new(color.black, 100));
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const maStep = () => {
    const len = cfg.length;
    switch (cfg.maType) {
      case "EMA": {
        const m = taStep.ema(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, len), commit: () => m.commit() };
      }
      case "VWMA":
        return taStep.vwma(len);
      case "HMA": {
        const m = taStep.hma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "RMA": {
        const m = taStep.rma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      default: {
        const m = new WindowSma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
    }
  };
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        ma: maStep(),
        mean: new WindowSma(cfg.lookback),
        sd: new WindowStdev(cfg.lookback),
        madz: taStep.vwma(cfg.smoothLength),
        valSd: new WindowStdev(cfg.dynLength),
        plots: Array.from({ length: 6 }, () => []),
        bgColors: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.ma, s.mean, s.sd, s.madz, s.valSd];
      s.series = [...s.plots, s.bgColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const volume = b.volume ?? NaN;
      const ma = s.ma.step(value(b), volume);
      const percDev = (b.close - ma) / ma;
      const mean = s.mean.step(percDev);
      const sd = s.sd.step(percDev);
      const rawZ = (percDev - mean) / (eq(sd, 0) ? 1e-6 : sd);
      const madz = s.madz.step(rawZ, volume);
      const valSd = s.valSd.step(madz);
      const valOb = valSd * 3;
      const valOs = -valSd * 3;
      if (cfg.showExtreme) {
        const c = gt(madz, valOb) ? OB_BG : lt(madz, valOs) ? OS_BG : NO_BG;
        s.bgColors[i] = { time, color: c };
      }
      const lineColor = lt(madz, cfg.osLevel) ? OS_COLOR : gt(madz, cfg.obLevel) ? OB_COLOR : color.gray;
      const p = s.plots;
      p[0][i] = { time, value: fin(madz), color: lineColor };
      p[1][i] = { time, value: cfg.showDynBands ? fin(valOb) : NaN, color: OB_COLOR };
      p[2][i] = { time, value: cfg.showDynBands ? fin(valOs) : NaN, color: OS_COLOR };
      p[3][i] = { time, value: 0, color: color.white };
      p[4][i] = { time, value: cfg.obLevel, color: OB_COLOR };
      p[5][i] = { time, value: cfg.osLevel, color: OS_COLOR };
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice(),
          plot5: p[5].slice()
        },
        bgColors: cfg.showExtreme ? s.bgColors.slice() : []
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
var MadzMovingAverageDeviationZScore = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MadzMovingAverageDeviationZScore,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
