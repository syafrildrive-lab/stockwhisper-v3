import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/vervoort-ha-oscillator.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  temaLength: 55
};
var inputConfig = [
  { id: "temaLength", type: "int", title: "TEMA Length", defval: 55, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Oscillator", color: "#26A69A", lineWidth: 4, style: "histogram" }
];
var metadata = {
  title: "Vervoort HA LT Candlestick Oscillator",
  shortTitle: "VHO",
  overlay: false
};
function study(inputs) {
  const { temaLength } = { ...defaultInputs, ...inputs };
  const warmup = temaLength * 3;
  const tema = (e, price) => {
    const v1 = e[0].step(price);
    const e1 = isNaN(v1) ? price : v1;
    const v2 = e[1].step(e1);
    const e2 = isNaN(v2) ? price : v2;
    const v3 = e[2].step(e2);
    const e3 = isNaN(v3) ? price : v3;
    return 3 * e1 - 3 * e2 + e3;
  };
  return {
    init() {
      const s = {
        emas: Array.from({ length: 4 }, () => [taStep.ema(temaLength), taStep.ema(temaLength), taStep.ema(temaLength)]),
        haOpen: [],
        haClose: [],
        plot0: [],
        barColors: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = s.emas.flat();
      s.lists = [s.barColors];
      s.series = [s.haOpen, s.haClose, s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const temaO = tema(s.emas[0], b.open);
      const temaH = tema(s.emas[1], b.high);
      const temaL = tema(s.emas[2], b.low);
      const temaC = tema(s.emas[3], b.close);
      const haClose = (temaO + temaH + temaL + temaC) / 4;
      const haOpen = i === 0 ? (temaO + temaC) / 2 : (s.haOpen[i - 1] + s.haClose[i - 1]) / 2;
      s.haClose[i] = haClose;
      s.haOpen[i] = haOpen;
      if (i < warmup) {
        s.plot0[i] = { time: b.time, value: NaN };
        return;
      }
      const osc = haClose !== 0 ? (haClose - haOpen) / haClose * 100 : 0;
      s.plot0[i] = { time: b.time, value: osc, color: osc >= 0 ? "#26A69A" : "#EF5350" };
      const color = osc > 0 ? "#008000" : osc < 0 ? "#FF0000" : "#0000FF";
      s.barColors.push({ time: b.time, color });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice() },
        hlines: [
          { value: 0, options: { color: "#787B86", linestyle: "dashed", title: "Zero" } }
        ],
        barColors: s.barColors.slice()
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
var VervoortHAOscillator = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  VervoortHAOscillator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
