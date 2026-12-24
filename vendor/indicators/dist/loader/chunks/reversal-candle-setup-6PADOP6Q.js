import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/reversal-candle-setup.ts
var defaultInputs = {
  lookback: 3
};
var inputConfig = [
  { id: "lookback", type: "int", title: "Lookback", defval: 3, min: 2 }
];
var plotConfig = [
  { id: "plot0", title: "Close", color: "transparent", lineWidth: 0, display: "none" }
];
var metadata = {
  title: "Reversal Candle Setup",
  shortTitle: "RevCdl",
  overlay: true
};
function study(inputs) {
  const { lookback } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = { markers: [], closePlot: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.markers];
      s.series = [s.closePlot];
      return s;
    },
    bar(s, i, bars) {
      const cur = bars[i];
      s.closePlot[i] = { time: cur.time, value: NaN };
      if (i < lookback)
        return;
      const isGreen = cur.close > cur.open;
      const isRed = cur.close < cur.open;
      let allRed = true;
      for (let j = 1; j <= lookback; j++) {
        if (bars[i - j].close >= bars[i - j].open) {
          allRed = false;
          break;
        }
      }
      if (allRed && isGreen && cur.close > bars[i - 1].high) {
        s.markers.push({
          time: cur.time,
          position: "belowBar",
          shape: "arrowUp",
          color: "#26A69A",
          text: "BullRev"
        });
      }
      let allGreen = true;
      for (let j = 1; j <= lookback; j++) {
        if (bars[i - j].close <= bars[i - j].open) {
          allGreen = false;
          break;
        }
      }
      if (allGreen && isRed && cur.close < bars[i - 1].low) {
        s.markers.push({
          time: cur.time,
          position: "aboveBar",
          shape: "arrowDown",
          color: "#EF5350",
          text: "BearRev"
        });
      }
    },
    result(s) {
      const markers = s.markers.slice();
      const bgColors = [];
      for (const m of markers) {
        if (m.text === "BullRev") {
          bgColors.push({ time: m.time, color: "rgba(0,230,118,0.15)" });
        } else if (m.text === "BearRev") {
          bgColors.push({ time: m.time, color: "rgba(239,83,80,0.15)" });
        }
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.closePlot.slice() },
        markers,
        bgColors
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
var ReversalCandleSetup = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  ReversalCandleSetup,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
