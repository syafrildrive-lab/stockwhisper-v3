import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/stoch-pop-1.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  kLen: 14,
  kSmooth: 5,
  ul: 60,
  ll: 30
};
var inputConfig = [
  { id: "kLen", type: "int", title: "Stochastic Length", defval: 14, min: 1 },
  { id: "kSmooth", type: "int", title: "Smooth K", defval: 5, min: 1 },
  { id: "ul", type: "int", title: "Buy Entry/Exit Line", defval: 60, min: 50 },
  { id: "ll", type: "int", title: "Sell Entry/Exit Line", defval: 30, max: 50 }
];
var plotConfig = [
  { id: "plot0", title: "Stochastic", color: "#2962FF", lineWidth: 4 },
  { id: "upperLine", title: "Upper Line", color: "#00E676", lineWidth: 4 },
  { id: "line100", title: "100 Line", color: "#FFFFFF", lineWidth: 1 },
  { id: "lowerLine", title: "Lower Line", color: "#FF0000", lineWidth: 4 },
  { id: "line0", title: "0 Line", color: "#FFFFFF", lineWidth: 1 }
];
var metadata = {
  title: "CM Stochastic POP Method 1",
  shortTitle: "StochPOP1",
  overlay: false
};
function study(inputs) {
  const { kLen, kSmooth, ul, ll } = { ...defaultInputs, ...inputs };
  const warmup = kLen + kSmooth;
  return {
    init() {
      const s = {
        stoch: taStep.stoch(kLen),
        sma: new WindowSma(kSmooth),
        plots: [[], [], [], [], []],
        barColors: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.stoch, s.sma];
      s.lists = [s.barColors];
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const rawK = s.stoch.step(b.close, b.high, b.low);
      const v = s.sma.step(rawK);
      const p = s.plots;
      if (i < warmup)
        p[0][i] = { time, value: NaN };
      else
        p[0][i] = { time, value: v, color: v >= ul ? "#00E676" : v <= ll ? "#FF0000" : "#2962FF" };
      p[1][i] = { time, value: ul };
      p[2][i] = { time, value: 100 };
      p[3][i] = { time, value: ll };
      p[4][i] = { time, value: 0 };
      if (i >= warmup) {
        if (v >= ul)
          s.barColors.push({ time, color: "#00E676" });
        else if (v <= ll)
          s.barColors.push({ time, color: "#FF0000" });
        else
          s.barColors.push({ time, color: "#2962FF" });
      }
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": p[0].slice(), "upperLine": p[1].slice(), "line100": p[2].slice(), "lowerLine": p[3].slice(), "line0": p[4].slice() },
        fills: [
          { plot1: "upperLine", plot2: "line100", options: { color: "rgba(0,230,118,0.1)" } },
          { plot1: "upperLine", plot2: "lowerLine", options: { color: "rgba(41,98,255,0.1)" } },
          { plot1: "lowerLine", plot2: "line0", options: { color: "rgba(255,0,0,0.1)" } }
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
var StochPOP1 = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  StochPOP1,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
