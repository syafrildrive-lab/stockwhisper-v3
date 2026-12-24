import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/td-macd.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  fastLength: 5,
  slowLength: 20,
  signalLength: 30
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "Fast Length", defval: 5, min: 1 },
  { id: "slowLength", type: "int", title: "Slow Length", defval: 20, min: 1 },
  { id: "signalLength", type: "int", title: "Signal Length", defval: 30, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "MACD Histogram", color: "#00E676", lineWidth: 4, style: "histogram" },
  { id: "plot1", title: "MACD", color: "#000000", lineWidth: 2 },
  { id: "plot2", title: "Signal", color: "#4CAF50", lineWidth: 2 }
];
var metadata = {
  title: "TDMacd",
  shortTitle: "MACD",
  overlay: false
};
function study(inputs) {
  const { fastLength, slowLength, signalLength } = { ...defaultInputs, ...inputs };
  const warmup = Math.max(fastLength, slowLength);
  const sigWarmup = warmup + signalLength - 1;
  return {
    init() {
      const fast = taStep.ema(fastLength);
      const slow = taStep.ema(slowLength);
      const sig = new WindowSma(signalLength);
      const s = {
        fast,
        slow,
        sig,
        macdArr: [],
        sigArr: [],
        histPlot: [],
        macdLinePlot: [],
        signalPlot: [],
        steps: [fast, slow, sig],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.macdArr, s.sigArr, s.histPlot, s.macdLinePlot, s.signalPlot];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const close = b.close;
      const v = s.fast.step(close) - s.slow.step(close);
      const sv = s.sig.step(v);
      s.macdArr[i] = v;
      s.sigArr[i] = sv;
      if (i < warmup || v == null) {
        s.histPlot[i] = { time, value: NaN };
      } else {
        const prev = i > 0 && i - 1 >= warmup && s.macdArr[i - 1] != null ? s.macdArr[i - 1] : v;
        const change = v - prev;
        s.histPlot[i] = { time, value: v, color: change <= 0 ? "#FF1744" : "#00E676" };
      }
      s.macdLinePlot[i] = { time, value: i < warmup || v == null ? NaN : v };
      if (i < sigWarmup || sv == null) {
        s.signalPlot[i] = { time, value: NaN };
      } else {
        const prev = i > 0 && i - 1 >= sigWarmup && s.sigArr[i - 1] != null ? s.sigArr[i - 1] : sv;
        const change = sv - prev;
        s.signalPlot[i] = { time, value: sv, color: change <= 0 ? "#FF1744" : "#4CAF50" };
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.histPlot.slice(), "plot1": s.macdLinePlot.slice(), "plot2": s.signalPlot.slice() }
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
var TDMacd = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TDMacd,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
