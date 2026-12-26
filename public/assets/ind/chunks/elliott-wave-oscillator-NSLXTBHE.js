import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/elliott-wave-oscillator.ts
var EPS = 1e-10;
var le = (a, b) => !Number.isNaN(a - b) && !(a - b > EPS);
var defaultInputs = {
  src: "close",
  sma1Length: 5,
  sma2Length: 35,
  usePercent: true
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "sma1Length", type: "int", title: "SMA 1 Length", defval: 5, min: 1 },
  { id: "sma2Length", type: "int", title: "SMA 2 Length", defval: 35, min: 1 },
  { id: "usePercent", type: "bool", title: "Show Dif as percent of current Candle", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "EWO", color: "#26A69A", lineWidth: 2, style: "histogram" }
];
var metadata = {
  title: "Elliott Wave Oscillator",
  shortTitle: "EWO",
  overlay: false
};
function study(inputs) {
  const { src, sma1Length, sma2Length, usePercent } = { ...defaultInputs, ...inputs };
  const source = barSource(src);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const sma1 = new WindowSma(sma1Length);
      const sma2 = new WindowSma(sma2Length);
      const s = { sma1, sma2, ewoData: [], steps: [sma1, sma2], vars: {}, lists: [], series: [] };
      s.series = [s.ewoData];
      return s;
    },
    bar(s, i, bars) {
      const sv = source(bars[i]);
      const s1 = s.sma1.step(sv);
      const s2 = s.sma2.step(sv);
      if (s1 == null || s2 == null || sv == null || usePercent && sv === 0) {
        s.ewoData[i] = { time: bars[i].time, value: NaN, color: "#26A69A" };
        return;
      }
      const dif = s1 - s2;
      const value = usePercent ? dif / sv * 100 : dif;
      const color = le(value, 0) ? "#FF5252" : "#26A69A";
      s.ewoData[i] = { time: bars[i].time, value, color };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.ewoData.slice() }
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
var ElliottWaveOscillator = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  ElliottWaveOscillator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
