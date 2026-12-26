import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ema-enveloper.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  src: "close"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 20, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "EMA", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "Upper", color: "#FF6D00", lineWidth: 1 },
  { id: "plot2", title: "Lower", color: "#FF6D00", lineWidth: 1 }
];
var metadata = {
  title: "EMA Enveloper",
  shortTitle: "EMAE",
  overlay: true
};
function study(inputs) {
  const { length, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const e = taStep.ema(length);
      const eu = taStep.ema(length);
      const el = taStep.ema(length);
      const s = {
        e,
        eu,
        el,
        plot0: [],
        plot1: [],
        plot2: [],
        fillColors: [],
        bgColors: [],
        steps: [e, eu, el],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.bgColors];
      s.series = [s.plot0, s.plot1, s.plot2, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = s.e.step(value(b));
      const upper = s.eu.step(b.high);
      const lower = s.el.step(b.low);
      s.plot0[i] = { time, value: i < length ? NaN : v ?? NaN };
      s.plot1[i] = { time, value: i < length ? NaN : upper ?? NaN };
      s.plot2[i] = { time, value: i < length ? NaN : lower ?? NaN };
      s.fillColors[i] = i < length ? "transparent" : "#2962FF20";
      if (i < length)
        return;
      const up = upper ?? NaN;
      const lo = lower ?? NaN;
      if (isNaN(up) || isNaN(lo))
        return;
      const h = b.high;
      const l = b.low;
      const bullF = h > up && l > lo;
      const bearF = h < up && l < lo;
      if (bullF) {
        const color = l > up ? "rgba(0,230,118,0.1)" : "rgba(38,166,154,0.1)";
        s.bgColors.push({ time, color });
      } else if (bearF) {
        const color = h < lo ? "rgba(239,83,80,0.1)" : "rgba(255,152,0,0.1)";
        s.bgColors.push({ time, color });
      } else {
        s.bgColors.push({ time, color: "rgba(33,150,243,0.1)" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plot2": s.plot2.slice() },
        fills: [{ plot1: "plot1", plot2: "plot2", colors: s.fillColors.slice() }],
        bgColors: s.bgColors.slice()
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
var EMAEnveloper = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  EMAEnveloper,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
