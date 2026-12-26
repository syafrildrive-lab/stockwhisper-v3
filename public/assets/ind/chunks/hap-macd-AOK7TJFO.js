import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/hap-macd.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  fastLength: 12,
  slowLength: 26,
  signalLength: 9,
  oscType: "EMA",
  sigType: "EMA"
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "fastLength", type: "int", title: "Fast Length", defval: 12, min: 1 },
  { id: "slowLength", type: "int", title: "Slow Length", defval: 26, min: 1 },
  { id: "signalLength", type: "int", title: "Signal Length", defval: 9, min: 1 },
  { id: "oscType", type: "string", title: "Oscillator MA Type", defval: "EMA", options: ["EMA", "SMA"] },
  { id: "sigType", type: "string", title: "Signal MA Type", defval: "EMA", options: ["EMA", "SMA"] }
];
var plotConfig = [
  { id: "plot0", title: "Histogram", color: "#26a69a", lineWidth: 1, style: "columns", display: "none" },
  { id: "plot1", title: "MACD", color: "#363A45", lineWidth: 1 },
  { id: "plot2", title: "Signal", color: "#ff6d00", lineWidth: 1 }
];
var metadata = {
  title: "HaP MACD",
  shortTitle: "HaP MACD",
  overlay: false
};
function maStep(length, type) {
  return type === "SMA" ? new WindowSma(length) : taStep.ema(length);
}
function demaStep(length) {
  const e1 = taStep.ema(length);
  const e2 = taStep.ema(length);
  return {
    step: (v) => {
      const a1 = e1.step(v) ?? NaN;
      const a2 = e2.step(a1) ?? NaN;
      return 2 * a1 - a2;
    },
    commit: () => {
      e1.commit();
      e2.commit();
    }
  };
}
function study(inputs) {
  const { src, fastLength, slowLength, signalLength, oscType, sigType } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const fast = maStep(fastLength, oscType);
      const slow = maStep(slowLength, oscType);
      const sig = maStep(signalLength, sigType);
      const demaFast = demaStep(fastLength);
      const demaSlow = demaStep(slowLength);
      const demaSig = demaStep(signalLength);
      const s = {
        fast,
        slow,
        sig,
        demaFast,
        demaSlow,
        demaSig,
        macd: [],
        signal: [],
        hist: [],
        demaSignal: [],
        buy: [],
        histPlot: [],
        macdPlot: [],
        signalPlot: [],
        markers: [],
        steps: [fast, slow, sig, demaFast, demaSlow, demaSig],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.macd, s.signal, s.hist, s.demaSignal, s.buy, s.histPlot, s.macdPlot, s.signalPlot];
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      const x = value(bars[i]);
      const macd = (s.fast.step(x) ?? NaN) - (s.slow.step(x) ?? NaN);
      const signal = s.sig.step(macd) ?? NaN;
      const hist = macd - signal;
      s.macd[i] = macd;
      s.signal[i] = signal;
      s.hist[i] = hist;
      const demaMacd = s.demaFast.step(x) - s.demaSlow.step(x);
      const demaSignal = s.demaSig.step(demaMacd);
      s.demaSignal[i] = demaSignal;
      const buy = demaMacd > demaSignal && i > 0 && demaSignal > s.demaSignal[i - 1];
      s.buy[i] = buy;
      const prevBuy = i > 0 && s.buy[i - 1];
      const rising = i > 0 && hist > s.hist[i - 1];
      s.histPlot[i] = { time: t, value: hist, color: hist >= 0 ? rising ? "#26a69a" : "#b2dfdb" : rising ? "#ffcdd2" : "#ff5252" };
      s.macdPlot[i] = { time: t, value: macd };
      s.signalPlot[i] = { time: t, value: signal };
      const markers = s.markers;
      if (buy && !isNaN(macd)) {
        const dot = !prevBuy ? color.blue : i > 0 && macd > s.macd[i - 1] ? color.green : color.orange;
        markers.push({ time: t, position: "atPriceMiddle", price: macd, shape: "circle", color: dot, size: "tiny", id: "shape0" });
      }
      if (prevBuy && !buy && !isNaN(macd)) {
        markers.push({ time: t, position: "atPriceMiddle", price: macd, shape: "circle", color: color.red, size: "tiny", id: "shape1" });
      }
      if (i > 0) {
        const m0 = macd, s0 = signal, m1 = s.macd[i - 1], s1 = s.signal[i - 1];
        if (m0 > s0 && m1 <= s1) {
          markers.push({ time: t, position: "atPriceMiddle", price: m0, shape: "triangleUp", color: color.lime, size: "small", id: "shape2" });
        }
        if (m0 < s0 && m1 >= s1) {
          markers.push({ time: t, position: "atPriceMiddle", price: m0, shape: "triangleDown", color: color.red, size: "small", id: "shape3" });
        }
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.histPlot.slice(), plot1: s.macdPlot.slice(), plot2: s.signalPlot.slice() },
        hlines: [{ value: 0, options: { title: "Zero Line", color: String(color.new(color.gray, 50)), linestyle: "dashed" } }],
        markers: s.markers.slice()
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
var HaPMACD = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  HaPMACD,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
