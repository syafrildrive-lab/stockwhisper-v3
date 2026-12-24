import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/candle-range-trading.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  showBox: true
};
var inputConfig = [
  { id: "showBox", type: "bool", title: "Show CRT High/Low", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "CRT High", color: color.gray, lineWidth: 1, style: "linebr" },
  { id: "plot1", title: "CRT Low", color: color.gray, lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "Candle Range Trading (CRT) with Alerts",
  shortTitle: "CRT",
  overlay: true
};
function study(inputs) {
  const { showBox } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = { plot0: [], plot1: [], markers: [], flags: [[], []], times: [[], []], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.markers, ...s.times];
      s.series = [s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const open1 = i > 0 ? bars[i - 1].open : NaN;
      const close1 = i > 0 ? bars[i - 1].close : NaN;
      const high1 = i > 0 ? bars[i - 1].high : NaN;
      const low1 = i > 0 ? bars[i - 1].low : NaN;
      const bearishCRT = close1 > open1 && b.close < b.open && b.high > high1 && b.close <= high1 && b.close >= low1;
      const bullishCRT = close1 < open1 && b.close > b.open && b.low < low1 && b.close <= high1 && b.close >= low1;
      if (bullishCRT) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: color.green, size: "small" });
      }
      if (bearishCRT) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: color.red, size: "small" });
      }
      const on = showBox && (bullishCRT || bearishCRT);
      s.plot0[i] = { time: b.time, value: on ? Math.max(b.high, high1) : NaN };
      s.plot1[i] = { time: b.time, value: on ? Math.min(b.low, low1) : NaN };
      [bullishCRT, bearishCRT].forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(b.time);
      });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        // alertcondition(bullishCRT, 'Bullish CRT Alert') / alertcondition(bearishCRT, 'Bearish CRT Alert')
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "Bullish CRT Alert", message: "Bullish CRT Pattern Detected" },
  { id: "alert1", title: "Bearish CRT Alert", message: "Bearish CRT Pattern Detected" }
];
var CandleRangeTrading = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  CandleRangeTrading,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
