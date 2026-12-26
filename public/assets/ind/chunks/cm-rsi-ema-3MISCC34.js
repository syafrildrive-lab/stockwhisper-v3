import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cm-rsi-ema.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  rsiLen: 20,
  emaLen: 10,
  src: "close"
};
var inputConfig = [
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 20, min: 1 },
  { id: "emaLen", type: "int", title: "EMA of RSI Length", defval: 10, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "RSI", color: "#7E57C2", lineWidth: 2 },
  { id: "plot1", title: "EMA of RSI", color: "#FF6D00", lineWidth: 2, style: "circles" },
  { id: "plot2", title: "Upper Band", color: "transparent", lineWidth: 0 },
  { id: "plot3", title: "Lower Band", color: "transparent", lineWidth: 0 }
];
var metadata = {
  title: "CM RSI Plus EMA",
  shortTitle: "CMRSIEMA",
  overlay: false
};
function study(inputs) {
  const { rsiLen, emaLen, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const alpha = 2 / (emaLen + 1);
  const warmup = rsiLen;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const rsi = taStep.rsi(rsiLen);
      const s = {
        rsi,
        emaArr: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        steps: [rsi],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.emaArr, s.plot0, s.plot1, s.plot2, s.plot3];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const r = s.rsi.step(value(b));
      const emaArr = s.emaArr;
      if (r == null) {
        emaArr[i] = NaN;
      } else if (i === 0 || isNaN(emaArr[i - 1])) {
        emaArr[i] = r;
      } else {
        emaArr[i] = alpha * r + (1 - alpha) * emaArr[i - 1];
      }
      const v = emaArr[i];
      s.plot0[i] = { time: b.time, value: r == null || i < warmup ? NaN : r };
      s.plot1[i] = { time: b.time, value: isNaN(v) || i < warmup ? NaN : v };
      s.plot2[i] = { time: b.time, value: 80 };
      s.plot3[i] = { time: b.time, value: 20 };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plot2": s.plot2.slice(), "plot3": s.plot3.slice() },
        hlines: [
          { value: 80, options: { color: "#EF5350", linestyle: "dashed", title: "Upper Line" } },
          { value: 20, options: { color: "#00E676", linestyle: "dashed", title: "Lower Line" } }
        ],
        fills: [
          { plot1: "plot2", plot2: "plot3", options: { color: "rgba(126,87,194,0.1)" } }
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
var CMRSIPlusEMA = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CMRSIPlusEMA,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
