import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trama.ts
var defaultInputs = {
  length: 14,
  src: "close"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 14, min: 2 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "TRAMA", color: "#FFEB3B", lineWidth: 2 }
];
var metadata = {
  title: "Trend Regularity Adaptive MA",
  shortTitle: "TRAMA",
  overlay: true
};
function study(inputs) {
  const { length, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const fastAlpha = 2 / (length + 1);
  const warmup = length;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const s = { srcArr: [], absChg: [], trama: [], plot: [], steps: [], vars: {}, lists: [], series: [] };
      s.series = [s.srcArr, s.absChg, s.trama, s.plot];
      return s;
    },
    bar(st, i, bars) {
      const srcArr = st.srcArr;
      const trama = st.trama;
      srcArr[i] = value(bars[i]);
      const s = srcArr[i] ?? 0;
      const absChg = st.absChg;
      absChg[i] = i > 0 ? Math.abs(s - (srcArr[i - 1] ?? 0)) : NaN;
      if (i < length) {
        trama[i] = s;
      } else {
        let sumAbsChange = 0;
        for (let j = 0; j < length; j++) {
          sumAbsChange += absChg[i - j];
        }
        const avgAbsChange = sumAbsChange / length;
        let trendingCount = 0;
        for (let j = 0; j < length; j++) {
          const absChange = absChg[i - j];
          if (absChange > avgAbsChange)
            trendingCount++;
        }
        const ratio = trendingCount / length;
        const alpha = ratio * fastAlpha;
        trama[i] = alpha * s + (1 - alpha) * trama[i - 1];
      }
      const v = trama[i];
      if (i < warmup) {
        st.plot[i] = { time: bars[i].time, value: NaN };
      } else {
        const prev = i > 0 ? trama[i - 1] : v;
        const color = v > prev ? "#26A69A" : v < prev ? "#EF5350" : "#FFEB3B";
        st.plot[i] = { time: bars[i].time, value: v, color };
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot.slice() }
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
var TRAMA = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TRAMA,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
