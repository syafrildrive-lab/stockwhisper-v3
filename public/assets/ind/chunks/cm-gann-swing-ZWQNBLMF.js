import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cm-gann-swing.ts
import { color, compare } from "oakscriptjs";
var defaultInputs = {
  length: 3,
  pt: false,
  pc: true,
  pttb: true,
  shb: false,
  sbh: true
};
var inputConfig = [
  { id: "length", type: "int", title: "Moving Average Period", defval: 3, min: 1 },
  { id: "pt", type: "bool", title: "Plot Up/Down Triangles at Top and Bottom of Candles/Bars?", defval: false },
  { id: "pc", type: "bool", title: "Plot Circles at Top and Bottom of Candles/Bars?", defval: true },
  { id: "pttb", type: "bool", title: "Plot Triangles at Top and Bottom of Screen?", defval: true },
  { id: "shb", type: "bool", title: "Show Highlight Bars on Cross Up or Cross Down?", defval: false },
  { id: "sbh", type: "bool", title: "Show Background Highlights at Cross Up or Cross Down?", defval: true }
];
var FUCHSIA = "#FF00FF";
var LIME = "#00FF00";
var RED = "#FF0000";
var GREEN = "#008000";
var YELLOW = "#FFFF00";
var plotConfig = [
  { id: "plot0", title: "Gann Swing High Plots-Circles", color: FUCHSIA, lineWidth: 4, style: "linebr" },
  { id: "plot1", title: "Gann Swing Low Plots-Circles", color: LIME, lineWidth: 4, style: "linebr" }
];
var metadata = {
  title: "CM_Gann Swing HighLow V2",
  shortTitle: "CM_Gann_Swing_HL_V2",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const bgUp = String(color.new(GREEN, 60));
  const bgDown = String(color.new(RED, 60));
  return {
    init() {
      const smaH = new WindowSma(cfg.length);
      const smaL = new WindowSma(cfg.length);
      const s = {
        smaH,
        smaL,
        smaHigh: [],
        smaLow: [],
        plot0: [],
        plot1: [],
        markers: [],
        barColors: [],
        bgColors: [],
        steps: [smaH, smaL],
        vars: { lastHld: NaN, prevHld: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.barColors, s.bgColors];
      s.series = [s.smaHigh, s.smaLow, s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = s.vars;
      const smaHigh = s.smaH.step(b.high) ?? NaN;
      const smaLow = s.smaL.step(b.low) ?? NaN;
      s.smaHigh[i] = smaHigh;
      s.smaLow[i] = smaLow;
      const hld = i > 0 && compare.gt(b.close, s.smaHigh[i - 1]) ? 1 : i > 0 && compare.lt(b.close, s.smaLow[i - 1]) ? -1 : 0;
      if (hld !== 0) {
        v.prevHld = v.lastHld;
        v.lastHld = hld;
      }
      const hlv = v.prevHld;
      const hi = hlv === -1 ? smaHigh : NaN;
      const lo = hlv === 1 ? smaLow : NaN;
      const hiOn = !Number.isNaN(hi) && hi !== 0;
      const loOn = !Number.isNaN(lo) && lo !== 0;
      const close1 = i > 0 ? bars[i - 1].close : NaN;
      const crossAbove = compare.gt(b.close, hi) && compare.lt(close1, hi);
      const crossBelow = compare.lt(b.close, lo) && compare.gt(close1, lo);
      if (cfg.shb && crossAbove)
        s.barColors.push({ id: "barcolor0", time: t, color: YELLOW });
      if (cfg.shb && crossBelow)
        s.barColors.push({ id: "barcolor1", time: t, color: YELLOW });
      if (cfg.sbh && crossAbove)
        s.bgColors.push({ id: "bgcolor0", time: t, color: bgUp });
      if (cfg.sbh && crossBelow)
        s.bgColors.push({ id: "bgcolor1", time: t, color: bgDown });
      s.plot0[i] = { time: t, value: cfg.pc && hiOn ? hi : NaN };
      s.plot1[i] = { time: t, value: cfg.pc && loOn ? lo : NaN };
      if (cfg.pt && hiOn)
        s.markers.push({ id: "shape0", time: t, position: "aboveBar", shape: "triangleDown", color: FUCHSIA });
      if (cfg.pt && loOn)
        s.markers.push({ id: "shape1", time: t, position: "belowBar", shape: "triangleUp", color: LIME });
      if (cfg.pttb && hiOn)
        s.markers.push({ id: "shape2", time: t, position: "top", shape: "triangleDown", color: RED });
      if (cfg.pttb && loOn)
        s.markers.push({ id: "shape3", time: t, position: "bottom", shape: "triangleUp", color: LIME });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        bgColors: s.bgColors.slice()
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
var CMGannSwing = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CMGannSwing,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
