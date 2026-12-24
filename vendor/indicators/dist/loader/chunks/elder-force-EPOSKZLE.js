import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/elder-force.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 13
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 13, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Elder Force Index", color: "#F44336", lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, color: "#787B86", linestyle: "solid", title: "Zero" }
];
var metadata = {
  title: "Elder Force Index",
  shortTitle: "EFI",
  overlay: false
};
function study(inputs) {
  const { length } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ema = taStep.ema(length);
      const s = { ema, efiData: [], steps: [ema], vars: {}, lists: [], series: [] };
      s.series = [s.efiData];
      return s;
    },
    bar(s, i, bars) {
      const force = i === 0 ? NaN : (bars[i].close - bars[i - 1].close) * (bars[i].volume ?? 0);
      const value = s.ema.step(force);
      s.efiData[i] = { time: bars[i].time, value: value ?? NaN };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.efiData.slice()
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
var ElderForceIndex = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig
};
export {
  ElderForceIndex,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
