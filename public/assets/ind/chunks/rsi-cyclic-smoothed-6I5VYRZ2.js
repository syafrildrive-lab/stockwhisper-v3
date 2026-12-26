import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-cyclic-smoothed.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  rsiLen: 14,
  smoothLen: 5,
  src: "close"
};
var inputConfig = [
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "smoothLen", type: "int", title: "Smooth Length", defval: 5, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "CRSI", color: "#FF00FF", lineWidth: 2 },
  { id: "plot1", title: "LowBand", color: "#00FFFF", lineWidth: 1 },
  { id: "plot2", title: "HighBand", color: "#00FFFF", lineWidth: 1 }
];
var metadata = {
  title: "RSI Cyclic Smoothed",
  shortTitle: "RSICS",
  overlay: false
};
function study(inputs) {
  const { rsiLen, smoothLen, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const a = Math.exp(-Math.SQRT2 * Math.PI / smoothLen);
  const a2 = a * a;
  const coeff = 2 * a * Math.cos(Math.SQRT2 * Math.PI / smoothLen);
  const b0 = 1 - coeff + a2;
  const b1 = coeff;
  const b2 = -a2;
  const warmup = rsiLen + smoothLen;
  const cyclicMemory = rsiLen * 4;
  const leveling = 0.1;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const rsi = taStep.rsi(rsiLen);
      const s = { rsi, smoothArr: [], plot0: [], plot1: [], plot2: [], steps: [rsi], vars: {}, lists: [], series: [] };
      s.series = [s.smoothArr, s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const smoothArr = s.smoothArr;
      const x = s.rsi.step(value(bars[i]));
      if (x == null || i < rsiLen) {
        smoothArr[i] = NaN;
      } else {
        const y1 = i > 0 && !isNaN(smoothArr[i - 1]) ? smoothArr[i - 1] : x;
        const y2 = i > 1 && !isNaN(smoothArr[i - 2]) ? smoothArr[i - 2] : y1;
        smoothArr[i] = b0 * x + b1 * y1 + b2 * y2;
      }
      const v = smoothArr[i];
      s.plot0[i] = { time, value: i < warmup || isNaN(v) ? NaN : v };
      if (i < warmup || isNaN(smoothArr[i])) {
        s.plot1[i] = { time, value: NaN };
        s.plot2[i] = { time, value: NaN };
        return;
      }
      let lmax = -999999;
      let lmin = 999999;
      const lookStart = Math.max(0, i - cyclicMemory + 1);
      for (let j = lookStart; j <= i; j++) {
        if (!isNaN(smoothArr[j])) {
          if (smoothArr[j] > lmax)
            lmax = smoothArr[j];
          if (smoothArr[j] < lmin)
            lmin = smoothArr[j];
        }
      }
      const mstep = (lmax - lmin) / 100;
      let db = lmin;
      for (let st = 0; st <= 100; st++) {
        const testvalue = lmin + mstep * st;
        let below = 0;
        for (let m = lookStart; m <= i; m++) {
          if (!isNaN(smoothArr[m]) && smoothArr[m] < testvalue)
            below++;
        }
        if (below / (i - lookStart + 1) >= leveling) {
          db = testvalue;
          break;
        }
      }
      let ub = lmax;
      for (let st = 0; st <= 100; st++) {
        const testvalue = lmax - mstep * st;
        let above = 0;
        for (let m = lookStart; m <= i; m++) {
          if (!isNaN(smoothArr[m]) && smoothArr[m] >= testvalue)
            above++;
        }
        if (above / (i - lookStart + 1) >= leveling) {
          ub = testvalue;
          break;
        }
      }
      s.plot1[i] = { time, value: isNaN(db) ? NaN : db };
      s.plot2[i] = { time, value: isNaN(ub) ? NaN : ub };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plot2": s.plot2.slice() },
        hlines: [
          { value: 70, options: { color: "#C0C0C0", linestyle: "dashed", title: "Overbought" } },
          { value: 30, options: { color: "#C0C0C0", linestyle: "dashed", title: "Oversold" } }
        ],
        fills: [
          { plot1: "hline_Overbought", plot2: "hline_Oversold", options: { color: "rgba(192, 192, 192, 0.1)" } },
          { plot1: "plot1", plot2: "plot2", options: { color: "rgba(128, 128, 128, 0.1)" } }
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
var RSICyclicSmoothed = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  RSICyclicSmoothed,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
