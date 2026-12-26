import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/al-po-s-arithmetic-mean.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  sumSource: "close",
  sumStyle: 1,
  sumWidth: 1
};
var inputConfig = [
  { id: "sumSource", type: "source", title: "Sum source", defval: "close" },
  { id: "sumStyle", type: "int", title: "Sum style", defval: 1, min: 0, max: 10, step: 1 },
  { id: "sumWidth", type: "int", title: "Sum width", defval: 1, min: 1, max: 4, step: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Bars above the arithmetic mean", color: color.green, lineWidth: 1, display: "status_line" },
  { id: "plot1", title: "Bars below the arithmetic mean", color: color.red, lineWidth: 1, display: "status_line" },
  { id: "plot2", title: "Bars above the arithmetic mean", color: color.green, lineWidth: 1, display: "data_window" },
  { id: "plot3", title: "Bars below the arithmetic mean", color: color.red, lineWidth: 1, display: "data_window" },
  { id: "plot4", title: "Nocachy Arithmetic Mean", color: color.purple, lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "Enhanced Arithmetic Mean by @nocachy",
  shortTitle: "EAM",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.sumSource);
  return {
    fullRunReason: () => isBarSource(cfg.sumSource) ? null : "source of another study",
    init() {
      const s = {
        above: [],
        below: [],
        points: [[], [], [], [], []],
        steps: [],
        vars: { sum: NaN },
        lists: [],
        series: []
      };
      s.series = [s.above, s.below, ...s.points];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const time = bar.time;
      const src = value(bar);
      const sum = i === 0 ? src : s.vars.sum + src;
      s.vars.sum = sum;
      const am = sum / (i + 1);
      let a = 0;
      let b = 0;
      if (lt(am, src)) {
        if (i === 0)
          a = 1;
        else {
          a = s.above[i - 1] + 1;
          b = s.below[i - 1];
        }
      } else if (gt(am, src)) {
        if (i === 0)
          b = 1;
        else {
          b = s.below[i - 1] + 1;
          a = s.above[i - 1];
        }
      }
      s.above[i] = a;
      s.below[i] = b;
      s.points[0][i] = { time, value: a, color: color.green };
      s.points[1][i] = { time, value: b, color: color.red };
      s.points[2][i] = { time, value: a, color: color.green };
      s.points[3][i] = { time, value: b, color: color.red };
      s.points[4][i] = { time, value: am, color: color.purple };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.points[0].slice(),
          plot1: s.points[1].slice(),
          plot2: s.points[2].slice(),
          plot3: s.points[3].slice(),
          plot4: s.points[4].slice()
        }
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
var AlPoSArithmeticMean = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AlPoSArithmeticMean,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
