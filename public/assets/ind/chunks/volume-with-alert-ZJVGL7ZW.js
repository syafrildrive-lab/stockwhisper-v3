import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-with-alert.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  threshold: 1e3,
  maLength: 20
};
var inputConfig = [
  { id: "threshold", type: "float", title: "Alert when volume is \u2265 to", defval: 1e3, min: 0 },
  { id: "maLength", type: "int", title: "Volume moving average length (visual only)", defval: 20, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Volume", color: color.teal, lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Volume Moving Average", color: color.blue, lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_threshold", price: 1e3, title: "Threshold Line", color: String(color.new(color.orange, 40)), linestyle: "dashed", linewidth: 1 }
];
var metadata = {
  title: "Volume with Alert",
  shortTitle: "Vol Alert",
  overlay: false,
  format: "volume"
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ma = new WindowSma(cfg.maLength);
      const s = { ma, plot0: [], plot1: [], flags: [], times: [], steps: [ma], vars: {}, lists: [], series: [] };
      s.lists = [s.times];
      s.series = [s.plot0, s.plot1, s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const vol = b.volume ?? NaN;
      const maVol = s.ma.step(vol) ?? NaN;
      const isBullish = ge(b.close, b.open);
      const baseColor = isBullish ? color.teal : color.red;
      const triggered = ge(vol, cfg.threshold);
      s.flags[i] = triggered;
      if (triggered)
        s.times.push(b.time);
      s.plot0[i] = { time: b.time, value: vol, color: triggered ? color.yellow : baseColor };
      s.plot1[i] = { time: b.time, value: maVol };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: [
          { value: cfg.threshold, options: { title: "Threshold Line", color: String(color.new(color.orange, 40)), linestyle: "dashed", linewidth: 1 } }
        ],
        alerts: liveAlertStates(alertConditions, [s.times], [n > 0 && s.flags[n - 1]])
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
  { id: "alert0", title: "Volume exceeds threshold", message: "High volume on {{ticker}} ({{interval}}): exceeds the configured threshold." }
];
var VolumeWithAlert = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  VolumeWithAlert,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
