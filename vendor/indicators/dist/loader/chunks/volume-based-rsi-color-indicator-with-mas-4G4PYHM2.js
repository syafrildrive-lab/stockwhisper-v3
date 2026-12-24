import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-based-rsi-color-indicator-with-mas.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lengthRSI: 14,
  overboughtLevel: 70,
  oversoldLevel: 30,
  highVolumeMultiplier: 2,
  maLength200: 200,
  maLength20: 20,
  maType: "SMA"
};
var inputConfig = [
  { id: "lengthRSI", type: "int", title: "RSI Length", defval: 14 },
  { id: "overboughtLevel", type: "int", title: "Overbought Level", defval: 70 },
  { id: "oversoldLevel", type: "int", title: "Oversold Level", defval: 30 },
  { id: "highVolumeMultiplier", type: "float", title: "High Volume Multiplier", defval: 2 },
  { id: "maLength200", type: "int", title: "Long MA Length", defval: 200 },
  { id: "maLength20", type: "int", title: "Short MA Length", defval: 20 },
  { id: "maType", type: "string", title: "MA Type", defval: "SMA", options: ["SMA", "EMA"] }
];
var ORANGE = String(color.new(color.orange, 0));
var PURPLE = String(color.new(color.purple, 0));
var plotConfig = [
  { id: "plot0", title: "RSI", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "200 MA", color: ORANGE, lineWidth: 1 },
  { id: "plot2", title: "20 MA", color: PURPLE, lineWidth: 1 }
];
var metadata = {
  title: "Volume-Based RSI Color Indicator with MAs",
  shortTitle: "VBRCI_MAs",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const ma = (len) => cfg.maType === "SMA" ? new WindowSma(len) : taStep.ema(len);
  return {
    init() {
      const rsi = taStep.rsi(cfg.lengthRSI);
      const avgVolume = new WindowSma(cfg.lengthRSI);
      const ma200 = ma(cfg.maLength200);
      const ma20 = ma(cfg.maLength20);
      const s = {
        rsi,
        avgVolume,
        ma200,
        ma20,
        plot0: [],
        plot1: [],
        plot2: [],
        steps: [rsi, avgVolume, ma200, ma20],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const rsi = s.rsi.step(b.close);
      const volume = b.volume ?? NaN;
      const avgVolume = s.avgVolume.step(volume);
      const ma200 = s.ma200.step(rsi);
      const ma20 = s.ma20.step(rsi);
      const highVolume = gt(volume, avgVolume * cfg.highVolumeMultiplier);
      const c = ge(rsi, cfg.overboughtLevel) && highVolume ? color.red : le(rsi, cfg.oversoldLevel) && highVolume ? color.green : color.blue;
      s.plot0[i] = { time: b.time, value: rsi, color: c };
      s.plot1[i] = { time: b.time, value: ma200, color: ORANGE };
      s.plot2[i] = { time: b.time, value: ma20, color: PURPLE };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plot0.slice(),
          plot1: s.plot1.slice(),
          plot2: s.plot2.slice()
        },
        hlines: [
          { value: cfg.overboughtLevel, options: { title: "Overbought", color: color.red, linestyle: "dashed" } },
          { value: cfg.oversoldLevel, options: { title: "Oversold", color: color.green, linestyle: "dashed" } }
        ]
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
var VolumeBasedRsiColorIndicatorWithMas = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolumeBasedRsiColorIndicatorWithMas,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
