import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/bull-bear-power.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 13
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 13 }
];
var plotConfig = [
  { id: "plot0", title: "BBPower", color: "#089981", lineWidth: 1, style: "columns" }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, color: "#787B86", linestyle: "solid", title: "Zero Line" }
];
var metadata = {
  title: "Bull Bear Power",
  shortTitle: "BBP",
  overlay: false
};
function study(inputs) {
  const { length } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ema = taStep.ema(length);
      const s = { ema, bbpData: [], steps: [ema], vars: {}, lists: [], series: [] };
      s.series = [s.bbpData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const ema = s.ema.step(b.close);
      const v = b.high - ema + (b.low - ema);
      const color = v >= 0 ? "#089981" : "#f23645";
      s.bbpData[i] = { time: b.time, value: v, color };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.bbpData.slice()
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
var BullBearPower = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig
};
export {
  BullBearPower,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
