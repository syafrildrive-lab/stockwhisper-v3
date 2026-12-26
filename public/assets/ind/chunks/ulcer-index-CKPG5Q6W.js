import {
  WindowExtreme,
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/ulcer-index.ts
var defaultInputs = {
  src: "close",
  length: 14
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "length", type: "int", title: "Length", defval: 14, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Ulcer Index", color: "#2962FF", lineWidth: 1 },
  // Reference: a hidden zero plot, the other side of the "Plots Background" fill
  { id: "plot1", title: "", color: "#2962FF", lineWidth: 1, display: "none", editable: false }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, title: "Zero", color: "#808080", linestyle: "dashed", linewidth: 1 }
];
var metadata = {
  title: "Ulcer Index",
  shortTitle: "UI",
  overlay: false
};
function study(inputs) {
  const { length, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const highest = new WindowExtreme(false, length);
      const meanSq = new WindowSma(length);
      const s = { highest, meanSq, plotData: [], zero: [], steps: [highest, meanSq], vars: {}, lists: [], series: [] };
      s.series = [s.plotData, s.zero];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const v = value(bars[i]);
      const hi = s.highest.step(v);
      let drawdownSq = NaN;
      if (hi !== 0) {
        const dd = 100 * (v - hi) / hi;
        drawdownSq = dd * dd;
      }
      const meanSq = s.meanSq.step(drawdownSq);
      s.plotData[i] = { time, value: !isNaN(meanSq) ? Math.sqrt(meanSq) : NaN };
      s.zero[i] = { time, value: 0 };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.plotData.slice(),
          "plot1": s.zero.slice()
        },
        // Reference: fill between the index and the zero plot
        fills: [{ id: "fill_0", plot1: "plot0", plot2: "plot1", options: { color: "rgba(33,150,243,0.1)", title: "Plots Background" } }]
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
var UlcerIndex = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig
};
export {
  UlcerIndex,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
