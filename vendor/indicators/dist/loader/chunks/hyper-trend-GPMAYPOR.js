import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/hyper-trend.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  mult: 5,
  slope: 14,
  widthPct: 80
};
var inputConfig = [
  { id: "mult", type: "float", title: "Multiplicative Factor", defval: 5, min: 0, step: 0.5 },
  { id: "slope", type: "float", title: "Slope", defval: 14, min: 0, step: 1 },
  { id: "widthPct", type: "float", title: "Width %", defval: 80, min: 0, max: 100, step: 1 }
];
var plotConfig = [
  { id: "upper", title: "Upper", color: "transparent", lineWidth: 1 },
  { id: "avg", title: "Average", color: "#26A69A", lineWidth: 2 },
  { id: "lower", title: "Lower", color: "transparent", lineWidth: 1 }
];
var metadata = {
  title: "HyperTrend [LuxAlgo]",
  shortTitle: "HyperTrend",
  overlay: true
};
function study(inputs) {
  const { mult, slope, widthPct } = { ...defaultInputs, ...inputs };
  const width = widthPct / 100;
  const warmup = 200;
  const bullCss = "#26A69A";
  const bearCss = "#EF5350";
  return {
    init() {
      const atr = taStep.atr(200);
      const s = {
        atr,
        upper: [],
        avg: [],
        lower: [],
        flip: [],
        plotUpper: [],
        plotAvg: [],
        plotLower: [],
        steps: [atr],
        vars: { avg: NaN, os: 1, hold: 0 },
        lists: [],
        series: []
      };
      s.series = [s.upper, s.avg, s.lower, s.flip, s.plotUpper, s.plotAvg, s.plotLower];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const close = b.close;
      const atr = (s.atr.step(b.high, b.low, b.close) ?? 0) * mult;
      const prevAvg = i > 0 ? v.avg : close;
      const prevOs = i > 0 ? v.os : 1;
      const prevHold = i > 0 ? v.hold : 0;
      let avg;
      if (Math.abs(close - prevAvg) > atr) {
        avg = (close + prevAvg) / 2;
      } else {
        avg = prevAvg + prevOs * (prevHold / mult / slope);
      }
      const os = avg > prevAvg ? 1 : avg < prevAvg ? -1 : prevOs;
      const hold = os !== prevOs ? atr : prevHold;
      v.avg = avg;
      v.os = os;
      v.hold = hold;
      const upper = avg + width * hold;
      const lower = avg - width * hold;
      const flip = i > 0 && os !== prevOs;
      s.upper[i] = upper;
      s.avg[i] = avg;
      s.lower[i] = lower;
      s.flip[i] = flip;
      const time = b.time;
      s.plotUpper[i] = { time, value: i < warmup ? NaN : upper };
      s.plotAvg[i] = { time, value: i < warmup ? NaN : flip ? NaN : avg, color: os === 1 ? bullCss : bearCss };
      s.plotLower[i] = { time, value: i < warmup ? NaN : lower };
    },
    result(s) {
      const upperCss = "#FF52524C";
      const lowerCss = "#00897B4C";
      const bgTransparent = "#00000000";
      const colorWhen = (c) => s.flip.map((f) => f ? null : c);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "upper": s.plotUpper.slice(), "avg": s.plotAvg.slice(), "lower": s.plotLower.slice() },
        fills: [
          // fill(plot_upper, plot_avg, top_color, bottom_color, top_value = upper, bottom_value = avg)
          {
            plot1: "upper",
            plot2: "avg",
            gradient: { topValue: s.upper.slice(), bottomValue: s.avg.slice(), topColor: colorWhen(upperCss), bottomColor: colorWhen(bgTransparent) }
          },
          // fill(plot_avg, plot_lower, top_color, bottom_color, top_value = avg, bottom_value = lower)
          {
            plot1: "avg",
            plot2: "lower",
            gradient: { topValue: s.avg.slice(), bottomValue: s.lower.slice(), topColor: colorWhen(bgTransparent), bottomColor: colorWhen(lowerCss) }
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
var HyperTrend = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  HyperTrend,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
