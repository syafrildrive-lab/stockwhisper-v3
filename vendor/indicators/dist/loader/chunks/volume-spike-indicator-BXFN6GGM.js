import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-spike-indicator.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [];
var metadata = {
  title: "Volume Spike Indicator",
  shortTitle: "Volume Spike Indicator",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study() {
  const length = 20;
  const spikeMultiplier = 4;
  const red = String(color.red);
  return {
    init() {
      const sma = new WindowSma(length);
      const s = { sma, markers: [], steps: [sma], vars: {}, lists: [], series: [] };
      s.lists = [s.markers];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const volume = b.volume ?? NaN;
      const volumeSMA = s.sma.step(volume);
      const isVolumeSpike = gt(volume, volumeSMA * spikeMultiplier);
      if (!isVolumeSpike)
        return;
      s.markers.push({ time: b.time, position: "aboveBar", shape: "cross", color: red, size: "small" });
      s.markers.push({ time: b.time, position: "aboveBar", shape: "xcross", color: red, size: "small" });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice()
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
var VolumeSpikeIndicator = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  VolumeSpikeIndicator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
