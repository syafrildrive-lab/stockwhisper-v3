import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/fisher-transform.ts
var defaultInputs = {
  length: 9
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 9, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Fisher", color: "#2962FF", lineWidth: 1 },
  { id: "plot1", title: "Trigger", color: "#FF6D00", lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_1", price: 1.5, color: "#E91E63", linestyle: "dashed", title: "1.5" },
  { id: "hline_2", price: 0.75, color: "#787B86", linestyle: "dashed", title: "0.75" },
  { id: "hline_3", price: 0, color: "#E91E63", linestyle: "dashed", title: "0" },
  { id: "hline_4", price: -0.75, color: "#787B86", linestyle: "dashed", title: "-0.75" },
  { id: "hline_5", price: -1.5, color: "#E91E63", linestyle: "dashed", title: "-1.5" }
];
var metadata = {
  title: "Fisher Transform",
  shortTitle: "Fisher",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const { length } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const high = new WindowExtreme(false, length);
      const low = new WindowExtreme(true, length);
      const s = {
        high,
        low,
        fisher: [],
        plotData0: [],
        plotData1: [],
        steps: [high, low],
        vars: { value: NaN, fish1: NaN },
        lists: [],
        series: []
      };
      s.series = [s.fisher, s.plotData0, s.plotData1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const hl2 = (b.high + b.low) / 2;
      const high_ = s.high.step(hl2);
      const low_ = s.low.step(hl2);
      const nzValue = Number.isNaN(v.value) ? 0 : v.value;
      const nzFish1 = Number.isNaN(v.fish1) ? 0 : v.fish1;
      const raw = 0.66 * ((hl2 - low_) / (high_ - low_) - 0.5) + 0.67 * nzValue;
      v.value = gt(raw, 0.99) ? 0.999 : lt(raw, -0.99) ? -0.999 : raw;
      v.fish1 = 0.5 * Math.log((1 + v.value) / (1 - v.value)) + 0.5 * nzFish1;
      s.fisher[i] = v.fish1;
      s.plotData0[i] = { time: b.time, value: Number.isFinite(v.fish1) ? v.fish1 : NaN };
      const prev = i > 0 ? s.fisher[i - 1] : NaN;
      s.plotData1[i] = { time: b.time, value: Number.isFinite(prev) ? prev : NaN };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.plotData0.slice(),
          "plot1": s.plotData1.slice()
        }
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
var FisherTransform = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig
};
export {
  FisherTransform,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
