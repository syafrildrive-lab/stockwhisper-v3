import {
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/orb-opening-range-breakout.ts
import { time as pineTime, timeframe } from "oakscriptjs";
var defaultInputs = {
  inputMax: 5,
  sess: "0915-0920"
};
var inputConfig = [
  { id: "inputMax", type: "int", title: "ORB total time (minutes)", defval: 5 },
  { id: "sess", type: "session", title: "Session Time", defval: "0915-0920" }
];
var GREEN = "#4CAF50";
var RED = "#FF5252";
var plotConfig = [
  { id: "plot0", title: "ORB High", color: GREEN, lineWidth: 2 },
  { id: "plot1", title: "ORB Low", color: RED, lineWidth: 2 }
];
var metadata = {
  title: "ORB",
  shortTitle: "ORB",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const session = `${cfg.sess}:1234567`;
  let inMs = false;
  let hide = false;
  let timezone = "";
  let barMs;
  let tf = "";
  return {
    // the chart timeframe comes from the bar gaps, the time unit from the first bar
    key: (bars, chart) => {
      tf = chartTimeframe(bars, chart);
      return `${tf}|${bars.length > 0 && bars[0].time >= 1e12}`;
    },
    init(bars, chart) {
      inMs = bars.length > 0 && bars[0].time >= 1e12;
      const info = tf === "" ? null : timeframe.info(tf);
      hide = info !== null && info.isintraday && info.multiplier <= cfg.inputMax;
      timezone = timezoneOf(chart);
      barMs = info !== null && info.isintraday ? timeframe.in_seconds(tf) * 1e3 : void 0;
      const s = {
        plot0: [],
        plot1: [],
        steps: [],
        vars: { prevIn: false, prevHigh: NaN, prevLow: NaN },
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const { time, high, low } = bars[i];
      const inSession = pineTime.inSession(inMs ? time : time * 1e3, session, timezone, barMs);
      const isFirst = inSession && !v.prevIn;
      let orbHigh = isFirst ? high : v.prevHigh;
      let orbLow = isFirst ? low : v.prevLow;
      if (gt(high, orbHigh) && inSession)
        orbHigh = high;
      if (gt(orbLow, low) && inSession)
        orbLow = low;
      s.plot0[i] = { time, value: hide ? orbHigh : NaN, color: ne(v.prevHigh, orbHigh) ? "transparent" : GREEN };
      s.plot1[i] = { time, value: hide ? orbLow : NaN, color: ne(v.prevLow, orbLow) ? "transparent" : RED };
      v.prevIn = inSession;
      v.prevHigh = orbHigh;
      v.prevLow = orbLow;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() }
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var OrbOpeningRangeBreakout = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  OrbOpeningRangeBreakout,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
