import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ai-engulfing.ts
var defaultInputs = {
  trendLen: 20
};
var inputConfig = [
  { id: "trendLen", type: "int", title: "Trend Length", defval: 20, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "SMA", color: "#787B86", lineWidth: 1 }
];
var metadata = {
  title: "AI Engulfing Candle",
  shortTitle: "AIEngulf",
  overlay: true
};
function study(inputs) {
  const { trendLen } = { ...defaultInputs, ...inputs };
  const warmup = trendLen;
  return {
    init() {
      const sma = new WindowSma(trendLen);
      const s = { sma, plot0: [], markers: [], steps: [sma], vars: {}, lists: [], series: [] };
      s.lists = [s.markers];
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const curr = bars[i];
      const sma = s.sma.step(curr.close);
      if (i < warmup || isNaN(sma)) {
        s.plot0[i] = { time: curr.time, value: NaN };
        return;
      }
      s.plot0[i] = { time: curr.time, value: sma };
      const prev = bars[i - 1];
      const prevBearish = prev.close < prev.open;
      const currBullish = curr.close > curr.open;
      const bullishEngulfing = prevBearish && currBullish && curr.open <= prev.close && curr.close >= prev.open;
      const prevBullish = prev.close > prev.open;
      const currBearish = curr.close < curr.open;
      const bearishEngulfing = prevBullish && currBearish && curr.open >= prev.close && curr.close <= prev.open;
      if (bullishEngulfing && curr.close < sma) {
        s.markers.push({ time: curr.time, position: "belowBar", shape: "arrowUp", color: "#26A69A", text: "Bull" });
      }
      if (bearishEngulfing && curr.close > sma) {
        s.markers.push({ time: curr.time, position: "aboveBar", shape: "arrowDown", color: "#EF5350", text: "Bear" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice() },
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
var AIEngulfing = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  AIEngulfing,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
