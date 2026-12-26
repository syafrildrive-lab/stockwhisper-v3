import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/breakout-indicator.ts
import { color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Breakout Alert!", message: "Breakout signal for {{ticker}}" }
];
var defaultInputs = {
  timeBreakout: 0,
  longBreakout: 0,
  shortBreakout: 0,
  offset: 5
};
var inputConfig = [
  { id: "timeBreakout", type: "time", title: "Breakout Time", defval: 0 },
  { id: "longBreakout", type: "float", title: "Long Breakout Price", defval: 0 },
  { id: "shortBreakout", type: "float", title: "Short Breakout Price", defval: 0 },
  { id: "offset", type: "int", title: "Offset", defval: 5 }
];
var plotConfig = [
  { id: "plot0", title: "Long Breakout Price", color: color.green, lineWidth: 1 },
  { id: "plot1", title: "Short Breakout Price", color: color.red, lineWidth: 1 }
];
var metadata = {
  title: "Breakout Indicator",
  shortTitle: "BKOI",
  overlay: true
};
function study(inputs) {
  const { timeBreakout, longBreakout, shortBreakout, offset } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = { longVal: [], shortVal: [], alertFlags: [], times: [[]], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [...s.times];
      s.series = [s.longVal, s.shortVal, s.alertFlags];
      return s;
    },
    bar(s, i, bars) {
      const started = bars[i].time * 1e3 >= timeBreakout;
      s.longVal[i] = longBreakout > 0 && started ? longBreakout : NaN;
      s.shortVal[i] = shortBreakout > 0 && started ? shortBreakout : NaN;
      const longAlert = longBreakout > 0 && bars[i].close > longBreakout && started;
      const shortAlert = shortBreakout > 0 && bars[i].close < shortBreakout && started;
      const flag = longAlert || shortAlert;
      s.alertFlags[i] = flag;
      if (flag)
        s.times[0].push(bars[i].time);
    },
    result(s, bars) {
      const n = bars.length;
      const interval = barInterval(bars);
      const shifted = (vals) => Array.from({ length: n + Math.max(0, offset) }, (_, j) => {
        const src = j - offset;
        return { time: barTime(bars, j, interval), value: src >= 0 && src < n ? vals[src] : NaN };
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: shifted(s.longVal), plot1: shifted(s.shortVal) },
        // alertcondition(longAlert or shortAlert, "Breakout Alert!")
        alerts: liveAlertStates(alertConditions, s.times, [n > 0 && s.alertFlags[n - 1]])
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
var BreakoutIndicator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  BreakoutIndicator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
