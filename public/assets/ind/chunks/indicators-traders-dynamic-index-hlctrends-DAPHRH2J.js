import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/indicators-traders-dynamic-index-hlctrends.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  lengthrsi: 13,
  lengthband: 34,
  lengthrsipl: 2,
  lengthtradesl: 7
};
var inputConfig = [
  { id: "lengthrsi", type: "int", title: "lengthrsi", defval: 13 },
  { id: "lengthband", type: "int", title: "lengthband", defval: 34 },
  { id: "lengthrsipl", type: "int", title: "lengthrsipl", defval: 2 },
  { id: "lengthtradesl", type: "int", title: "lengthtradesl", defval: 7 }
];
var V1 = (hex) => String(color.new(hex, 35));
var BLUE = V1("#0000FF");
var ORANGE = V1("#FF7F00");
var GREEN = V1("#008000");
var RED = V1("#FF0000");
var LEVEL = "#787B86";
var plotConfig = [
  { id: "plot0", title: "Upper Band", color: BLUE, lineWidth: 1 },
  { id: "plot1", title: "Lower Band", color: BLUE, lineWidth: 1 },
  { id: "plot2", title: "Middle Band", color: ORANGE, lineWidth: 2 },
  { id: "plot3", title: "RSI Price Line", color: GREEN, lineWidth: 2 },
  { id: "plot4", title: "Trade Signal Line", color: RED, lineWidth: 2 }
];
var hlineConfig = [
  { id: "hline_0", price: 32, title: "Level", color: LEVEL, linestyle: "dashed", linewidth: 1 },
  { id: "hline_1", price: 68, title: "Level", color: LEVEL, linestyle: "dashed", linewidth: 1 }
];
var FILL_UPPER = String(color.new("#FF0000", 90));
var FILL_LOWER = String(color.new("#008000", 90));
var fillConfig = [
  { id: "fill_0", plot1: "plot0", plot2: "plot2", color: FILL_UPPER, title: "Plots Background" },
  { id: "fill_1", plot1: "plot2", plot2: "plot1", color: FILL_LOWER, title: "Plots Background" }
];
var metadata = {
  title: "Traders Dynamic Index [LazyBear]",
  shortTitle: "TDI_LB",
  overlay: false
};
var num = (v) => v === null || v === void 0 ? NaN : v;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const rsi = taStep.rsi(cfg.lengthrsi);
      const ma = new WindowSma(cfg.lengthband);
      const sd = new WindowStdev(cfg.lengthband);
      const mab = new WindowSma(cfg.lengthrsipl);
      const mbb = new WindowSma(cfg.lengthtradesl);
      const s = {
        rsi,
        ma,
        sd,
        mab,
        mbb,
        plots: [[], [], [], [], []],
        steps: [rsi, ma, sd, mab, mbb],
        vars: {},
        lists: [],
        series: []
      };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const r = num(s.rsi.step(bars[i].close));
      const ma = num(s.ma.step(r));
      const sd = num(s.sd.step(r));
      const up = ma + 1.6185 * sd;
      const dn = ma - 1.6185 * sd;
      const mid = (up + dn) / 2;
      const mab = num(s.mab.step(r));
      const mbb = num(s.mbb.step(r));
      const p = s.plots;
      p[0][i] = { time, value: up };
      p[1][i] = { time, value: dn };
      p[2][i] = { time, value: mid };
      p[3][i] = { time, value: mab };
      p[4][i] = { time, value: mbb };
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice(), plot4: p[4].slice() },
        hlines: [
          { value: 32, options: { title: "Level", color: LEVEL, linestyle: "dashed", linewidth: 1 } },
          { value: 68, options: { title: "Level", color: LEVEL, linestyle: "dashed", linewidth: 1 } }
        ],
        fills: [
          { plot1: "plot0", plot2: "plot2", options: { color: FILL_UPPER, title: "Plots Background" } },
          { plot1: "plot2", plot2: "plot1", options: { color: FILL_LOWER, title: "Plots Background" } }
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
var IndicatorsTradersDynamicIndexHlctrends = {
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
  IndicatorsTradersDynamicIndexHlctrends,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
