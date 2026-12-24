import {
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/automated-z-scoring.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 3e3,
  src: "close"
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 3e3 },
  { id: "src", type: "source", title: "src", defval: "close" }
];
var BULL = color.rgb(49, 132, 228);
var BEAR = color.rgb(132, 3, 158);
var plotConfig = [
  { id: "plot0", title: "Z-Score", color: BULL, lineWidth: 3 },
  { id: "plot1", title: "Zero", color: BULL, lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Automated Z-scoring - [JTCAPITAL]",
  shortTitle: "Automated Z-scoring - [JTCAPITAL]",
  overlay: false
};
var gt = (a, b) => a - b > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const source = barSource(cfg.src);
  const value = (z) => Number.isFinite(z) ? z : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const stdev = new WindowStdev(cfg.length);
      const sma = new WindowSma(cfg.length);
      const s = {
        stdev,
        sma,
        zValue: [],
        lineColor: [],
        plot0: [],
        plot1: [],
        steps: [stdev, sma],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.zValue, s.lineColor, s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = source(b);
      const stdev = s.stdev.step(v);
      const mean = s.sma.step(v);
      const zscore = (v - mean) / stdev;
      const lineColor = gt(zscore, 0) ? BULL : BEAR;
      s.zValue[i] = value(zscore);
      s.lineColor[i] = lineColor;
      s.plot0[i] = { time: b.time, value: value(zscore), color: lineColor };
      s.plot1[i] = { time: b.time, value: 0, color: lineColor };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        fills: [
          // fill(plot1, plot12, top_value = zscore, bottom_value = 0, top_color = lineColor,
          //      bottom_color = color.new(color.black, 100))
          {
            plot1: "plot0",
            plot2: "plot1",
            options: { title: "Z-Score Fill" },
            gradient: {
              topValue: s.zValue.slice(),
              bottomValue: new Array(n).fill(0),
              topColor: s.lineColor.slice(),
              bottomColor: new Array(n).fill(String(color.new(color.black, 100)))
            }
          }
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
var AutomatedZScoring = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AutomatedZScoring,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
