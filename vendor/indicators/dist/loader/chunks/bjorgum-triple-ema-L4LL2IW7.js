import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/bjorgum-triple-ema.ts
import { taStep } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Alert Signal", message: "Price is crossing EMAs" }
];
var defaultInputs = {
  fastLen: 5,
  medLen: 9,
  slowLen: 21
};
var inputConfig = [
  { id: "fastLen", type: "int", title: "EMA-Fast", defval: 5, min: 1 },
  { id: "medLen", type: "int", title: "EMA-Medium", defval: 9, min: 1 },
  { id: "slowLen", type: "int", title: "EMA-Slow", defval: 21, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "EMA-5", color: "#64b5f6", lineWidth: 2 },
  { id: "plot1", title: "EMA fast", color: "#000000", lineWidth: 0 },
  { id: "plot2", title: "EMA-9", color: "#64b5f6", lineWidth: 2 },
  { id: "plot3", title: "EMA-21", color: "#64b5f6", lineWidth: 2 }
];
var metadata = {
  title: "Bjorgum Triple EMA Strategy",
  shortTitle: "BJ HEMA",
  overlay: true
};
function study(inputs) {
  const { fastLen, medLen, slowLen } = { ...defaultInputs, ...inputs };
  const warmup = slowLen;
  return {
    init() {
      const fast = taStep.ema(fastLen);
      const med = taStep.ema(medLen);
      const slow = taStep.ema(slowLen);
      const hiddenFast = taStep.ema(1);
      const s = {
        fast,
        med,
        slow,
        hiddenFast,
        haOpen: [],
        haClose: [],
        fastArr: [],
        medArr: [],
        slowArr: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        fillCol1: [],
        fillCol2: [],
        fillCol3: [],
        barColors: [],
        signal: [],
        times: [],
        steps: [fast, med, slow, hiddenFast],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.barColors, s.times];
      s.series = [
        s.haOpen,
        s.haClose,
        s.fastArr,
        s.medArr,
        s.slowArr,
        s.plot0,
        s.plot1,
        s.plot2,
        s.plot3,
        s.fillCol1,
        s.fillCol2,
        s.fillCol3,
        s.signal
      ];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const haClose = (b.open + b.high + b.low + b.close) / 4;
      const haOpen = i === 0 ? (b.open + b.close) / 2 : (s.haOpen[i - 1] + s.haClose[i - 1]) / 2;
      s.haClose[i] = haClose;
      s.haOpen[i] = haOpen;
      const f = s.fast.step(haOpen);
      const m = s.med.step(haOpen);
      const sl = s.slow.step(haOpen);
      const hf = s.hiddenFast.step((b.high + b.low) / 2);
      s.fastArr[i] = f;
      s.medArr[i] = m;
      s.slowArr[i] = sl;
      const c = b.close;
      const pc = i > 0 ? bars[i - 1].close : NaN;
      const fPrev = i > 0 ? s.fastArr[i - 1] : NaN;
      const mPrev = i > 0 ? s.medArr[i - 1] : NaN;
      const sPrev = i > 0 ? s.slowArr[i - 1] : NaN;
      const crossFast = c > f && pc <= fPrev || c < f && pc >= fPrev;
      const crossMed = c > m && pc <= mPrev || c < m && pc >= mPrev;
      const signal = crossFast && crossMed;
      s.signal[i] = signal;
      if (signal)
        s.times.push(t);
      if (i < warmup) {
        s.plot0[i] = { time: t, value: NaN };
        s.plot1[i] = { time: t, value: NaN };
        s.plot2[i] = { time: t, value: NaN };
        s.plot3[i] = { time: t, value: NaN };
        s.fillCol1[i] = "transparent";
        s.fillCol2[i] = "transparent";
        s.fillCol3[i] = "transparent";
        return;
      }
      const fColor = f > fPrev ? "rgba(100, 181, 246, 0.45)" : f < fPrev ? "rgba(211, 47, 47, 0.45)" : void 0;
      s.plot0[i] = { time: t, value: f, color: fColor };
      s.plot1[i] = { time: t, value: hf };
      const mColor = m > mPrev ? "rgba(100, 181, 246, 0.55)" : m < mPrev ? "rgba(211, 47, 47, 0.55)" : void 0;
      s.plot2[i] = { time: t, value: m, color: mColor };
      const sColor = sl > sPrev ? "rgba(100, 181, 246, 0.65)" : sl < sPrev ? "rgba(211, 47, 47, 0.65)" : void 0;
      s.plot3[i] = { time: t, value: sl, color: sColor };
      s.fillCol1[i] = f > hf ? "rgba(239, 83, 80, 0.15)" : f < hf ? "rgba(100, 181, 246, 0.15)" : "transparent";
      s.fillCol2[i] = m > f ? "rgba(239, 83, 80, 0.20)" : m < f ? "rgba(100, 181, 246, 0.20)" : "transparent";
      s.fillCol3[i] = sl > m ? "rgba(239, 83, 80, 0.25)" : sl < m ? "rgba(100, 181, 246, 0.25)" : "transparent";
      if (isNaN(f) || isNaN(m))
        return;
      const color = c > f && c > m ? "#64B5F6" : c < f && c < m ? "#E91E63" : "#B2B5BE";
      s.barColors.push({ time: t, color });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plot2": s.plot2.slice(), "plot3": s.plot3.slice() },
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { color: "rgba(100, 181, 246, 0.15)" }, colors: s.fillCol1.slice() },
          { plot1: "plot0", plot2: "plot2", options: { color: "rgba(100, 181, 246, 0.20)" }, colors: s.fillCol2.slice() },
          { plot1: "plot2", plot2: "plot3", options: { color: "rgba(100, 181, 246, 0.25)" }, colors: s.fillCol3.slice() }
        ],
        barColors: s.barColors.slice(),
        alerts: liveAlertStates(alertConditions, [s.times], [n > 0 && s.signal[n - 1]])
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
var BjorgumTripleEma = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  BjorgumTripleEma,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
