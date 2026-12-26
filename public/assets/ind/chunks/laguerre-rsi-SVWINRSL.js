import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/laguerre-rsi.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  gamma: 0.75,
  smooth: 1
};
var inputConfig = [
  { id: "gamma", type: "float", title: "Gamma", defval: 0.75, min: 0, max: 1, step: 0.01 },
  { id: "smooth", type: "int", title: "Smoothing (1 = off)", defval: 1, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Laguerre RSI", color: "#26A69A", lineWidth: 2 }
];
var metadata = {
  title: "Laguerre RSI",
  shortTitle: "LRSI",
  overlay: false
};
function study(inputs) {
  const { gamma, smooth } = { ...defaultInputs, ...inputs };
  const g = gamma;
  const warmup = 4;
  return {
    init() {
      const ema = smooth > 1 ? taStep.ema(smooth) : null;
      const s = {
        ema,
        finalArr: [],
        plot0: [],
        steps: ema ? [ema] : [],
        vars: { L0: 0, L1: 0, L2: 0, L3: 0 },
        lists: [],
        series: []
      };
      s.series = [s.finalArr, s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const p = bars[i].close;
      const pL0 = v.L0, pL1 = v.L1, pL2 = v.L2;
      const L0 = (1 - g) * p + g * pL0;
      const L1 = -g * L0 + pL0 + g * pL1;
      const L2 = -g * L1 + pL1 + g * pL2;
      const L3 = -g * L2 + pL2 + g * v.L3;
      v.L0 = L0;
      v.L1 = L1;
      v.L2 = L2;
      v.L3 = L3;
      const cu = (L0 > L1 ? L0 - L1 : 0) + (L1 > L2 ? L1 - L2 : 0) + (L2 > L3 ? L2 - L3 : 0);
      const cd = (L0 < L1 ? L1 - L0 : 0) + (L1 < L2 ? L2 - L1 : 0) + (L2 < L3 ? L3 - L2 : 0);
      const raw = cu + cd === 0 ? 0 : cu / (cu + cd);
      const value = s.ema ? s.ema.step(raw) : raw;
      s.finalArr[i] = value;
      const time = bars[i].time;
      if (i < warmup) {
        s.plot0[i] = { time, value: NaN };
        return;
      }
      const prev = i > 0 ? s.finalArr[i - 1] : value;
      const color = value > prev ? "#26A69A" : value < prev ? "#EF5350" : "#26A69A";
      s.plot0[i] = { time, value, color };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice() },
        hlines: [
          { value: 0.8, options: { color: "#800000", linestyle: "solid", title: "Overbought" } },
          { value: 0.2, options: { color: "#800000", linestyle: "solid", title: "Oversold" } }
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
var LaguerreRSI = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  LaguerreRSI,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
