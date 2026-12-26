import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/atr-stop-loss-finder.ts
import {
  taStep,
  str,
  color
} from "oakscriptjs";
var BLUE = "#2196F3";
var TEAL = "#00897B";
var RED = "#FF5252";
var defaultInputs = {
  length: 14,
  smoothing: "RMA",
  m: 1.5,
  src1: "high",
  src2: "low",
  pline: true,
  col1: BLUE,
  col2: TEAL,
  col3: RED,
  collong: TEAL,
  colshort: RED
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 14, min: 1 },
  { id: "smoothing", type: "string", title: "Smoothing", defval: "RMA", options: ["RMA", "SMA", "EMA", "WMA"] },
  { id: "m", type: "float", title: "Multiplier", defval: 1.5 },
  { id: "src1", type: "source", title: "src1", defval: "high" },
  { id: "src2", type: "source", title: "src2", defval: "low" },
  { id: "pline", type: "bool", title: "Show Price Lines", defval: true },
  { id: "col1", type: "color", title: "ATR Text Color", defval: BLUE },
  { id: "col2", type: "color", title: "Low Text Color", defval: TEAL, inline: "1" },
  { id: "col3", type: "color", title: "High Text Color", defval: RED, inline: "2" },
  { id: "collong", type: "color", title: "Low Line Color", defval: TEAL, inline: "1" },
  { id: "colshort", type: "color", title: "High Line Color", defval: RED, inline: "2" }
];
var plotConfig = [
  { id: "plot0", title: "ATR Short Stop Loss", color: String(color.new(RED, 20)), lineWidth: 1 },
  { id: "plot1", title: "ATR Long Stop Loss", color: String(color.new(TEAL, 20)), lineWidth: 1 }
];
var metadata = {
  title: "Average True Range Stop Loss Finder",
  shortTitle: "ATR",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value1 = barSource(cfg.src1);
  const value2 = barSource(cfg.src2);
  const shortColor = String(color.new(cfg.colshort, 20));
  const longColor = String(color.new(cfg.collong, 20));
  const maStep = () => {
    switch (cfg.smoothing) {
      case "RMA":
        return taStep.rma(cfg.length);
      case "SMA":
        return new WindowSma(cfg.length);
      case "EMA":
        return taStep.ema(cfg.length);
      default: {
        const m = taStep.wma();
        return { step: (v) => m.step(v, cfg.length), commit: () => m.commit() };
      }
    }
  };
  return {
    fullRunReason: () => isBarSource(cfg.src1) && isBarSource(cfg.src2) ? null : "source of another study",
    init() {
      const tr = taStep.tr(true);
      const ma = maStep();
      const s = {
        tr,
        ma,
        a: [],
        x: [],
        x2: [],
        shortData: [],
        longData: [],
        steps: [tr, ma],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.a, s.x, s.x2, s.shortData, s.longData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const ma = s.ma.step(s.tr.step(b.high, b.low, b.close));
      const a = ma * cfg.m;
      const x = a + value1(b);
      const x2 = value2(b) - a;
      s.a[i] = a;
      s.x[i] = x;
      s.x2[i] = x2;
      s.shortData[i] = { time: b.time, value: x, color: shortColor };
      s.longData[i] = { time: b.time, value: x2, color: longColor };
    },
    result(s, bars) {
      const n = bars.length;
      const tables = [];
      if (n > 0) {
        const cell = (column, value, label, textColor) => ({ column, row: 0, text: label + str.tostring(value, "#.#"), textColor });
        tables.push({
          position: "bottom_center",
          columns: 3,
          rows: 1,
          borderWidth: 3,
          cells: [
            cell(0, s.a[n - 1], "ATR: ", cfg.col1),
            // table.cell_set_text_color(Table, 1, 0, color.new(col3, 0)) and (Table, 2, 0, color.new(col2, 0))
            cell(1, s.x[n - 1], "H: ", String(color.new(cfg.col3, 0))),
            cell(2, s.x2[n - 1], "L: ", String(color.new(cfg.col2, 0)))
          ]
        });
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.shortData.slice(), plot1: s.longData.slice() },
        tables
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
var AtrStopLossFinder = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AtrStopLossFinder,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
