import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ny-orb-fakeout-detector.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [
  { id: "plot0", title: "ORB High", color: color.green, lineWidth: 1 },
  { id: "plot1", title: "ORB Low", color: color.red, lineWidth: 1 }
];
var metadata = {
  title: "NY ORB + Fakeout Detector",
  shortTitle: "NY ORB + Fakeout Detector",
  overlay: true
};
var DRAWING_BLUE = "#2962FF";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ORB_START = Date.UTC(2025, 5, 3, 13, 30, 0) / 1e3;
var ORB_END = Date.UTC(2025, 5, 3, 13, 45, 0) / 1e3;
function study() {
  return {
    init() {
      const s = {
        plot0: [],
        plot1: [],
        markers: [],
        steps: [],
        vars: { orbHigh: NaN, orbLow: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const inOrb = b.time >= ORB_START && b.time <= ORB_END;
      if (inOrb) {
        v.orbHigh = isNaN(v.orbHigh) ? b.high : Math.max(v.orbHigh, b.high);
        v.orbLow = isNaN(v.orbLow) ? b.low : Math.min(v.orbLow, b.low);
      }
      if (b.time > ORB_END && !inOrb) {
        v.orbHigh = NaN;
        v.orbLow = NaN;
      }
      const orbHigh = v.orbHigh;
      s.plot0[i] = { time: b.time, value: orbHigh, color: color.green };
      s.plot1[i] = { time: b.time, value: v.orbLow, color: color.red };
      const breakoutUp = gt(b.close, orbHigh) && lt(b.open, orbHigh) && gt(b.high - b.close, (b.high - b.low) * 0.5);
      if (breakoutUp)
        s.markers.push({ time: b.time, position: "aboveBar", shape: "xcross", color: DRAWING_BLUE });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plot0.slice(),
          plot1: s.plot1.slice()
        },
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
var NyOrbFakeoutDetector = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  NyOrbFakeoutDetector,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
