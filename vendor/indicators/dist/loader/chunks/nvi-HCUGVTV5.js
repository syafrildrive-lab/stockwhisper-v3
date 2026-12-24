import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/nvi.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  signalLength: 255
};
var inputConfig = [
  { id: "signalLength", type: "int", title: "EMA length", defval: 255, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "NVI", color: "#2962FF", lineWidth: 1 },
  { id: "plot1", title: "NVI-based EMA", color: "#FF9800", lineWidth: 1 }
];
var metadata = {
  title: "Negative Volume Index",
  shortTitle: "NVI",
  overlay: false
};
function study(inputs) {
  const { signalLength } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ema = taStep.ema(signalLength);
      const s = { ema, nviData: [], emaData: [], steps: [ema], vars: { index: NaN }, lists: [], series: [] };
      s.series = [s.nviData, s.emaData];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const prev = !v.index ? 1 : v.index;
      const c = b.close;
      const prevC = i === 0 ? NaN : bars[i - 1].close;
      let index = prev;
      if (c && prevC) {
        const pv = i === 0 ? NaN : bars[i - 1].volume ?? NaN;
        const prevV = i === 0 || Number.isNaN(pv) ? 0 : pv;
        if ((b.volume ?? NaN) < prevV)
          index = prev + (c - prevC) / prevC * prev;
      }
      v.index = index;
      const nvi = index * 1e3;
      s.nviData[i] = { time: b.time, value: nvi };
      s.emaData[i] = { time: b.time, value: s.ema.step(nvi) };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.nviData.slice(),
          "plot1": s.emaData.slice()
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
var NegativeVolumeIndex = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  NegativeVolumeIndex,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
