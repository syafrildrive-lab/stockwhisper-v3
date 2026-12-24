import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/macd-leader.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  fastLength: 12,
  slowLength: 26,
  signalLength: 9,
  src: "close"
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "Fast Length", defval: 12, min: 1 },
  { id: "slowLength", type: "int", title: "Slow Length", defval: 26, min: 1 },
  { id: "signalLength", type: "int", title: "Signal Length", defval: 9, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "MACD", color: "#2962FF", lineWidth: 1 },
  { id: "plot1", title: "Signal", color: "#FF6D00", lineWidth: 1 },
  { id: "plot2", title: "Leader", color: "#26A69A", lineWidth: 2 },
  { id: "plot3", title: "Histogram", color: "#26A69A", lineWidth: 4, style: "histogram" }
];
var metadata = {
  title: "MACD Leader",
  shortTitle: "MACDLeader",
  overlay: false
};
function study(inputs) {
  const { fastLength, slowLength, signalLength, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const warmup = slowLength;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const emaFast = taStep.ema(fastLength);
      const emaSlow = taStep.ema(slowLength);
      const emaSrcMinusFast = taStep.ema(fastLength);
      const emaSrcMinusSlow = taStep.ema(slowLength);
      const emaSignal = taStep.ema(signalLength);
      const s = {
        emaFast,
        emaSlow,
        emaSrcMinusFast,
        emaSrcMinusSlow,
        emaSignal,
        macd: [],
        signal: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        steps: [emaFast, emaSlow, emaSrcMinusFast, emaSrcMinusSlow, emaSignal],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.macd, s.signal, s.plot0, s.plot1, s.plot2, s.plot3];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const v = value(bars[i]) ?? 0;
      const ef = s.emaFast.step(v);
      const es = s.emaSlow.step(v);
      const emaSrcMinusFast = s.emaSrcMinusFast.step(v - (ef ?? 0));
      const emaSrcMinusSlow = s.emaSrcMinusSlow.step(v - (es ?? 0));
      const macd = ef - es;
      const i1 = ef + (emaSrcMinusFast ?? 0);
      const i2 = es + (emaSrcMinusSlow ?? 0);
      const leader = i1 - i2;
      const sig = s.emaSignal.step(macd);
      s.macd[i] = macd;
      s.signal[i] = sig;
      s.plot0[i] = { time, value: i < warmup ? NaN : macd };
      s.plot1[i] = { time, value: i < warmup || sig == null ? NaN : sig };
      s.plot2[i] = { time, value: i < warmup ? NaN : leader };
      if (i < warmup || isNaN(sig)) {
        s.plot3[i] = { time, value: NaN };
      } else {
        const hist = macd - sig;
        const prevMacd = i > 0 ? s.macd[i - 1] : NaN;
        const prevSig = i > 0 ? s.signal[i - 1] : NaN;
        const prevHist = isNaN(prevMacd) || isNaN(prevSig) ? NaN : prevMacd - prevSig;
        let color;
        if (hist >= 0) {
          color = !isNaN(prevHist) && hist >= prevHist ? "#26A69A" : "#B2DFDB";
        } else {
          color = !isNaN(prevHist) && hist < prevHist ? "#EF5350" : "#FFCDD2";
        }
        s.plot3[i] = { time, value: hist, color };
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plot2": s.plot2.slice(), "plot3": s.plot3.slice() },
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
var MACDLeader = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MACDLeader,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
