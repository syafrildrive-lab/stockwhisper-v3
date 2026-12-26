import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cm-rsi-2-lower.ts
import { taStep, color, compare } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var LIME = "#00FF00";
var RED = "#FF0000";
var SILVER = "#C0C0C0";
var AQUA = "#00FFFF";
var plotConfig = [
  { id: "plot0", title: "RSI", color: SILVER, lineWidth: 4, palette: [LIME, RED, SILVER] },
  { id: "plot1", title: "Upper Line 100", color: AQUA, lineWidth: 3 },
  { id: "plot2", title: "Lower Line 0", color: AQUA, lineWidth: 3 },
  { id: "plot3", title: "Upper Line 90", color: AQUA, lineWidth: 3 },
  { id: "plot4", title: "Lower Line 10", color: AQUA, lineWidth: 3 }
];
var metadata = {
  title: "_CM_RSI_2_Strat_Low",
  shortTitle: "_CM_RSI_2_Strategy_Lower",
  overlay: false
};
function study() {
  return {
    init() {
      const s = {
        change: taStep.change(),
        up: taStep.rma(2),
        down: taStep.rma(2),
        ma5: new WindowSma(5),
        ma200: new WindowSma(200),
        plot0: [],
        levels: [[], [], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.change, s.up, s.down, s.ma5, s.ma200];
      s.series = [s.plot0, ...s.levels];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const c = b.close;
      const ch = s.change.step(c);
      const u = s.up.step(Number.isNaN(ch) ? NaN : Math.max(ch, 0));
      const d = s.down.step(Number.isNaN(ch) ? NaN : -Math.min(ch, 0));
      const rsi = compare.eq(d, 0) ? 100 : compare.eq(u, 0) ? 0 : 100 - 100 / (1 + u / d);
      const ma5 = s.ma5.step(c);
      const ma200 = s.ma200.step(c);
      const col = compare.gt(c, ma200) && compare.lt(c, ma5) && compare.lt(rsi, 10) ? LIME : compare.lt(c, ma200) && compare.gt(c, ma5) && compare.gt(rsi, 90) ? RED : SILVER;
      s.plot0[i] = { time: b.time, value: rsi, color: col };
      [100, 0, 90, 10].forEach((v, k) => {
        s.levels[k][i] = { time: b.time, value: v };
      });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.levels[0].slice(), plot2: s.levels[1].slice(), plot3: s.levels[2].slice(), plot4: s.levels[3].slice() },
        // fill(band1, band0, color=silver, transp=90)
        fills: [
          { plot1: "plot3", plot2: "plot4", options: { title: "Plots Background", color: String(color.new(SILVER, 90)) } }
        ]
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var CMRSI2Lower = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CMRSI2Lower,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
