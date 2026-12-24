import {
  sessionHoursOf,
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

// src/community/cm-time-lines.ts
import { timeframe, time as pineTime } from "oakscriptjs";
var defaultInputs = {
  show1: true,
  session1: "0000-0100",
  show2: false,
  session2: "0300-0400",
  show3: false,
  session3: "0800-0900",
  show4: false,
  session4: "0930-1030",
  show5: false,
  session5: "1500-1600",
  show6: false,
  session6: "1700-1800"
};
var inputConfig = [
  { id: "show1", type: "bool", title: "Show Custom 1?", defval: true },
  { id: "session1", type: "string", title: "1 - Midnight (Day Change)", defval: "0000-0100" },
  { id: "show2", type: "bool", title: "Show Custom 2?", defval: false },
  { id: "session2", type: "string", title: "Custom 2", defval: "0300-0400" },
  { id: "show3", type: "bool", title: "Show Custom 3?", defval: false },
  { id: "session3", type: "string", title: "Custom 3", defval: "0800-0900" },
  { id: "show4", type: "bool", title: "Show Custom 4?", defval: false },
  { id: "session4", type: "string", title: "Custom 4", defval: "0930-1030" },
  { id: "show5", type: "bool", title: "Show Custom 5?", defval: false },
  { id: "session5", type: "string", title: "Custom 5", defval: "1500-1600" },
  { id: "show6", type: "bool", title: "Show Custom 6?", defval: false },
  { id: "session6", type: "string", title: "Custom 6", defval: "1700-1800" }
];
var plotConfig = [];
var metadata = {
  title: "CM Time Based Vertical Lines",
  shortTitle: "CMTime",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const sessions = [
    { show: cfg.show1, session: cfg.session1, color: "rgba(255,255,0,0.60)" },
    // yellow
    { show: cfg.show2, session: cfg.session2, color: "rgba(255,165,0,0.60)" },
    // orange
    { show: cfg.show3, session: cfg.session3, color: "rgba(0,255,255,0.60)" },
    // aqua
    { show: cfg.show4, session: cfg.session4, color: "rgba(255,0,255,0.60)" },
    // fuchsia
    { show: cfg.show5, session: cfg.session5, color: "rgba(128,0,0,0.60)" },
    // maroon
    { show: cfg.show6, session: cfg.session6, color: "rgba(0,255,0,0.60)" }
    // lime
  ];
  return {
    // the chart timeframe read from the bar gaps
    key: (bars, chart) => chartTimeframe(bars, chart),
    init(bars, chart) {
      const timezone = timezoneOf(chart);
      const tf = chartTimeframe(bars, chart);
      const barMs = tf === "" ? void 0 : timeframe.in_seconds(tf) * 1e3;
      const symbolSession = sessionHoursOf(chart);
      const windows = sessions.map((s2) => ({ ...s2, session: s2.session.trim() === "" ? symbolSession : s2.session }));
      const s = { windows, timezone, barMs, bgColors: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.bgColors];
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      let matchColor = null;
      for (const w of s.windows) {
        if (!w.show || w.session === "")
          continue;
        if (pineTime.inSession(t * 1e3, w.session, s.timezone, s.barMs)) {
          matchColor = w.color;
        }
      }
      if (matchColor !== null) {
        s.bgColors.push({ time: t, color: matchColor });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        bgColors: s.bgColors.slice()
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
var CMTimeLines = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CMTimeLines,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
