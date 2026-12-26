import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/pvi.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  signalLength: 255
};
var inputConfig = [
  { id: "signalLength", type: "int", title: "EMA length", defval: 255, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "PVI", color: "#2962FF", lineWidth: 1 },
  { id: "plot1", title: "PVI-based EMA", color: "#FF9800", lineWidth: 1 }
];
var metadata = {
  title: "Positive Volume Index",
  shortTitle: "PVI",
  overlay: false
};
function study(inputs) {
  const { signalLength } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ema = taStep.ema(signalLength);
      const s = {
        ema,
        pviData: [],
        emaData: [],
        steps: [ema],
        vars: { index: NaN, close: NaN, volume: NaN },
        lists: [],
        series: []
      };
      s.series = [s.pviData, s.emaData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const prev = !v.index ? 1 : v.index;
      const c = b.close;
      const prevC = i === 0 ? NaN : v.close;
      const vol = b.volume ?? NaN;
      let index = prev;
      if (c && prevC) {
        const prevV = i === 0 || Number.isNaN(v.volume) ? 0 : v.volume;
        if (vol > prevV)
          index = prev + (c - prevC) / prevC * prev;
      }
      v.index = index;
      v.close = c;
      v.volume = vol;
      const pvi = index * 1e3;
      s.pviData[i] = { time: b.time, value: pvi };
      s.emaData[i] = { time: b.time, value: s.ema.step(pvi) };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.pviData.slice(),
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
var PositiveVolumeIndex = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PositiveVolumeIndex,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
