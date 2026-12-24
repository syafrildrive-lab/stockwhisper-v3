import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/z-score-trend-monitor.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  lenShort: 14,
  weiShort: 1,
  lenLong: 60,
  weiLong: 1,
  zThreshold: 2,
  lookback: 100
};
var inputConfig = [
  { id: "lenShort", type: "int", title: "Short SMA", defval: 14 },
  { id: "weiShort", type: "float", title: "Short Term Weight", defval: 1, max: 1, step: 0.01 },
  { id: "lenLong", type: "int", title: "Long SMA", defval: 60 },
  { id: "weiLong", type: "float", title: "Long Term Weight", defval: 1, max: 1, step: 0.01 },
  { id: "zThreshold", type: "float", title: "Z-Score Threshold", defval: 2, step: 0.1 },
  { id: "lookback", type: "int", title: "Z-Score Lookback Window", defval: 100 }
];
var plotConfig = [
  { id: "plot0", title: "Z-Score", color: color.blue, lineWidth: 2 }
];
var metadata = {
  title: "Z-Score Trend Monitor [EdgeTerminal]",
  shortTitle: "Z-Score Trend Monitor [EdgeTerminal]",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = {
        smaShort: new WindowSma(cfg.lenShort),
        smaLong: new WindowSma(cfg.lenLong),
        spreadMean: new WindowSma(cfg.lookback),
        spreadStd: new WindowStdev(cfg.lookback),
        plot0: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.smaShort, s.smaLong, s.spreadMean, s.spreadStd];
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const smaShort = s.smaShort.step(b.close) * cfg.weiShort;
      const smaLong = s.smaLong.step(b.close) * cfg.weiLong;
      const spread = smaShort - smaLong;
      const spreadMean = s.spreadMean.step(spread);
      const spreadStd = s.spreadStd.step(spread);
      const z = (spread - spreadMean) / spreadStd;
      s.plot0[i] = { time: b.time, value: Number.isFinite(z) ? z : NaN, color: color.blue };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines: [
          { value: cfg.zThreshold, options: { title: "Upper Threshold", color: color.red, linestyle: "dashed" } },
          { value: -cfg.zThreshold, options: { title: "Lower Threshold", color: color.green, linestyle: "dashed" } },
          { value: 0, options: { title: "Zero Line", color: color.gray, linestyle: "dashed" } }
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
var ZScoreTrendMonitor = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ZScoreTrendMonitor,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
