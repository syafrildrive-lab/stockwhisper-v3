import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/dynamic-trend-bands.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 40,
  src: "close",
  multi: 2,
  bandSize: 2,
  colUp: "#20bfaf",
  colMid: "#aeaeae",
  colDn: "#c12176",
  barsCol: false,
  fill: true
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 40, min: 11 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "multi", type: "float", title: "Distance", defval: 2, step: 0.1 },
  { id: "bandSize", type: "int", title: "Size", defval: 2, min: 2, max: 8 },
  { id: "colUp", type: "color", title: "Up Color", defval: "#20bfaf" },
  { id: "colMid", type: "color", title: "Middle Color", defval: "#aeaeae" },
  { id: "colDn", type: "color", title: "Down Color", defval: "#c12176" },
  { id: "barsCol", type: "bool", title: "Momentum Shift", defval: false },
  { id: "fill", type: "bool", title: "Fill Color", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Double HMA", color: "#aeaeae", lineWidth: 1 },
  { id: "plot1", title: "Lower Band 1", color: "#20bfaf", lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "Lower Band 2", color: "#20bfaf", lineWidth: 1, style: "linebr" },
  { id: "plot3", title: "Upper Band 1", color: "#c12176", lineWidth: 1, style: "linebr" },
  { id: "plot4", title: "Upper Band 2", color: "#c12176", lineWidth: 1, style: "linebr" },
  { id: "plot5", title: "Upper Bands Middle line", color: "#c12176", lineWidth: 1, style: "linebr" },
  { id: "plot6", title: "Lower Bands Middle line", color: "#20bfaf", lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "Dynamic Trend Bands [ChartPrime]",
  shortTitle: "Dynamic Trend Bands",
  overlay: true
};
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > 1e-10);
var le = (a, b) => ge(b, a);
var gt = (a, b) => a - b > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const bs = cfg.bandSize;
  const at = (a, j) => j >= 0 ? a[j] : NaN;
  const mid = bs - Math.trunc(bs / 2);
  return {
    init() {
      const hma1 = taStep.hma(cfg.length - 10);
      const hma2 = taStep.hma(cfg.length);
      const atr = taStep.atr(100);
      const s = {
        hma1,
        hma2,
        atr,
        upper: [],
        lower: [],
        lowerBand: [],
        lowerBand1: [],
        upperBand: [],
        upperBand1: [],
        plots: [[], [], [], [], [], [], []],
        barColors: [],
        steps: [hma1, hma2, atr],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = [s.upper, s.lower, s.lowerBand, s.lowerBand1, s.upperBand, s.upperBand1, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const base = s.hma2.step(s.hma1.step(b.close));
      const atr = s.atr.step(b.high, b.low, b.close);
      const upper = base + atr * cfg.multi;
      const lower = base - atr * cfg.multi;
      s.upper[i] = upper;
      s.lower[i] = lower;
      const lb = at(s.lower, i - bs);
      const lowOk = ge(lower, lb);
      const lowerBand = lowOk ? lb : NaN;
      const lowerBand1 = lowOk ? lower : NaN;
      const ub = at(s.upper, i - bs);
      const upOk = le(upper, ub);
      const upperBand = upOk ? ub : NaN;
      const upperBand1 = upOk ? upper : NaN;
      s.lowerBand[i] = lowerBand;
      s.lowerBand1[i] = lowerBand1;
      s.upperBand[i] = upperBand;
      s.upperBand1[i] = upperBand1;
      const time = b.time;
      const p = s.plots;
      p[0][i] = { time, value: base, color: cfg.colMid };
      p[1][i] = { time, value: lowerBand1, color: cfg.colUp };
      p[2][i] = { time, value: lowerBand, color: cfg.colUp };
      p[3][i] = { time, value: upperBand, color: cfg.colDn };
      p[4][i] = { time, value: upperBand1, color: cfg.colDn };
      p[5][i] = { time, value: at(s.upperBand1, i - mid), color: cfg.colDn };
      p[6][i] = { time, value: at(s.lowerBand1, i - mid), color: cfg.colUp };
      let c = "#ff980000";
      if (le(upperBand1, at(s.upperBand1, i - 2)) && gt(b.high, upperBand))
        c = color.orange;
      else if (ge(lowerBand, at(s.lowerBand, i - 2)) && gt(lowerBand, b.low))
        c = color.orange;
      if (cfg.barsCol)
        s.barColors.push({ time, color: c });
    },
    result(s, bars) {
      const n = bars.length;
      const colUp1 = String(color.new(cfg.colUp, 50));
      const colDn1 = String(color.new(cfg.colDn, 50));
      const p = s.plots;
      let fills = [];
      if (cfg.fill) {
        const upFill = new Array(n).fill(colUp1);
        const dnFill = new Array(n).fill(colDn1);
        fills = [
          { plot1: "plot2", plot2: "plot1", gradient: { topValue: s.lowerBand1.slice(), bottomValue: s.lowerBand.slice(), topColor: upFill, bottomColor: upFill } },
          { plot1: "plot4", plot2: "plot3", gradient: { topValue: s.upperBand.slice(), bottomValue: s.upperBand1.slice(), topColor: dnFill, bottomColor: dnFill } }
        ];
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice(),
          plot5: p[5].slice(),
          plot6: p[6].slice()
        },
        fills,
        markers: [],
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
var DynamicTrendBands = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  DynamicTrendBands,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
