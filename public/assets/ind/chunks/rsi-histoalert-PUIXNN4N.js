import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-histoalert.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  rsiLen: 13,
  buyAlertLevel: -10,
  sellAlertLevel: 10,
  rsiHistoModify: 1.5
};
var inputConfig = [
  { id: "rsiLen", type: "int", title: "RSIPeriod", defval: 13, min: 1 },
  { id: "buyAlertLevel", type: "int", title: "BuyAlertLevel", defval: -10 },
  { id: "sellAlertLevel", type: "int", title: "SellAlertLevel", defval: 10 },
  { id: "rsiHistoModify", type: "float", title: "RSIHistoModify", defval: 1.5 }
];
var GREEN = "#008000";
var RED = "#FF0000";
var BLUE = "#0000FF";
var PURPLE = "#800080";
var BLACK = "#000000";
var plotConfig = [
  { id: "plot0", title: "RSI HistoAlert", color: BLUE, lineWidth: 1 },
  { id: "plot1", title: "Histogram", color: GREEN, lineWidth: 1, style: "histogram" }
];
var hlineConfig = [
  { id: "hline0", price: 0, title: "Level", color: PURPLE, linestyle: "solid" },
  { id: "hline1", price: -10, title: "Level", color: GREEN, linestyle: "dashed" },
  { id: "hline2", price: 10, title: "Level", color: RED, linestyle: "dashed" }
];
var metadata = {
  title: "RSI HistoAlert Strategy",
  shortTitle: "RSI HistoAlert Strategy",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const rsi = taStep.rsi(cfg.rsiLen);
      const s = { rsi, plot0: [], plot1: [], barColors: [], steps: [rsi], vars: { pos: 0 }, lists: [], series: [] };
      s.series = [s.plot0, s.plot1, s.barColors];
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      const v = s.rsi.step(bars[i].close);
      const r = v == null || isNaN(v) ? NaN : (v - 50) * cfg.rsiHistoModify;
      const hColor = ge(r, 0) ? GREEN : lt(r, 0) ? RED : BLACK;
      const pos = gt(r, cfg.buyAlertLevel) ? 1 : lt(r, cfg.sellAlertLevel) ? -1 : s.vars.pos;
      s.vars.pos = pos;
      s.barColors[i] = { id: "barcolor0", time: t, color: pos === -1 ? RED : pos === 1 ? GREEN : BLUE };
      s.plot0[i] = { time: t, value: r };
      s.plot1[i] = { time: t, value: r, color: hColor };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: [
          // hline(0, color=purple, linestyle=line)
          { id: "hline0", value: 0, options: { title: "Level", color: PURPLE, linestyle: "solid" } },
          // hline(BuyAlertLevel, color=green, linestyle=dashed)
          { id: "hline1", value: cfg.buyAlertLevel, options: { title: "Level", color: GREEN, linestyle: "dashed" } },
          // hline(SellAlertLevel, color=red, linestyle=dashed)
          { id: "hline2", value: cfg.sellAlertLevel, options: { title: "Level", color: RED, linestyle: "dashed" } }
        ],
        barColors: s.barColors.slice()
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
var RSIHistoAlert = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, hlineConfig };
export {
  RSIHistoAlert,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
