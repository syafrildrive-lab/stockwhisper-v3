import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-weighted-macd-v2-vwmacdv2-by-kivan.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastperiod: 12,
  slowperiod: 26,
  signalperiod: 9
};
var inputConfig = [
  { id: "fastperiod", type: "int", title: "fastperiod", defval: 12, min: 1, max: 500 },
  { id: "slowperiod", type: "int", title: "slowperiod", defval: 26, min: 1, max: 500 },
  { id: "signalperiod", type: "int", title: "signalperiod", defval: 9, min: 1, max: 500 }
];
var V3 = (c) => String(color.new(c, 35));
var plotConfig = [
  { id: "plot0", title: "VWMACD", color: V3("#0000FF"), lineWidth: 2 },
  { id: "plot1", title: "Signal", color: V3("#FF0000"), lineWidth: 2 },
  { id: "plot2", title: "Histogram", color: V3("#008000"), lineWidth: 4, style: "histogram" },
  { id: "plot3", title: "Zero", color: V3("#000000"), lineWidth: 1 }
];
var metadata = {
  title: "VOLUME WEIGHTED MACD V2",
  shortTitle: "VWMACDV2",
  overlay: false
};
var fin = (v) => Number.isFinite(v) ? v : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const fastNum = taStep.ema(cfg.fastperiod);
      const fastDen = taStep.ema(cfg.fastperiod);
      const slowNum = taStep.ema(cfg.slowperiod);
      const slowDen = taStep.ema(cfg.slowperiod);
      const sig = taStep.ema(cfg.signalperiod);
      const s = {
        fastNum,
        fastDen,
        slowNum,
        slowDen,
        sig,
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        steps: [fastNum, fastDen, slowNum, slowDen, sig],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1, s.plot2, s.plot3];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const vol = b.volume ?? NaN;
      const vc = vol * b.close;
      const fastMA = (s.fastNum.step(vc) ?? NaN) / (s.fastDen.step(vol) ?? NaN);
      const slowMA = (s.slowNum.step(vc) ?? NaN) / (s.slowDen.step(vol) ?? NaN);
      const vwmacd = fastMA - slowMA;
      const signal = s.sig.step(vwmacd) ?? NaN;
      s.plot0[i] = { time: b.time, value: fin(vwmacd) };
      s.plot1[i] = { time: b.time, value: fin(signal) };
      s.plot2[i] = { time: b.time, value: fin(vwmacd - signal) };
      s.plot3[i] = { time: b.time, value: 0 };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice() }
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
var VolumeWeightedMacdV2VwmacdV2ByKivan = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolumeWeightedMacdV2VwmacdV2ByKivan,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
