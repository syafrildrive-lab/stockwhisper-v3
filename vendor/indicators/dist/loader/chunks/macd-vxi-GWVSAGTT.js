import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/macd-vxi.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  fastLength: 13,
  slowLength: 21,
  signalLength: 8,
  src: "close"
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "Fast Length", defval: 13, min: 1 },
  { id: "slowLength", type: "int", title: "Slow Length", defval: 21, min: 1 },
  { id: "signalLength", type: "int", title: "Signal Length", defval: 8, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "Histogram", color: "#000000", lineWidth: 1, style: "histogram" },
  { id: "plot1", title: "MACD", color: "#FF0000", lineWidth: 1 },
  { id: "plot2", title: "Signal", color: "#0000FF", lineWidth: 2 },
  { id: "plot3", title: "Cross", color: "#000000", lineWidth: 4, style: "circles" }
];
var metadata = {
  title: "MACD VXI",
  shortTitle: "MACDVXI",
  overlay: false
};
function study(inputs) {
  const { fastLength, slowLength, signalLength, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const warmup = slowLength;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const fastEMA = taStep.ema(fastLength);
      const slowEMA = taStep.ema(slowLength);
      const signalSma = new WindowSma(signalLength);
      const s = {
        fastEMA,
        slowEMA,
        signalSma,
        macd: [],
        sig: [],
        histPlot: [],
        macdPlot: [],
        signalPlot: [],
        crossPlot: [],
        bgColors: [],
        steps: [fastEMA, slowEMA, signalSma],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.bgColors];
      s.series = [s.macd, s.sig, s.histPlot, s.macdPlot, s.signalPlot, s.crossPlot];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const v = value(bars[i]);
      const macd = s.fastEMA.step(v) - s.slowEMA.step(v);
      const sig = s.signalSma.step(macd);
      const hist = macd - sig;
      s.macd[i] = macd;
      s.sig[i] = sig;
      s.histPlot[i] = { time, value: i < warmup ? NaN : hist };
      s.macdPlot[i] = { time, value: i < warmup ? NaN : macd };
      s.signalPlot[i] = { time, value: i < warmup ? NaN : sig };
      if (i < warmup + 1) {
        s.crossPlot[i] = { time, value: NaN };
      } else {
        const sPrev = s.sig[i - 1];
        const mPrev = s.macd[i - 1];
        const crossUp = sPrev <= mPrev && sig > macd;
        const crossDn = sPrev >= mPrev && sig < macd;
        s.crossPlot[i] = { time, value: crossUp || crossDn ? sig : NaN };
      }
      if (i >= warmup && !isNaN(macd) && !isNaN(sig)) {
        const color = sig >= macd ? "rgba(0,0,0,0.1)" : "rgba(18,142,137,0.1)";
        s.bgColors.push({ time, color });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.histPlot.slice(), "plot1": s.macdPlot.slice(), "plot2": s.signalPlot.slice(), "plot3": s.crossPlot.slice() },
        hlines: [{ value: 0, options: { color: "#787B86", linestyle: "dashed", title: "Zero" } }],
        bgColors: s.bgColors.slice()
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
var MACDVXI = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MACDVXI,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
