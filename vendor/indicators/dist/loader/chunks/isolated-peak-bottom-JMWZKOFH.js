import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/isolated-peak-bottom.ts
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [
  { id: "plot0", title: "Close", color: "transparent", lineWidth: 0, display: "none" }
];
var metadata = {
  title: "Isolated Peak and Bottom",
  shortTitle: "ISOPB",
  overlay: true
};
function study() {
  const green = "#4CAF50", red = "#F23645";
  return {
    init() {
      const s = {
        plot0: [],
        markers: [],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.plot0, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      s.plot0[i] = { time: bars[i].time, value: NaN };
      const hi = (k) => k >= 0 ? bars[k].high : NaN;
      const lo = (k) => k >= 0 ? bars[k].low : NaN;
      const minL = Math.min(lo(i - 3), lo(i - 2));
      const peak1 = hi(i - 2) > hi(i) && hi(i - 2) >= hi(i - 1) && hi(i - 2) > hi(i - 3) && hi(i - 2) > hi(i - 4) && lo(i - 1) > minL && lo(i) < minL;
      const peak2 = hi(i - 1) > hi(i) && hi(i - 1) > hi(i - 2) && hi(i - 1) > hi(i - 3) && lo(i) < Math.min(lo(i - 2), lo(i - 1));
      const maxH = Math.max(hi(i - 3), hi(i - 2));
      const bot1 = lo(i - 2) < lo(i) && lo(i - 2) < lo(i - 1) && lo(i - 2) < lo(i - 3) && lo(i - 2) < lo(i - 4) && hi(i - 1) < maxH && hi(i) > maxH;
      const bot2 = lo(i - 1) < lo(i) && lo(i - 1) < lo(i - 2) && lo(i - 1) < lo(i - 3) && hi(i) > Math.max(hi(i - 2), hi(i - 1));
      if (bot1)
        s.markers.push({ id: "shape0", time: bars[i - 2].time, position: "belowBar", shape: "labelUp", color: green, text: "BOT2", textColor: "#FFFFFF", size: "tiny" });
      if (bot2)
        s.markers.push({ id: "shape1", time: bars[i - 1].time, position: "belowBar", shape: "labelUp", color: green, text: "BOT1", textColor: "#FFFFFF", size: "tiny" });
      if (peak1)
        s.markers.push({ id: "shape2", time: bars[i - 2].time, position: "aboveBar", shape: "labelDown", color: red, text: "PEAK2", textColor: "#FFFFFF", size: "tiny" });
      if (peak2)
        s.markers.push({ id: "shape3", time: bars[i - 1].time, position: "aboveBar", shape: "labelDown", color: red, text: "PEAK1", textColor: "#FFFFFF", size: "tiny" });
      const flags = [peak1, peak2, bot1, bot1];
      for (let k = 0; k < 4; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(bars[i].time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice() },
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}) {
  return fullResult(createRun(_inputs).update(bars));
}
var alertConditions = [
  { id: "alert0", title: "SELL Alarm", message: "ISOPEAK 1!" },
  { id: "alert1", title: "SELL Alarm", message: "ISOPEAK 2!" },
  { id: "alert2", title: "BUY Alarm", message: "ISOBOTTOM 1!" },
  { id: "alert3", title: "BUY Alarm", message: "ISOBOTTOM 2!" }
];
var IsolatedPeakBottom = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  IsolatedPeakBottom,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
