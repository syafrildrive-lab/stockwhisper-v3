import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/predictive-channels.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  factor: 5,
  slope: 50
};
var inputConfig = [
  { id: "factor", type: "float", title: "Factor", defval: 5, min: 0, step: 0.1 },
  { id: "slope", type: "float", title: "Slope", defval: 50, min: 0, step: 1 }
];
var plotConfig = [
  { id: "close", title: "Close", color: "transparent", lineWidth: 0, display: "none" },
  { id: "r2", title: "Upper Resistance", color: "#f23645", lineWidth: 1 },
  { id: "r1", title: "Lower Resistance", color: "rgba(242,54,69,0.5)", lineWidth: 1 },
  { id: "avg", title: "Average", color: "#787B86", lineWidth: 1 },
  { id: "s1", title: "Upper Support", color: "rgba(8,153,129,0.5)", lineWidth: 1 },
  { id: "s2", title: "Lower Support", color: "#089981", lineWidth: 1 }
];
var metadata = {
  title: "Predictive Channels",
  shortTitle: "PC",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const mult = cfg.factor;
  const slopeVal = cfg.slope * mult;
  const areaBull = "rgba(8,153,129,0.2)";
  const areaBear = "rgba(242,54,69,0.2)";
  const bgTransparent = "#00000000";
  return {
    init() {
      const atr = taStep.atr(200);
      const s = {
        atr,
        closePlot: [],
        r2: [],
        r1: [],
        avg: [],
        s1: [],
        s2: [],
        r2Arr: [],
        s2Arr: [],
        topColor: [],
        bottomColor: [],
        steps: [atr],
        // State variables matching Pine's var declarations (pc_avg = the first close)
        vars: { pcAvg: NaN, os: 1, holdAtr: 0 },
        lists: [],
        series: []
      };
      s.series = [s.closePlot, s.r2, s.r1, s.avg, s.s1, s.s2, s.r2Arr, s.s2Arr, s.topColor, s.bottomColor];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const close = b.close;
      if (i === 0)
        v.pcAvg = close;
      const prevAvg = v.pcAvg;
      const atrRaw = s.atr.step(b.high, b.low, b.close);
      const atr = (atrRaw === void 0 || Number.isNaN(atrRaw) ? 0 : atrRaw) * mult;
      let pcAvg = v.pcAvg;
      if (Math.abs(close - pcAvg) > atr) {
        pcAvg = close;
      } else {
        pcAvg = pcAvg + v.os * v.holdAtr / (slopeVal === 0 ? 1 : slopeVal);
      }
      if (pcAvg === close) {
        v.holdAtr = atr / 2;
      }
      const holdAtr = v.holdAtr;
      if (i > 0) {
        if (pcAvg > prevAvg)
          v.os = 1;
        else if (pcAvg < prevAvg)
          v.os = -1;
      }
      v.pcAvg = pcAvg;
      const reset = close === pcAvg;
      const point = (value) => reset ? { time: b.time, value, color: "transparent" } : { time: b.time, value };
      const r2 = pcAvg + holdAtr;
      const s2 = pcAvg - holdAtr;
      s.r2[i] = point(r2);
      s.r1[i] = point(pcAvg + holdAtr / 2);
      s.avg[i] = point(pcAvg);
      s.s1[i] = point(pcAvg - holdAtr / 2);
      s.s2[i] = point(s2);
      s.closePlot[i] = { time: b.time, value: close };
      s.r2Arr[i] = r2;
      s.s2Arr[i] = s2;
      s.topColor[i] = close > pcAvg ? areaBull : bgTransparent;
      s.bottomColor[i] = close < pcAvg ? areaBear : bgTransparent;
    },
    result(s) {
      const gradient = {
        topValue: s.r2Arr.slice(),
        bottomValue: s.s2Arr.slice(),
        topColor: s.topColor.slice(),
        bottomColor: s.bottomColor.slice()
      };
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          close: s.closePlot.slice(),
          r2: s.r2.slice(),
          r1: s.r1.slice(),
          avg: s.avg.slice(),
          s1: s.s1.slice(),
          s2: s.s2.slice()
        },
        fills: [
          { plot1: "close", plot2: "avg", gradient }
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
var PredictiveChannels = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  PredictiveChannels,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
