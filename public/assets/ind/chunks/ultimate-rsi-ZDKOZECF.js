import {
  WindowExtreme,
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ultimate-rsi.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 14,
  smoType1: "RMA",
  src: "close",
  smooth: 14,
  smoType2: "EMA",
  obValue: 80,
  osValue: 20
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 14, min: 2 },
  { id: "smoType1", type: "string", title: "Method", defval: "RMA", options: ["EMA", "SMA", "RMA", "TMA"] },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "smooth", type: "int", title: "Signal Length", defval: 14, min: 1 },
  { id: "smoType2", type: "string", title: "Signal Method", defval: "EMA", options: ["EMA", "SMA", "RMA", "TMA"] },
  { id: "obValue", type: "float", title: "Overbought", defval: 80, min: 50, max: 100 },
  { id: "osValue", type: "float", title: "Oversold", defval: 20, min: 0, max: 50 }
];
var plotConfig = [
  { id: "plot0", title: "Ultimate RSI", color: "#787B86", lineWidth: 2 },
  { id: "plot1", title: "Signal Line", color: "#ff5d00", lineWidth: 1 },
  { id: "plot_up", title: "OB Level", color: "transparent", lineWidth: 0 },
  { id: "plot_avg", title: "Midline", color: "transparent", lineWidth: 0 },
  { id: "plot_dn", title: "OS Level", color: "transparent", lineWidth: 0 }
];
var metadata = {
  title: "Ultimate RSI [LuxAlgo]",
  shortTitle: "URSI",
  overlay: false
};
function maStep(length, maType) {
  switch (maType) {
    case "EMA":
      return [taStep.ema(length)];
    case "SMA":
      return [new WindowSma(length)];
    case "RMA":
      return [taStep.rma(length)];
    case "TMA":
      return [new WindowSma(length), new WindowSma(length)];
    default:
      return [taStep.rma(length)];
  }
}
var stepAll = (ms, v) => ms.length === 1 ? ms[0].step(v) : ms[1].step(ms[0].step(v));
function study(inputs) {
  const { length, smoType1, src, smooth, smoType2, obValue, osValue } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const warmup = length + (smoType1 === "TMA" ? length : 0);
  const signalWarmup = warmup + smooth + (smoType2 === "TMA" ? smooth : 0);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const upper = new WindowExtreme(false, length);
      const lower = new WindowExtreme(true, length);
      const num = maStep(length, smoType1);
      const den = maStep(length, smoType1);
      const sig = maStep(smooth, smoType2);
      const s = {
        upper,
        lower,
        num,
        den,
        sig,
        src: [],
        upperArr: [],
        lowerArr: [],
        arsi: [],
        plot0: [],
        plot1: [],
        plotUp: [],
        plotAvg: [],
        plotDn: [],
        fillOB: [],
        fillOS: [],
        bgColors: [],
        steps: [upper, lower, ...num, ...den, ...sig],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.bgColors];
      s.series = [s.src, s.upperArr, s.lowerArr, s.arsi, s.plot0, s.plot1, s.plotUp, s.plotAvg, s.plotDn, s.fillOB, s.fillOS];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const x = value(bars[i]);
      s.src[i] = x;
      const upper = s.upper.step(x);
      const lower = s.lower.step(x);
      s.upperArr[i] = upper;
      s.lowerArr[i] = lower;
      const r = upper - lower;
      const d = i > 0 ? x - s.src[i - 1] : 0;
      const prevUpper = i > 0 ? s.upperArr[i - 1] : NaN;
      const prevLower = i > 0 ? s.lowerArr[i - 1] : NaN;
      let diff;
      if (isNaN(upper) || isNaN(lower) || isNaN(prevUpper) || isNaN(prevLower)) {
        diff = d;
      } else if (upper > prevUpper) {
        diff = r;
      } else if (lower < prevLower) {
        diff = -r;
      } else {
        diff = d;
      }
      const num = stepAll(s.num, diff);
      const den = stepAll(s.den, Math.abs(diff));
      const arsi = isNaN(num) || isNaN(den) || den === 0 ? NaN : num / den * 50 + 50;
      s.arsi[i] = arsi;
      const signal = stepAll(s.sig, arsi);
      if (i < warmup || isNaN(arsi))
        s.plot0[i] = { time, value: NaN };
      else
        s.plot0[i] = { time, value: arsi, color: arsi > obValue ? "#089981" : arsi < osValue ? "#f23645" : "#787B86" };
      s.plot1[i] = { time, value: i < signalWarmup || isNaN(signal) ? NaN : signal };
      s.plotUp[i] = { time, value: i < warmup ? NaN : obValue };
      s.plotAvg[i] = { time, value: i < warmup ? NaN : 50 };
      s.plotDn[i] = { time, value: i < warmup ? NaN : osValue };
      const out = i < warmup || isNaN(arsi);
      s.fillOB[i] = out ? "transparent" : arsi > obValue ? "rgba(8,153,129,0.20)" : "transparent";
      s.fillOS[i] = out ? "transparent" : arsi < osValue ? "rgba(242,54,69,0.20)" : "transparent";
      if (i >= warmup + 1) {
        const v = arsi;
        const pv = s.arsi[i - 1];
        if (!isNaN(v) && !isNaN(pv)) {
          if (v > obValue && pv <= obValue)
            s.bgColors.push({ time, color: "rgba(8,153,129,0.12)" });
          if (v < osValue && pv >= osValue)
            s.bgColors.push({ time, color: "rgba(242,54,69,0.12)" });
          if (v <= obValue && pv > obValue)
            s.bgColors.push({ time, color: "rgba(8,153,129,0.06)" });
          if (v >= osValue && pv < osValue)
            s.bgColors.push({ time, color: "rgba(242,54,69,0.06)" });
        }
      }
    },
    result(s, bars) {
      const len = bars.length;
      const constant = (v) => new Array(len).fill(v);
      const obAreaCss = "rgba(8,153,129,0.20)";
      const osAreaCss = "rgba(242,54,69,0.20)";
      const bgTransparent = "#00000000";
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plot_up": s.plotUp.slice(), "plot_avg": s.plotAvg.slice(), "plot_dn": s.plotDn.slice() },
        hlines: [
          { value: obValue, options: { color: "#787B86", linestyle: "dashed", title: "Overbought" } },
          { value: 50, options: { color: "#787B86", linestyle: "dashed", title: "Midline" } },
          { value: osValue, options: { color: "#787B86", linestyle: "dashed", title: "Oversold" } }
        ],
        fills: [
          { plot1: "plot0", plot2: "plot_up", colors: s.fillOB.slice() },
          { plot1: "plot_dn", plot2: "plot0", colors: s.fillOS.slice() },
          {
            plot1: "plot0",
            plot2: "plot_avg",
            gradient: { topValue: constant(obValue), bottomValue: constant(50), topColor: constant(obAreaCss), bottomColor: constant(bgTransparent) }
          },
          {
            plot1: "plot_avg",
            plot2: "plot0",
            gradient: { topValue: constant(50), bottomValue: constant(osValue), topColor: constant(bgTransparent), bottomColor: constant(osAreaCss) }
          }
        ],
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
var UltimateRSI = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  UltimateRSI,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
