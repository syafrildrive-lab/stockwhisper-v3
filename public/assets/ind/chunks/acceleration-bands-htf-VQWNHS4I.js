import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/acceleration-bands-htf.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  p: 80
};
var inputConfig = [
  { id: "p", type: "int", title: "Lookback Window (20,80)", defval: 80, min: 2 }
];
var plotConfig = [
  { id: "plot0", title: "Upper", color: color.gray, lineWidth: 1 },
  { id: "plot1", title: "Lower", color: color.gray, lineWidth: 1 },
  { id: "plot2", title: "Middle", color: color.orange, lineWidth: 1 }
];
var metadata = {
  title: "Acceleration Bands HTF",
  shortTitle: "Acceleration Bands HTF",
  overlay: true
};
var na = (v) => v === null || v === void 0 || !Number.isFinite(v) ? NaN : v;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const upper = new WindowSma(cfg.p);
      const ma = new WindowSma(cfg.p);
      const lower = new WindowSma(cfg.p);
      const s = { upper, ma, lower, plot0: [], plot1: [], plot2: [], steps: [upper, ma, lower], vars: {}, lists: [], series: [] };
      s.series = [s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const upSrc = b.high * (1 + 4 * (b.high - b.low) / (b.high + b.low));
      const lowSrc = b.low * (1 - 4 * (b.high - b.low) / (b.high + b.low));
      const upper = s.upper.step(upSrc);
      const ma = s.ma.step(b.close);
      const lower = s.lower.step(lowSrc);
      s.plot0[i] = { time: b.time, value: na(upper), color: color.gray };
      s.plot1[i] = { time: b.time, value: na(lower), color: color.gray };
      s.plot2[i] = { time: b.time, value: na(ma), color: color.orange };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() }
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
var AccelerationBandsHtf = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AccelerationBandsHtf,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
