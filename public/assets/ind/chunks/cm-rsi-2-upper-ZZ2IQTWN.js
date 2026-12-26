import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cm-rsi-2-upper.ts
import { taStep, compare } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var LIME = "#00FF00";
var RED = "#FF0000";
var YELLOW = "#FFFF00";
var plotConfig = [
  { id: "plot0", title: "5 SMA", color: LIME, lineWidth: 3, palette: [LIME, RED] },
  { id: "plot1", title: "200 SMA", color: LIME, lineWidth: 3, style: "circles", palette: [LIME, RED] }
];
var metadata = {
  title: "_CM_RSI_2_HB_MA",
  shortTitle: "_CM_RSI_2_HB_MA",
  overlay: true
};
function study() {
  return {
    init() {
      const s = {
        up: taStep.rma(2),
        down: taStep.rma(2),
        sma5: new WindowSma(5),
        sma200: new WindowSma(200),
        close: [],
        ma5: [],
        longSet: [],
        shortSet: [],
        barColors: [],
        plot0: [],
        plot1: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.up, s.down, s.sma5, s.sma200];
      s.lists = [s.barColors];
      s.series = [s.close, s.ma5, s.longSet, s.shortSet, s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const c = b.close;
      const change = i > 0 ? c - s.close[i - 1] : NaN;
      const u = s.up.step(Number.isNaN(change) ? NaN : Math.max(change, 0));
      const d = s.down.step(Number.isNaN(change) ? NaN : -Math.min(change, 0));
      const rsi = compare.eq(d, 0) ? 100 : compare.eq(u, 0) ? 0 : 100 - 100 / (1 + u / d);
      const ma5 = s.sma5.step(c);
      const ma200 = s.sma200.step(c);
      s.close[i] = c;
      s.ma5[i] = ma5;
      s.longSet[i] = compare.gt(c, ma200) && compare.lt(c, ma5) && compare.lt(rsi, 10);
      s.shortSet[i] = compare.lt(c, ma200) && compare.gt(c, ma5) && compare.gt(rsi, 90);
      const at = (a, k) => k >= 0 ? a[k] : NaN;
      const was = (a, k) => k >= 0 && a[k];
      const isLongEntry = s.longSet[i];
      const isLongExit = compare.gt(c, ma200) && compare.lt(at(s.close, i - 1), at(s.ma5, i - 1)) && compare.gt(b.high, ma5) && (was(s.longSet, i - 1) || was(s.longSet, i - 2) || was(s.longSet, i - 3) || was(s.longSet, i - 4));
      const isShortEntry = s.shortSet[i];
      const isShortExit = compare.lt(c, ma200) && compare.gt(at(s.close, i - 1), at(s.ma5, i - 1)) && compare.lt(b.low, ma5) && (was(s.shortSet, i - 1) || was(s.shortSet, i - 2) || was(s.shortSet, i - 3) || was(s.shortSet, i - 4));
      if (isLongEntry)
        s.barColors.push({ id: "barcolor0", time: t, color: LIME });
      if (isLongExit)
        s.barColors.push({ id: "barcolor1", time: t, color: YELLOW });
      if (isShortEntry)
        s.barColors.push({ id: "barcolor2", time: t, color: RED });
      if (isShortExit)
        s.barColors.push({ id: "barcolor3", time: t, color: YELLOW });
      const col = compare.ge(ma5, ma200) ? LIME : compare.lt(ma5, ma200) ? RED : "transparent";
      s.plot0[i] = { time: t, value: ma5, color: col };
      s.plot1[i] = { time: t, value: ma200, color: col };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        barColors: s.barColors.slice()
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
var CMRSI2Upper = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CMRSI2Upper,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
