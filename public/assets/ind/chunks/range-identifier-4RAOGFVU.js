import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/range-identifier.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  emaLength: 34
};
var inputConfig = [
  { id: "emaLength", type: "int", title: "EMA Length", defval: 34, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Upper", color: "#26A69A", lineWidth: 2 },
  { id: "plot1", title: "Lower", color: "#EF5350", lineWidth: 2 },
  { id: "plot2", title: "Midline", color: "#787B86", lineWidth: 1 },
  { id: "plot3", title: "EMA", color: "#000000", lineWidth: 2 }
];
var metadata = {
  title: "Range Identifier",
  shortTitle: "RangeID",
  overlay: true
};
function study(inputs) {
  const { emaLength } = { ...defaultInputs, ...inputs };
  const warmup = emaLength;
  return {
    init() {
      const ema = taStep.ema(emaLength);
      const s = {
        ema,
        rangeUp: [],
        rangeDn: [],
        plots: [[], [], [], []],
        fillUpColors: [],
        fillDownColors: [],
        steps: [ema],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.rangeUp, s.rangeDn, ...s.plots, s.fillUpColors, s.fillDownColors];
      return s;
    },
    bar(s, i, bars) {
      const { rangeUp, rangeDn } = s;
      const high = bars[i].high;
      const low = bars[i].low;
      const close = bars[i].close;
      const emaV = s.ema.step(close);
      if (i === 0) {
        rangeUp[i] = high;
        rangeDn[i] = low;
      } else {
        const prevUp = rangeUp[i - 1];
        const prevDn = rangeDn[i - 1];
        if (close >= prevDn && close <= prevUp) {
          rangeUp[i] = Math.max(prevUp, high);
          rangeDn[i] = Math.min(prevDn, low);
        } else {
          rangeUp[i] = high;
          rangeDn[i] = low;
        }
      }
      const mid = (rangeUp[i] + rangeDn[i]) / 2;
      const time = bars[i].time;
      const p = s.plots;
      if (i < warmup) {
        p[0][i] = { time, value: NaN };
        p[1][i] = { time, value: NaN };
        p[2][i] = { time, value: NaN };
        s.fillUpColors[i] = "transparent";
        s.fillDownColors[i] = "transparent";
      } else {
        const ema = emaV ?? 0;
        const bullish = close > ema;
        const color = bullish ? "#26A69A" : "#EF5350";
        p[0][i] = { time, value: rangeUp[i], color };
        p[1][i] = { time, value: rangeDn[i], color };
        p[2][i] = { time, value: mid };
        s.fillUpColors[i] = bullish ? "#26A69A40" : "transparent";
        s.fillDownColors[i] = bullish ? "transparent" : "#EF535040";
      }
      p[3][i] = { time, value: emaV == null || i < warmup ? NaN : emaV };
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": p[0].slice(), "plot1": p[1].slice(), "plot2": p[2].slice(), "plot3": p[3].slice() },
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { title: "Plots Background" }, colors: s.fillUpColors.slice() },
          { plot1: "plot1", plot2: "plot0", options: { title: "Plots Background" }, colors: s.fillDownColors.slice() }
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
var RangeIdentifier = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  RangeIdentifier,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
