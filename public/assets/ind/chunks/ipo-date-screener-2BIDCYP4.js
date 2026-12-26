import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ipo-date-screener.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  barThreshold: 498
};
var inputConfig = [
  { id: "barThreshold", type: "int", title: "IPO Days", defval: 498, min: 1, max: 499 }
];
var plotConfig = [
  { id: "plot0", title: "IPO Date within IPO Days", color: color.blue, lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Days Since IPO", color: color.orange, lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "IPO Stock Screener",
  shortTitle: "IPO Stock Screener",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = {
        markers: [],
        bgColors: [],
        plot0: [],
        plot1: [],
        newFlags: [],
        times: [[]],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.bgColors, ...s.times];
      s.series = [s.plot0, s.plot1, s.newFlags];
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      const barsAvailable = i + 1;
      const isStockNew = barsAvailable < cfg.barThreshold;
      s.newFlags[i] = isStockNew;
      if (isStockNew)
        s.times[0].push(t);
      if (isStockNew)
        s.bgColors.push({ time: t, color: color.green });
      if (isStockNew)
        s.markers.push({ time: t, position: "top", shape: "labelDown", color: color.red });
      s.plot0[i] = { time: t, value: isStockNew ? 1 : NaN };
      s.plot1[i] = { time: t, value: barsAvailable };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
        // alertcondition(isStockNew, "IPO Date within IPO Days")
        alerts: liveAlertStates(alertConditions, s.times, [n > 0 && s.newFlags[n - 1]])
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
  { id: "alert0", title: "IPO Date within IPO Days", message: "This stock has fewer bars than the user-defined threshold." }
];
var IpoDateScreener = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  IpoDateScreener,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
