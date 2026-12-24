import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/dpo.ts
var defaultInputs = {
  length: 21,
  centered: false
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 21, min: 1 },
  { id: "centered", type: "bool", title: "Centered", defval: false, tooltip: "When the DPO is centered, the DPO line stays offset towards the left. When it is not centered, it shifts back to the right to match current price.", display: "none" }
];
var plotConfig = [
  { id: "plot0", title: "DPO", color: "#43A047", lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, color: "#787B86", linestyle: "solid", title: "Zero Line" }
];
var metadata = {
  title: "Detrended Price Oscillator",
  shortTitle: "DPO",
  overlay: false
};
function study(inputs) {
  const { length, centered } = { ...defaultInputs, ...inputs };
  const barsback = Math.floor(length / 2) + 1;
  return {
    init() {
      const sma = new WindowSma(length);
      const s = { sma, ma: [], dpoData: [], steps: [sma], vars: {}, lists: [], series: [] };
      s.series = [s.ma, s.dpoData];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const ma = s.sma.step(bar.close);
      s.ma[i] = ma;
      if (centered) {
        s.dpoData[i] = { time: bar.time, value: NaN };
        const k = i - barsback;
        if (k >= 0)
          s.dpoData[k] = { time: bars[k].time, value: bars[k].close - ma };
      } else {
        const maIndex = i - barsback;
        s.dpoData[i] = maIndex < 0 ? { time: bar.time, value: NaN } : { time: bar.time, value: bar.close - s.ma[maIndex] };
      }
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.dpoData.slice()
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
var DPO = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig
};
export {
  DPO,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
