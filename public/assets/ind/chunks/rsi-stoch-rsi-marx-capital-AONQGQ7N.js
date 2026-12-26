import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-stoch-rsi-marx-capital.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  srcRsi: "close",
  lenRsi: 14,
  rsiOB: 70,
  rsiOS: 30,
  smoothK: 3,
  smoothD: 3,
  lengthRSI: 14,
  lengthStoch: 14,
  srcStoch: "close",
  showExtra: true,
  styleInput: "Dotted",
  widthInput: 1,
  col1: color.gray,
  col2: color.gray,
  col3: color.gray
};
var inputConfig = [
  { id: "srcRsi", type: "source", title: "RSI Source", defval: "close" },
  { id: "lenRsi", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "rsiOB", type: "float", title: "RSI Overbought", defval: 70, step: 0.1 },
  { id: "rsiOS", type: "float", title: "RSI Oversold", defval: 30, step: 0.1 },
  { id: "smoothK", type: "int", title: "StochRSI Smooth K", defval: 3, min: 1 },
  { id: "smoothD", type: "int", title: "StochRSI Smooth D", defval: 3, min: 1 },
  { id: "lengthRSI", type: "int", title: "StochRSI RSI Length", defval: 14, min: 1 },
  { id: "lengthStoch", type: "int", title: "StochRSI Stoch Length", defval: 14, min: 1 },
  { id: "srcStoch", type: "source", title: "StochRSI Source", defval: "close" },
  { id: "showExtra", type: "bool", title: "Show extra levels", defval: true },
  { id: "styleInput", type: "string", title: "Line style", defval: "Dotted", options: ["Solid", "Dotted", "Dashed"] },
  { id: "widthInput", type: "int", title: "Line width", defval: 1, min: 1, max: 4 },
  { id: "col1", type: "color", title: "line 1 color", defval: color.gray },
  { id: "col2", type: "color", title: "line 2 color", defval: color.gray },
  { id: "col3", type: "color", title: "line 3 color", defval: color.gray }
];
var RSI_COLOR = String(color.rgb(54, 194, 250));
var HLINE_COLOR = "#787B86";
var RSI_ZONE = String(color.new(color.purple, 80));
var STOCH_ZONE = String(color.new(color.black, 100));
var plotConfig = [
  { id: "plot0", title: "RSI", color: RSI_COLOR, lineWidth: 2 },
  { id: "plot1", title: "%K", color: color.white, lineWidth: 1 },
  { id: "plot2", title: "%D", color: color.orange, lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_rsi_ob", price: 70, title: "RSI OB", color: HLINE_COLOR, linestyle: "solid" },
  { id: "hline_rsi_os", price: 30, title: "RSI OS", color: HLINE_COLOR, linestyle: "solid" },
  { id: "hline_stoch_ob", price: 80, title: "StochRSI OB", color: HLINE_COLOR, linestyle: "dashed" },
  { id: "hline_stoch_os", price: 20, title: "StochRSI OS", color: HLINE_COLOR, linestyle: "dashed" },
  { id: "hline_line1", price: 0, title: "line 1", color: color.gray, linestyle: "dotted", linewidth: 1 },
  { id: "hline_line2", price: 50, title: "line 2", color: color.gray, linestyle: "dotted", linewidth: 1 },
  { id: "hline_line3", price: 100, title: "line 3", color: color.gray, linestyle: "dotted", linewidth: 1 }
];
var fillConfig = [
  { id: "fill_rsi_zone", plot1: "hline_rsi_ob", plot2: "hline_rsi_os", color: RSI_ZONE, title: "RSI Zone" },
  { id: "fill_stoch_zone", plot1: "hline_stoch_ob", plot2: "hline_stoch_os", color: STOCH_ZONE, title: "StochRSI Zone" }
];
var metadata = {
  title: "RSI + STOCH RSI - Marx_Capital",
  shortTitle: "MARX RSI+STOCH-RSI",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const srcRsi = barSource(cfg.srcRsi);
  const srcStoch = barSource(cfg.srcStoch);
  return {
    fullRunReason: () => isBarSource(cfg.srcRsi) && isBarSource(cfg.srcStoch) ? null : "source of another study",
    init() {
      const rsi = taStep.rsi(cfg.lenRsi);
      const rsi1 = taStep.rsi(cfg.lengthRSI);
      const stoch = taStep.stoch(cfg.lengthStoch);
      const kSma = new WindowSma(cfg.smoothK);
      const dSma = new WindowSma(cfg.smoothD);
      const s = {
        rsi,
        rsi1,
        stoch,
        kSma,
        dSma,
        plot0: [],
        plot1: [],
        plot2: [],
        steps: [rsi, rsi1, stoch, kSma, dSma],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const rsiVal = s.rsi.step(srcRsi(b));
      const rsi1 = s.rsi1.step(srcStoch(b));
      const k = s.kSma.step(s.stoch.step(rsi1, rsi1, rsi1));
      const d = s.dSma.step(k);
      s.plot0[i] = { time, value: rsiVal ?? NaN, color: RSI_COLOR };
      s.plot1[i] = { time, value: k ?? NaN, color: color.white };
      s.plot2[i] = { time, value: d ?? NaN, color: color.orange };
    },
    result(s, bars) {
      const n = bars.length;
      const lvlStyle = cfg.styleInput === "Solid" ? "solid" : cfg.styleInput === "Dashed" ? "dashed" : "dotted";
      const extra = cfg.showExtra ? [
        { value: 0, options: { title: "line 1", color: cfg.col1, linestyle: lvlStyle, linewidth: cfg.widthInput } },
        { value: 50, options: { title: "line 2", color: cfg.col2, linestyle: lvlStyle, linewidth: cfg.widthInput } },
        { value: 100, options: { title: "line 3", color: cfg.col3, linestyle: lvlStyle, linewidth: cfg.widthInput } }
      ] : [];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines: [
          { value: cfg.rsiOB, options: { title: "RSI OB", color: HLINE_COLOR, linestyle: "solid" } },
          { value: cfg.rsiOS, options: { title: "RSI OS", color: HLINE_COLOR, linestyle: "solid" } },
          { value: 80, options: { title: "StochRSI OB", color: HLINE_COLOR, linestyle: "dashed" } },
          { value: 20, options: { title: "StochRSI OS", color: HLINE_COLOR, linestyle: "dashed" } },
          ...extra
        ],
        fills: [
          { plot1: "hline_rsi_ob", plot2: "hline_rsi_os", options: { title: "RSI Zone" }, colors: new Array(n).fill(RSI_ZONE) },
          { plot1: "hline_stoch_ob", plot2: "hline_stoch_os", options: { title: "StochRSI Zone" }, colors: new Array(n).fill(STOCH_ZONE) }
        ]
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
var RSIStochRSIMarxCapital = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig
};
export {
  RSIStochRSIMarxCapital,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
