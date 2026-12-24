import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/gmma-oscillator.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  gmmaType: "Guppy",
  smoothLen: 1,
  signalLen: 13,
  src: "close",
  showZones: true
};
var inputConfig = [
  { id: "gmmaType", type: "string", title: "GMMA Type", defval: "Guppy", options: ["Guppy", "SuperGuppy"] },
  { id: "smoothLen", type: "int", title: "Smooth Length", defval: 1, min: 1 },
  { id: "signalLen", type: "int", title: "Signal Length", defval: 13, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "showZones", type: "bool", title: "Show Zones", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "GMMA Oscillator", color: "#26A69A", lineWidth: 2 },
  { id: "plot1", title: "Signal", color: "#FF6D00", lineWidth: 1 },
  { id: "plot2", title: "Histogram", color: "#26A69A", lineWidth: 4, style: "histogram" }
];
var metadata = {
  title: "GMMA Oscillator",
  shortTitle: "GMMAOSC",
  overlay: false
};
function study(inputs) {
  const { gmmaType, smoothLen, signalLen, src, showZones } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  let fastPeriods;
  let slowPeriods;
  if (gmmaType === "SuperGuppy") {
    fastPeriods = [];
    for (let p = 3; p <= 23; p += 2)
      fastPeriods.push(p);
    slowPeriods = [];
    for (let p = 25; p <= 70; p += 3)
      slowPeriods.push(p);
  } else {
    fastPeriods = [3, 5, 8, 10, 12, 15];
    slowPeriods = [30, 35, 40, 45, 50, 60];
  }
  const maxPeriod = Math.max(...slowPeriods);
  const warmup = maxPeriod;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const fastEmas = fastPeriods.map((p) => taStep.ema(p));
      const slowEmas = slowPeriods.map((p) => taStep.ema(p));
      const smooth = smoothLen > 1 ? new WindowSma(smoothLen) : null;
      const signal = taStep.ema(signalLen);
      const s = {
        fastEmas,
        slowEmas,
        smooth,
        signal,
        oscPlot: [],
        sigPlot: [],
        histPlot: [],
        bgColors: [],
        steps: [...fastEmas, ...slowEmas, ...smooth ? [smooth] : [], signal],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.bgColors];
      s.series = [s.oscPlot, s.sigPlot, s.histPlot];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const x = value(b);
      let fastSum = 0;
      let slowSum = 0;
      let valid = true;
      for (let j = 0; j < s.fastEmas.length; j++) {
        const v = s.fastEmas[j].step(x);
        if (!valid)
          continue;
        if (v == null || isNaN(v)) {
          valid = false;
          continue;
        }
        fastSum += v;
      }
      for (let j = 0; j < s.slowEmas.length; j++) {
        const v = s.slowEmas[j].step(x);
        if (!valid)
          continue;
        if (v == null || isNaN(v)) {
          valid = false;
          continue;
        }
        slowSum += v;
      }
      let rawOsc;
      if (!valid) {
        rawOsc = NaN;
      } else {
        const fastAvg = fastSum / s.fastEmas.length;
        const slowAvg = slowSum / s.slowEmas.length;
        rawOsc = slowAvg !== 0 ? (fastAvg - slowAvg) / slowAvg * 100 : 0;
      }
      const osc = s.smooth ? s.smooth.step(rawOsc) ?? NaN : rawOsc;
      const signal = s.signal.step(osc);
      if (i < warmup || isNaN(osc)) {
        s.oscPlot[i] = { time, value: NaN };
      } else {
        const sig2 = signal ?? NaN;
        const color = !isNaN(sig2) && osc > sig2 ? "#26A69A" : "#EF5350";
        s.oscPlot[i] = { time, value: osc, color };
      }
      if (i < warmup || signal == null || isNaN(signal)) {
        s.sigPlot[i] = { time, value: NaN };
      } else {
        const color = !isNaN(osc) && osc > signal ? "#26A69A" : "#EF5350";
        s.sigPlot[i] = { time, value: signal, color };
      }
      const sig = signal ?? NaN;
      if (i < warmup || isNaN(osc) || isNaN(sig)) {
        s.histPlot[i] = { time, value: NaN };
      } else {
        const diff = osc - sig;
        const color = diff >= 0 ? "#26A69A" : "#EF5350";
        s.histPlot[i] = { time, value: diff, color };
      }
      if (showZones && i >= warmup && !isNaN(osc)) {
        s.bgColors.push({
          time,
          color: osc >= 0 ? "rgba(38,166,154,0.10)" : "rgba(239,83,80,0.10)"
        });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.oscPlot.slice(), "plot1": s.sigPlot.slice(), "plot2": s.histPlot.slice() },
        hlines: [{ value: 0, options: { color: "#787B86", linestyle: "dashed", linewidth: 1, title: "Zero" } }],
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
var GMMAOscillator = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  GMMAOscillator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
