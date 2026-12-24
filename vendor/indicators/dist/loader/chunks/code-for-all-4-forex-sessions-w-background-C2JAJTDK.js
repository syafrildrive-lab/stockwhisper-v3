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

// src/community/code-for-all-4-forex-sessions-w-background.ts
import {
  timeframe,
  time as pineTime
} from "oakscriptjs";
var defaultInputs = {
  doNYOpen: true,
  doNYSession: true,
  doNYClose: true,
  doAussieOpen: true,
  doAussieSession: true,
  doAussieClose: true,
  doAsiaOpen: true,
  doAsiaSession: true,
  doAsiaClose: true,
  doEurOpen: true,
  doEurSession: true,
  doEurClose: true
};
var inputConfig = [
  { id: "doNYOpen", type: "bool", title: "NY Open On", defval: true },
  { id: "doNYSession", type: "bool", title: "NY Session On", defval: true },
  { id: "doNYClose", type: "bool", title: "NY Close On", defval: true },
  { id: "doAussieOpen", type: "bool", title: "Aussie Open On", defval: true },
  { id: "doAussieSession", type: "bool", title: "Aussie Session On", defval: true },
  { id: "doAussieClose", type: "bool", title: "Aussie Close On", defval: true },
  { id: "doAsiaOpen", type: "bool", title: "Asia Open On", defval: true },
  { id: "doAsiaSession", type: "bool", title: "Asia Session On", defval: true },
  { id: "doAsiaClose", type: "bool", title: "Asia Close On", defval: true },
  { id: "doEurOpen", type: "bool", title: "Euro Open On", defval: true },
  { id: "doEurSession", type: "bool", title: "Euro Session On", defval: true },
  { id: "doEurClose", type: "bool", title: "Euro Close On", defval: true }
];
var plotConfig = [];
var barColorConfig = Array.from({ length: 12 }, (_, k) => ({
  id: `bgcolor${k}`,
  kind: "bgcolor",
  title: "Background Color"
}));
var metadata = {
  title: "CM_Forex-Sessions-Highlight_V1",
  shortTitle: "CM_forex_Sess_Highlight",
  overlay: true
};
var WHITE = "#FFFFFF";
var AUSTRALIA = "#A9A9A9";
var ASIA = "#DAA520";
var EUROPE = "#1E90FF";
var withTransp = (hex, transp) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${(100 - transp) / 100})`;
};
var WEEKDAYS = ":23456";
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const windows = [
    { on: cfg.doNYOpen, session: "0800-0810", color: withTransp(WHITE, 20) },
    { on: cfg.doNYSession, session: "0800-1700", color: withTransp(WHITE, 75) },
    { on: cfg.doNYClose, session: "1650-1700", color: withTransp(WHITE, 20) },
    { on: cfg.doAussieOpen, session: "1700-1710", color: withTransp(AUSTRALIA, 20) },
    { on: cfg.doAussieSession, session: "1700-0200", color: withTransp(AUSTRALIA, 75) },
    { on: cfg.doAussieClose, session: "0150-0200", color: withTransp(AUSTRALIA, 20) },
    { on: cfg.doAsiaOpen, session: "1900-1910", color: withTransp(ASIA, 20) },
    { on: cfg.doAsiaSession, session: "1900-0400", color: withTransp(ASIA, 75) },
    { on: cfg.doAsiaClose, session: "0350-0400", color: withTransp(ASIA, 20) },
    { on: cfg.doEurOpen, session: "0300-0310", color: withTransp(EUROPE, 20) },
    { on: cfg.doEurSession, session: "0300-1200", color: withTransp(EUROPE, 75) },
    { on: cfg.doEurClose, session: "1150-1200", color: withTransp(EUROPE, 20) }
  ];
  let timezone = "UTC";
  let barMs;
  return {
    // the chart timeframe comes from the context, else from the bar gaps
    key: (bars, chart) => chartTimeframe(bars, chart),
    init(bars, chart) {
      timezone = timezoneOf(chart);
      const tf = chartTimeframe(bars, chart);
      barMs = tf === "" ? void 0 : timeframe.in_seconds(tf) * 1e3;
      const s = { bgColors: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.bgColors];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const tMs = bar.time * 1e3;
      windows.forEach((w, k) => {
        if (w.on && pineTime.inSession(tMs, w.session + WEEKDAYS, timezone, barMs)) {
          s.bgColors.push({ id: `bgcolor${k}`, time: bar.time, color: w.color });
        }
      });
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
var CodeForAll4ForexSessions = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, barColorConfig };
export {
  CodeForAll4ForexSessions,
  barColorConfig,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
