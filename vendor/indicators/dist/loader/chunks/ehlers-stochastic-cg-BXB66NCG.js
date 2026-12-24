import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ehlers-stochastic-cg.ts
var defaultInputs = {
  length: 8
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 8, min: 2 }
];
var plotConfig = [
  { id: "plot0", title: "Trigger", color: "#26A69A", lineWidth: 2 },
  { id: "plot1", title: "CG", color: "#EF5350", lineWidth: 1 }
];
var metadata = {
  title: "Ehlers Stochastic CG Oscillator",
  shortTitle: "ESCG",
  overlay: false
};
function study(inputs) {
  const { length } = { ...defaultInputs, ...inputs };
  const warmup = length * 2;
  return {
    init() {
      const s = {
        cg: [],
        rawK: [],
        plot0: [],
        plot1: [],
        negColors: [],
        posColors: [],
        barColors: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = [s.cg, s.rawK, s.plot0, s.plot1, s.negColors, s.posColors];
      return s;
    },
    bar(s, i, bars) {
      const { cg, rawK } = s;
      let num = 0;
      let den = 0;
      for (let j = 0; j < length; j++) {
        const idx = i - j;
        if (idx < 0)
          break;
        num += (j + 1) * bars[idx].close;
        den += bars[idx].close;
      }
      cg[i] = den !== 0 ? -num / den + (length + 1) / 2 : 0;
      let maxCg = -Infinity;
      let minCg = Infinity;
      for (let j = 0; j < length; j++) {
        const idx = i - j;
        if (idx < 0)
          break;
        if (cg[idx] > maxCg)
          maxCg = cg[idx];
        if (cg[idx] < minCg)
          minCg = cg[idx];
      }
      rawK[i] = maxCg !== minCg ? (cg[i] - minCg) / (maxCg - minCg) : 0;
      const trigger = i > 0 ? 0.96 * (rawK[i - 1] + 0.02) : 0;
      const time = bars[i].time;
      s.plot0[i] = { time, value: i < warmup ? NaN : trigger };
      s.plot1[i] = { time, value: i < warmup ? NaN : rawK[i] };
      if (i >= warmup) {
        const v2 = rawK[i];
        const v2prev = i > 0 ? rawK[i - 1] : v2;
        let color;
        if (v2 > v2prev) {
          color = v2 > 0 ? "#00E676" : "#26A69A";
        } else if (v2 < v2prev) {
          color = v2 > 0 ? "#FF9800" : "#EF5350";
        } else {
          color = v2 > 0.8 ? "#00E676" : v2 < -0.8 ? "#EF5350" : "#787B86";
        }
        s.barColors.push({ time, color });
      }
      const above = i >= warmup && rawK[i] >= trigger;
      const below = i >= warmup && rawK[i] < trigger;
      s.negColors[i] = below ? "rgba(239,83,80,0.15)" : "transparent";
      s.posColors[i] = above ? "rgba(0,230,118,0.15)" : "transparent";
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice() },
        hlines: [
          { value: 0, options: { color: "#787B86", linestyle: "dashed", title: "Zero" } },
          { value: 0.8, options: { color: "#787B86", linestyle: "dotted", title: "OB Level" } },
          { value: -0.8, options: { color: "#787B86", linestyle: "dotted", title: "OS Level" } }
        ],
        fills: [
          { plot1: "plot1", plot2: "plot0", options: { title: "NegativeFill", color: "rgba(239, 83, 80, 0.15)" }, colors: s.negColors.slice() },
          { plot1: "plot0", plot2: "plot1", options: { title: "PositiveFill", color: "rgba(0, 230, 118, 0.15)" }, colors: s.posColors.slice() }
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
var EhlersStochasticCG = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  EhlersStochasticCG,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
