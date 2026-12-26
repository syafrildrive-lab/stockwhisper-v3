import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/wicked-fractals.ts
var defaultInputs = {
  n: 2,
  fractalBars: "3"
};
var inputConfig = [
  { id: "n", type: "int", title: "Periods", defval: 2, min: 2 },
  { id: "fractalBars", type: "string", title: "3 or 5 Bar Fractal", defval: "3", options: ["3", "5"] }
];
var plotConfig = [
  { id: "plot0", title: "Close", color: "transparent", lineWidth: 0, display: "none" }
];
var metadata = {
  title: "WICK.ED Fractals",
  shortTitle: "WFrac",
  overlay: true
};
var SHAPE_COLOR = "rgba(255,255,255,0.75)";
var highAt = (bars, i, k) => i - k >= 0 ? bars[i - k].high : NaN;
var lowAt = (bars, i, k) => i - k >= 0 ? bars[i - k].low : NaN;
function study(inputs) {
  const { n, fractalBars } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = { plot0: [], markers: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.markers];
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      s.plot0[i] = { time: bars[i].time, value: NaN };
      if (i < 2)
        return;
      let dnFractal = false;
      let upFractal = false;
      if (fractalBars === "5") {
        dnFractal = highAt(bars, i, n - 2) < highAt(bars, i, n) && highAt(bars, i, n - 1) < highAt(bars, i, n) && highAt(bars, i, n + 1) < highAt(bars, i, n) && highAt(bars, i, n + 2) < highAt(bars, i, n);
        upFractal = lowAt(bars, i, n - 2) > lowAt(bars, i, n) && lowAt(bars, i, n - 1) > lowAt(bars, i, n) && lowAt(bars, i, n + 1) > lowAt(bars, i, n) && lowAt(bars, i, n + 2) > lowAt(bars, i, n);
      } else if (fractalBars === "3") {
        dnFractal = highAt(bars, i, n - 1) < highAt(bars, i, n) && highAt(bars, i, n + 1) < highAt(bars, i, n);
        upFractal = lowAt(bars, i, n - 1) > lowAt(bars, i, n) && lowAt(bars, i, n + 1) > lowAt(bars, i, n);
      }
      const time = bars[i - 2].time;
      if (dnFractal) {
        s.markers.push({ time, position: "aboveBar", shape: "triangleDown", color: SHAPE_COLOR });
      }
      if (upFractal) {
        s.markers.push({ time, position: "belowBar", shape: "triangleUp", color: SHAPE_COLOR });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice() },
        markers: s.markers.slice()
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
var WickedFractals = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  WickedFractals,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
