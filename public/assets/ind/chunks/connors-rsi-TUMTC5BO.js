import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/connors-rsi.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  lenrsi: 3,
  lenupdown: 2,
  lenroc: 100
};
var inputConfig = [
  { id: "lenrsi", type: "int", title: "RSI Length", defval: 3 },
  { id: "lenupdown", type: "int", title: "UpDown Length", defval: 2 },
  { id: "lenroc", type: "int", title: "ROC Length", defval: 100 }
];
var plotConfig = [
  { id: "plot0", title: "CRSI", color: "#2962FF", lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_upper", price: 70, color: "#787B86", linestyle: "solid", title: "Upper Band" },
  { id: "hline_mid", price: 50, color: "#787B8680", linestyle: "solid", title: "Middle Band" },
  { id: "hline_lower", price: 30, color: "#787B86", linestyle: "solid", title: "Lower Band" }
];
var fillConfig = [
  { id: "fill_band", plot1: "hline_upper", plot2: "hline_lower", color: "#2962FF1A" }
];
var metadata = {
  title: "Connors RSI",
  shortTitle: "CRSI",
  overlay: false
};
function study(inputs) {
  const { lenrsi, lenupdown, lenroc } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = {
        rsi: taStep.rsi(lenrsi),
        udRsi: taStep.rsi(lenupdown),
        roc: taStep.roc(1),
        pr: taStep.percentrank(lenroc),
        crsiData: [],
        steps: [],
        vars: { ud: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.rsi, s.udRsi, s.roc, s.pr];
      s.series = [s.crsiData];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      let ud = 0;
      if (i > 0) {
        const prev = s.vars.ud;
        const c2 = bar.close;
        const cPrev = bars[i - 1].close;
        if (c2 === cPrev)
          ud = 0;
        else if (c2 > cPrev)
          ud = prev <= 0 ? 1 : prev + 1;
        else
          ud = prev >= 0 ? -1 : prev - 1;
      }
      s.vars.ud = ud;
      const a = s.rsi.step(bar.close);
      const b = s.udRsi.step(ud);
      const c = s.pr.step(s.roc.step(bar.close));
      const value = a != null && b != null && c != null ? (a + b + c) / 3 : NaN;
      s.crsiData[i] = { time: bar.time, value };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.crsiData.slice() }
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
var ConnorsRSI = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, hlineConfig, fillConfig };
export {
  ConnorsRSI,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
