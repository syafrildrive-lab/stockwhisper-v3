import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/asian-london-session-high-low.ts
import { color, time as ptime } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [
  { id: "plot0", title: "Asian High", color: color.fuchsia, lineWidth: 1, style: "linebr" },
  { id: "plot1", title: "Asian Low", color: color.fuchsia, lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "London High", color: color.orange, lineWidth: 1, style: "linebr" },
  { id: "plot3", title: "London Low", color: color.orange, lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "Asian & London Session High/Low",
  shortTitle: "Asian & London Session High/Low",
  overlay: true
};
var TZ = "Europe/Sofia";
function study() {
  return {
    init() {
      const s = {
        asianHigh: [],
        asianLow: [],
        londonHigh: [],
        londonLow: [],
        steps: [],
        vars: { aH: NaN, aL: NaN, lH: NaN, lL: NaN },
        lists: [],
        series: []
      };
      s.series = [s.asianHigh, s.asianLow, s.londonHigh, s.londonLow];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time * 1e3;
      const y = ptime.year(t, TZ);
      const m = ptime.month(t, TZ);
      const d = ptime.dayofmonth(t, TZ);
      const asianStart = ptime.timestamp(TZ, y, m, d, 0, 0);
      const asianEnd = ptime.timestamp(TZ, y, m, d, 8, 0);
      const londonStart = ptime.timestamp(TZ, y, m, d, 9, 0);
      const londonEnd = ptime.timestamp(TZ, y, m, d, 16, 30);
      const inAsian = t >= asianStart && t < asianEnd;
      const inLondon = t >= londonStart && t < londonEnd;
      if (inAsian) {
        v.aH = isNaN(v.aH) ? b.high : Math.max(v.aH, b.high);
        v.aL = isNaN(v.aL) ? b.low : Math.min(v.aL, b.low);
      }
      if (inLondon) {
        v.lH = isNaN(v.lH) ? b.high : Math.max(v.lH, b.high);
        v.lL = isNaN(v.lL) ? b.low : Math.min(v.lL, b.low);
      }
      if (t >= ptime.timestamp(TZ, y, m, d, 16, 30)) {
        v.aH = NaN;
        v.aL = NaN;
        v.lH = NaN;
        v.lL = NaN;
      }
      s.asianHigh[i] = { time: b.time, value: v.aH };
      s.asianLow[i] = { time: b.time, value: v.aL };
      s.londonHigh[i] = { time: b.time, value: v.lH };
      s.londonLow[i] = { time: b.time, value: v.lL };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.asianHigh.slice(),
          plot1: s.asianLow.slice(),
          plot2: s.londonHigh.slice(),
          plot3: s.londonLow.slice()
        }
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
var AsianLondonSessionHighLow = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AsianLondonSessionHighLow,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
