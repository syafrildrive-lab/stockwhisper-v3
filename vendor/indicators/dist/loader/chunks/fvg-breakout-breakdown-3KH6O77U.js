import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fvg-breakout-breakdown.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [
  { id: "plot0", title: "NWOG High", color: color.green, lineWidth: 2 },
  { id: "plot1", title: "NWOG Low", color: color.red, lineWidth: 2 }
];
var metadata = {
  title: "FVG Breakout/Breakdown",
  shortTitle: "FVG Breakout/Breakdown",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var DRAWING_BLUE = "#2962FF";
var FRIDAY_CLOSE_TIME = Date.UTC(2024, 0, 1, 15, 59) / 1e3;
var MONDAY_OPEN_TIME = Date.UTC(2024, 0, 4, 0, 0) / 1e3;
function study() {
  const val = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const s = {
        highData: [],
        lowData: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { fridayClose: NaN, mondayOpen: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.highData, s.lowData, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      if (b.time === FRIDAY_CLOSE_TIME)
        v.fridayClose = b.close;
      if (b.time === MONDAY_OPEN_TIME)
        v.mondayOpen = b.open;
      const nwogGap = v.mondayOpen - v.fridayClose;
      const nwogHigh = v.mondayOpen + nwogGap;
      const nwogLow = v.mondayOpen - nwogGap;
      const bullishFVG = i >= 3 && gt(bars[i - 1].low, bars[i - 3].high);
      const bearishFVG = i >= 3 && lt(bars[i - 1].high, bars[i - 3].low);
      const freshBreakout = gt(b.close, nwogHigh) && bullishFVG;
      const freshBreakdown = lt(b.close, nwogLow) && bearishFVG;
      if (bullishFVG) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "labelUp", color: color.purple, size: "auto", id: "shape0" });
      }
      if (bearishFVG) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "labelDown", color: color.red, size: "auto", id: "shape1" });
      }
      if (freshBreakout) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "labelUp",
          color: color.purple,
          text: "BUY",
          textColor: DRAWING_BLUE,
          size: "auto",
          id: "shape2"
        });
      }
      if (freshBreakdown) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "SELL",
          textColor: DRAWING_BLUE,
          size: "auto",
          id: "shape3"
        });
      }
      s.highData[i] = { time: b.time, value: val(nwogHigh), color: color.green };
      s.lowData[i] = { time: b.time, value: val(nwogLow), color: color.red };
      s.flags[0][i] = freshBreakout;
      s.flags[1][i] = freshBreakdown;
      if (freshBreakout)
        s.times[0].push(b.time);
      if (freshBreakdown)
        s.times[1].push(b.time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.highData.slice(), plot1: s.lowData.slice() },
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var alertConditions = [
  { id: "alert0", title: "Fresh Buy Signal", message: "Fresh Buy signal based on NWOG breakout and FVG!" },
  { id: "alert1", title: "Fresh Sell Signal", message: "Fresh Sell signal based on NWOG breakdown and FVG!" }
];
var FvgBreakoutBreakdown = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  FvgBreakoutBreakdown,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
