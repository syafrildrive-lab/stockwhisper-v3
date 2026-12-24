import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/hawkeye-volume.ts
var defaultInputs = {
  length: 20
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 20, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Volume", color: "#787B86", lineWidth: 4, style: "columns" }
];
var metadata = {
  title: "HawkEye Volume",
  shortTitle: "HEVol",
  overlay: false
};
function study() {
  return {
    init() {
      const s = { plot0: [], steps: [], vars: {}, lists: [], series: [] };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const vol = bar.volume ?? 0;
      const midPrice = (bar.high + bar.low) / 2;
      const range = bar.high - bar.low;
      const prevRange = i > 0 ? bars[i - 1].high - bars[i - 1].low : range;
      let color;
      if (bar.close > midPrice && range < prevRange) {
        color = "#26A69A";
      } else if (bar.close < midPrice && range < prevRange) {
        color = "#EF5350";
      } else {
        color = "#787B86";
      }
      s.plot0[i] = { time: bar.time, value: vol, color };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice() }
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}) {
  return fullResult(createRun(_inputs).update(bars));
}
var HawkEyeVolume = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  HawkEyeVolume,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
