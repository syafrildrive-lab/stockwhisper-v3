import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/guppy-mma.ts
import { taStep, color } from "oakscriptjs";
var ST_DEFAULTS = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];
var LT_DEFAULTS = [24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44];
var ST_KEYS = ["st1", "st2", "st3", "st4", "st5", "st6", "st7", "st8", "st9", "st10", "st11"];
var LT_KEYS = ["lt1", "lt2", "lt3", "lt4", "lt5", "lt6", "lt7", "lt8", "lt9", "lt10", "lt11"];
var defaultInputs = {
  maType: "EMA",
  st1: 2,
  st2: 4,
  st3: 6,
  st4: 8,
  st5: 10,
  st6: 12,
  st7: 14,
  st8: 16,
  st9: 18,
  st10: 20,
  st11: 22,
  lt1: 24,
  lt2: 26,
  lt3: 28,
  lt4: 30,
  lt5: 32,
  lt6: 34,
  lt7: 36,
  lt8: 38,
  lt9: 40,
  lt10: 42,
  lt11: 44,
  bullishColor: "#00e908",
  bearishColor: "rgb(255, 0, 0)",
  neutralColor: color.gray
};
var inputConfig = [
  { id: "maType", type: "string", title: "Moving Average Type", defval: "EMA", options: ["SMA", "EMA", "WMA", "RMA"] },
  ...ST_KEYS.map((id, k) => ({ id, type: "int", title: `Short Term MA ${k + 1}`, defval: ST_DEFAULTS[k], min: 2, max: 60, step: 2 })),
  ...LT_KEYS.map((id, k) => ({ id, type: "int", title: `Long Term MA ${k + 1}`, defval: LT_DEFAULTS[k], min: 2, max: k === 9 ? 63 : k === 10 ? 66 : 60, step: 2 })),
  { id: "bullishColor", type: "color", title: "Bullish Color", defval: "#00e908" },
  { id: "bearishColor", type: "color", title: "Bearish Color", defval: "rgb(255, 0, 0)" },
  { id: "neutralColor", type: "color", title: "Neutral Color", defval: color.gray }
];
var plotConfig = [
  // Pine force_overlay = true: the 22 averages are drawn on the price pane
  ...ST_KEYS.map((_k, j) => ({ id: `plot${j}`, title: `ST MA ${j + 1}`, color: "#00e908", lineWidth: 1, forceOverlay: true })),
  ...LT_KEYS.map((_k, j) => ({ id: `plot${11 + j}`, title: `LT MA ${j + 1}`, color: "#00e908", lineWidth: 1, forceOverlay: true })),
  { id: "plot22", title: "Enhanced Guppy Average", color: color.gray, lineWidth: 1 },
  // plot(upper_threshold / lower_threshold, display = display.none, editable = false): fill references
  { id: "plot23", title: "Upper Threshold Level", color: color.blue, lineWidth: 1, display: "none" },
  { id: "plot24", title: "Lower Threshold Level", color: color.blue, lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Guppy MMA [Alpha Extract]",
  shortTitle: "Guppy MMA [Alpha Extract]",
  overlay: false
};
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
function maStep(type, len) {
  switch (type) {
    case "SMA": {
      const m = taStep.sma();
      return { step: (v) => m.step(v, len), commit: () => m.commit() };
    }
    case "EMA":
      return taStep.ema(len);
    case "WMA": {
      const m = taStep.wma();
      return { step: (v) => m.step(v, len), commit: () => m.commit() };
    }
    case "RMA":
      return taStep.rma(len);
    default:
      return { step: () => NaN, commit: () => {
      } };
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const upper = 0.3;
  const lower = -0.3;
  const greenZone = String(color.rgb(0, 230, 119, 53));
  const redZone = String(color.rgb(255, 0, 0, 57));
  const score = (m, c) => gt(m, c) ? -1 : lt(m, c) ? 1 : 0;
  return {
    init() {
      const mas = [...ST_KEYS, ...LT_KEYS].map((k) => maStep(cfg.maType, cfg[k]));
      const smooth = maStep(cfg.maType, 10);
      const s = {
        mas,
        smooth,
        plots: Array.from({ length: 25 }, () => []),
        smoothed: [],
        greenTop: [],
        redTop: [],
        steps: [...mas, smooth],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [...s.plots, s.smoothed, s.greenTop, s.redTop];
      return s;
    },
    bar(s, i, bars) {
      const { time, close } = bars[i];
      let st = 0;
      let lgt = 0;
      for (let j = 0; j < 22; j++) {
        const m = s.mas[j].step(close) ?? NaN;
        if (j < 11)
          st += score(m, close);
        else
          lgt += score(m, close);
        s.plots[j][i] = { time, value: m, color: gt(close, m) ? cfg.bullishColor : cfg.bearishColor };
      }
      const overallAvg = (st / 11 + lgt / 11) / 2;
      const sm = s.smooth.step(overallAvg) ?? NaN;
      s.smoothed[i] = sm;
      if (isNaN(sm))
        s.plots[22][i] = { time, value: sm };
      else {
        const c = lt(sm, upper) && gt(sm, lower) ? cfg.neutralColor : gt(sm, upper) ? cfg.bullishColor : lt(sm, lower) ? cfg.bearishColor : "transparent";
        s.plots[22][i] = { time, value: sm, color: c };
      }
      s.plots[23][i] = { time, value: upper };
      s.plots[24][i] = { time, value: lower };
      s.greenTop[i] = gt(sm, upper) ? greenZone : null;
      s.redTop[i] = lt(sm, lower) ? redZone : null;
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((p, j) => {
        plots[`plot${j}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        hlines: [
          { value: 0, options: { title: "Neutral Line", color: color.white, linestyle: "solid", linewidth: 1 } },
          { value: 1, options: { title: "Max Bull Line", color: cfg.bullishColor, linestyle: "dashed" } },
          { value: -1, options: { title: "Max Bear Line", color: cfg.bearishColor, linestyle: "dashed" } },
          { value: upper, options: { title: "Upper Threshold", color: String(color.new(cfg.bullishColor, 50)), linestyle: "solid" } },
          { value: lower, options: { title: "Lower Threshold", color: String(color.new(cfg.bearishColor, 50)), linestyle: "solid" } }
        ],
        fills: [
          // fill(guppy_plot, upper_plot, smoothedavg, upper_threshold,
          //      smoothedavg > upper_threshold ? color.rgb(0, 230, 119, 53) : color(na), color(na))
          { plot1: "plot22", plot2: "plot23", gradient: {
            topValue: s.smoothed.slice(),
            bottomValue: new Array(n).fill(upper),
            topColor: s.greenTop.slice(),
            bottomColor: new Array(n).fill(null)
          } },
          // fill(guppy_plot, lower_plot, smoothedavg, lower_threshold,
          //      smoothedavg < lower_threshold ? color.rgb(255, 0, 0, 57) : color(na), color(na))
          { plot1: "plot22", plot2: "plot24", gradient: {
            topValue: s.smoothed.slice(),
            bottomValue: new Array(n).fill(lower),
            topColor: s.redTop.slice(),
            bottomColor: new Array(n).fill(null)
          } }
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
var GuppyMMA = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  GuppyMMA,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
