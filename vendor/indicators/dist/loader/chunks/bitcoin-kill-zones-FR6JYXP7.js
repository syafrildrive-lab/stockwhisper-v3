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

// src/community/bitcoin-kill-zones.ts
import { timeframe, time as pineTime } from "oakscriptjs";
var defaultInputs = {
  showNY: true,
  showLondonOpen: true,
  showLondonClose: true,
  showAsia: true,
  showAlertBars: true
};
var inputConfig = [
  { id: "showNY", type: "bool", title: "New York Kill Zone", defval: true },
  { id: "showLondonOpen", type: "bool", title: "London Open Kill Zone", defval: true },
  { id: "showLondonClose", type: "bool", title: "London Close Kill Zone", defval: true },
  { id: "showAsia", type: "bool", title: "Asia Kill Zone", defval: true },
  { id: "showAlertBars", type: "bool", title: "Real Open Session Alert Bar", defval: true }
];
var plotConfig = [];
var metadata = {
  title: "Bitcoin Kill Zones v2",
  shortTitle: "BKZ",
  overlay: true
};
function study(inputs) {
  const { showNY, showLondonOpen, showLondonClose, showAsia, showAlertBars } = { ...defaultInputs, ...inputs };
  let timezone = "";
  let barMs;
  return {
    // the chart timeframe comes from the bar gaps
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
      const t = bars[i].time;
      const bgColors = s.bgColors;
      const inSession = (session) => pineTime.inSession(t * 1e3, session, timezone, barMs);
      if (showAlertBars) {
        if (showNY && inSession("1330-1345")) {
          bgColors.push({ time: t, color: "rgba(255,0,0,0.30)" });
          return;
        }
        if (showLondonOpen && inSession("0700-0715")) {
          bgColors.push({ time: t, color: "rgba(0,128,0,0.30)" });
          return;
        }
        if (showLondonClose && inSession("1545-1600")) {
          bgColors.push({ time: t, color: "rgba(128,128,0,0.30)" });
          return;
        }
        if (showAsia && inSession("0000-0015")) {
          bgColors.push({ time: t, color: "rgba(255,165,0,0.30)" });
          return;
        }
      }
      if (showNY && inSession("1230-1430")) {
        bgColors.push({ time: t, color: "rgba(255,0,0,0.10)" });
        return;
      }
      if (showLondonOpen && inSession("0600-0800")) {
        bgColors.push({ time: t, color: "rgba(0,128,0,0.10)" });
        return;
      }
      if (showLondonClose && inSession("1500-1700")) {
        bgColors.push({ time: t, color: "rgba(128,128,0,0.10)" });
        return;
      }
      if (showAsia && inSession("2300-0300")) {
        bgColors.push({ time: t, color: "rgba(255,165,0,0.10)" });
        return;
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
var BitcoinKillZones = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  BitcoinKillZones,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
