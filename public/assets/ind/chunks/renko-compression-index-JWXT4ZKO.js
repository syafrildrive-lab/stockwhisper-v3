import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/renko-compression-index.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  rciLength: 10
};
var inputConfig = [
  { id: "rciLength", type: "int", title: "RCI Lookback Length", defval: 10, min: 2 }
];
var plotConfig = [
  { id: "plot0", title: "RCI", color: color.orange, lineWidth: 2 }
];
var metadata = {
  title: "Renko Compression Index (RCI)",
  shortTitle: "Renko Compression Index (RCI)",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.rciLength;
  return {
    init() {
      const s = { direction: [], plot0: [], steps: [], vars: {}, lists: [], series: [] };
      s.series = [s.direction, s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const direction = s.direction;
      const change = i > 0 ? b.close - bars[i - 1].close : NaN;
      direction[i] = gt(change, 0) ? 1 : gt(0, change) ? -1 : 0;
      let rci = 0;
      if (i - len >= 0) {
        let switches = 0;
        let prev = direction[i - len];
        for (let k = 1; k <= len - 1; k++) {
          const curr = direction[i - (len - k)];
          if (curr !== prev)
            switches++;
          prev = curr;
        }
        rci = switches / (len - 1) * 100;
      }
      s.plot0[i] = { time: b.time, value: rci, color: color.orange };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines: [
          { value: 80, options: { title: "High Compression", color: color.red, linestyle: "dashed" } },
          { value: 50, options: { title: "Neutral", color: color.gray, linestyle: "dotted" } },
          { value: 20, options: { title: "Low Compression", color: color.green, linestyle: "dashed" } }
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
var RenkoCompressionIndex = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RenkoCompressionIndex,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
