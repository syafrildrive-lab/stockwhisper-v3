import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/obv-oscillator.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 20
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 20, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "OBV Oscillator", color: "#26A69A", lineWidth: 2 },
  { id: "plot1", title: "OBV Osc Area", color: "#C0C0C0", lineWidth: 1, style: "area" }
];
var metadata = {
  title: "OBV Oscillator",
  shortTitle: "OBVOsc",
  overlay: false
};
function study(inputs) {
  const { length } = { ...defaultInputs, ...inputs };
  const warmup = length;
  return {
    init() {
      const ema = taStep.ema(length);
      const s = { ema, obvArr: [], plot0: [], plot1: [], steps: [ema], vars: {}, lists: [], series: [] };
      s.series = [s.obvArr, s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      let obv;
      if (i === 0) {
        obv = b.volume ?? 0;
      } else {
        const vol = b.volume ?? 0;
        const prev = s.obvArr[i - 1];
        if (b.close > bars[i - 1].close)
          obv = prev + vol;
        else if (b.close < bars[i - 1].close)
          obv = prev - vol;
        else
          obv = prev;
      }
      s.obvArr[i] = obv;
      const ema = s.ema.step(obv);
      let p;
      if (i < warmup || ema == null) {
        p = { time: b.time, value: NaN };
      } else {
        const osc = obv - ema;
        const color = osc >= 0 ? "#26A69A" : "#EF5350";
        p = { time: b.time, value: osc, color };
      }
      s.plot0[i] = p;
      s.plot1[i] = { time: p.time, value: p.value };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice() },
        hlines: [
          { value: 0, options: { color: "#787B86", linestyle: "dashed", title: "Zero" } }
        ]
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
var OBVOscillator = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  OBVOscillator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
