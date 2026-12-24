import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/stop-take-bounds.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  stopDistancePercent: 1,
  takeProfitMultiplier: 2
};
var inputConfig = [
  { id: "stopDistancePercent", type: "float", title: "Stop Distance (%)", defval: 1 },
  { id: "takeProfitMultiplier", type: "float", title: "Take Profit Multiplier", defval: 2 }
];
var STOP_COL = String(color.new(color.red, 60));
var TAKE_COL = String(color.new(color.green, 60));
var plotConfig = [
  { id: "plot0", title: "Long Stop Loss", color: STOP_COL, lineWidth: 2 },
  { id: "plot1", title: "Long Take Profit", color: TAKE_COL, lineWidth: 2 },
  { id: "plot2", title: "Short Stop Loss", color: STOP_COL, lineWidth: 2, style: "stepline" },
  { id: "plot3", title: "Short Take Profit", color: TAKE_COL, lineWidth: 2, style: "stepline" }
];
var metadata = {
  title: "Stop/Take Bounds",
  shortTitle: "Stop/Take Bounds",
  overlay: true
};
function study(inputs) {
  const { stopDistancePercent, takeProfitMultiplier } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = { plot0: [], plot1: [], plot2: [], plot3: [], steps: [], vars: {}, lists: [], series: [] };
      s.series = [s.plot0, s.plot1, s.plot2, s.plot3];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const c = b.close;
      const d = c * (stopDistancePercent / 100);
      s.plot0[i] = { time: b.time, value: c - d, color: STOP_COL };
      s.plot1[i] = { time: b.time, value: c + d * takeProfitMultiplier, color: TAKE_COL };
      s.plot2[i] = { time: b.time, value: c + d, color: STOP_COL };
      s.plot3[i] = { time: b.time, value: c - d * takeProfitMultiplier, color: TAKE_COL };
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
var StopTakeBounds = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  StopTakeBounds,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
