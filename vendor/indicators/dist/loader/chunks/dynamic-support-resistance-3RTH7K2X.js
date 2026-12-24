import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/dynamic-support-resistance.ts
import { color, taStep } from "oakscriptjs";
var defaultInputs = {
  emaMainLength: 200,
  emaDSR1Length: 50,
  emaDSR2Length: 20
};
var inputConfig = [
  { id: "emaMainLength", type: "int", title: "Longterm EMA Length", defval: 200, min: 1 },
  { id: "emaDSR1Length", type: "int", title: "DSR 1 EMA Length", defval: 50, min: 1 },
  { id: "emaDSR2Length", type: "int", title: "DSR 2 EMA Length", defval: 20, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Plot", color: "transparent", lineWidth: 1 },
  { id: "plot1", title: "Plot", color: "transparent", lineWidth: 1 },
  { id: "plot2", title: "Plot", color: color.red, lineWidth: 2 },
  { id: "plot3", title: "Plot", color: color.green, lineWidth: 2 }
];
var metadata = {
  title: "Dynamic Support & Resistance",
  shortTitle: "DSR",
  overlay: true
};
function study(inputs) {
  const { emaMainLength, emaDSR1Length, emaDSR2Length } = { ...defaultInputs, ...inputs };
  const bearFillColor = String(color.new(color.red, 75));
  const bullFillColor = String(color.new(color.lime, 75));
  return {
    init() {
      const e200 = taStep.ema(emaMainLength);
      const e50 = taStep.ema(emaDSR1Length);
      const e20 = taStep.ema(emaDSR2Length);
      const s = {
        e200,
        e50,
        e20,
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        bearFill: [],
        bullFill: [],
        steps: [e200, e50, e20],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1, s.plot2, s.plot3, s.bearFill, s.bullFill];
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      const close = bars[i].close;
      const ema200 = s.e200.step(close);
      const ema50 = s.e50.step(close);
      const ema20 = s.e20.step(close);
      const bearTrend = ema200 > ema50 && ema50 > ema20;
      const bullTrend = ema200 < ema50 && ema50 < ema20;
      s.plot0[i] = { time: t, value: ema20 };
      s.plot1[i] = { time: t, value: ema50 };
      s.plot2[i] = { time: t, value: ema200, color: bearTrend ? color.red : "transparent" };
      s.plot3[i] = { time: t, value: ema200, color: bullTrend ? color.green : "transparent" };
      s.bearFill[i] = bearTrend ? bearFillColor : "transparent";
      s.bullFill[i] = bullTrend ? bullFillColor : "transparent";
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice() },
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { color: bearFillColor }, colors: s.bearFill.slice() },
          { plot1: "plot0", plot2: "plot1", options: { color: bullFillColor }, colors: s.bullFill.slice() }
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
var DynamicSupportResistance = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  DynamicSupportResistance,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
