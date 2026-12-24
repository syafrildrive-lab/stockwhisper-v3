import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  WindowSma,
  WindowStdev,
  WindowVwma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/heikin-line-tb365.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  len: 9,
  src: "close",
  offset: 0,
  maType: "None",
  maLength: 14,
  bbMult: 2
};
var inputConfig = [
  { id: "len", type: "int", title: "Length", defval: 9, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "offset", type: "int", title: "Offset", defval: 0, min: -500, max: 500, display: "data_window" },
  {
    id: "maType",
    type: "string",
    title: "Type",
    defval: "None",
    group: "Smoothing",
    display: "data_window",
    options: ["None", "SMA", "SMA + Bollinger Bands", "EMA", "SMMA (RMA)", "WMA", "VWMA"]
  },
  { id: "maLength", type: "int", title: "Length", defval: 14, group: "Smoothing", display: "data_window" },
  {
    id: "bbMult",
    type: "float",
    title: "BB StdDev",
    defval: 2,
    min: 1e-3,
    max: 50,
    step: 0.5,
    group: "Smoothing",
    display: "data_window",
    tooltip: "Only applies when 'SMA + Bollinger Bands' is selected. Determines the distance between the SMA and the bands."
  }
];
var plotConfig = [
  { id: "plot0", title: "EMA", color: color.blue, lineWidth: 1 },
  // display = enableMA ? display.all : display.none (result.visibility.enableMA)
  { id: "plot1", title: "EMA-based MA", color: color.yellow, lineWidth: 1, visible: "enableMA" },
  // display = isBB ? display.all : display.none (result.visibility.isBB)
  { id: "plot2", title: "Upper Bollinger Band", color: color.green, lineWidth: 1, visible: "isBB" },
  { id: "plot3", title: "Lower Bollinger Band", color: color.green, lineWidth: 1, visible: "isBB" }
];
var BB_FILL = String(color.new(color.green, 90));
var fillConfig = [
  { id: "fill0", plot1: "plot2", plot2: "plot3", color: BB_FILL, title: "Bollinger Bands Background Fill", visible: "isBB" }
];
var metadata = {
  title: "Moving Average Exponential",
  shortTitle: "EMA",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const offset = cfg.offset;
  const enableMA = cfg.maType !== "None";
  const isBB = cfg.maType === "SMA + Bollinger Bands";
  const maStep = () => {
    if (!enableMA)
      return null;
    const len = cfg.maLength;
    switch (cfg.maType) {
      case "EMA": {
        const m = taStep.ema(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "SMMA (RMA)": {
        const m = taStep.rma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, len), commit: () => m.commit() };
      }
      case "VWMA":
        return new WindowVwma(len);
      default: {
        const m = new WindowSma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
    }
  };
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const ema = taStep.ema(cfg.len);
      const ma = maStep();
      const dev = isBB ? new WindowStdev(cfg.maLength) : null;
      const s = {
        ema,
        ma,
        dev,
        out: [],
        emaPlot: [],
        maLine: [],
        upper: [],
        lower: [],
        steps: [ema, ...ma ? [ma] : [], ...dev ? [dev] : []],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.out, s.maLine, s.upper, s.lower];
      return s;
    },
    bar(s, k, bars) {
      const b = bars[k];
      const out = s.ema.step(value(b));
      s.out[k] = out;
      const ma = s.ma ? s.ma.step(out, b.volume ?? NaN) : NaN;
      const sd = s.dev ? s.dev.step(out) * cfg.bbMult : NaN;
      s.maLine[k] = { time: b.time, value: ma, color: color.yellow };
      s.upper[k] = { time: b.time, value: ma + sd, color: color.green };
      s.lower[k] = { time: b.time, value: ma - sd, color: color.green };
      if (offset <= 0) {
        const j = k + offset;
        if (j >= 0)
          s.emaPlot[j] = { time: bars[j].time, value: out, color: color.blue };
      } else {
        const i = k - offset;
        if (i >= 0)
          s.emaPlot[i] = { time: b.time, value: s.out[i], color: color.blue };
      }
    },
    result(s, bars) {
      const n = bars.length;
      let emaPlot;
      if (offset <= 0) {
        emaPlot = s.emaPlot.slice(0, Math.max(0, n + offset));
      } else {
        const first = Math.max(0, n - offset);
        emaPlot = s.emaPlot.slice(0, first);
        if (first < n) {
          const interval = barInterval(bars);
          for (let i = first; i < n; i++)
            emaPlot.push({ time: barTime(bars, i + offset, interval), value: s.out[i], color: color.blue });
        }
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: emaPlot,
          plot1: s.maLine.slice(),
          plot2: s.upper.slice(),
          plot3: s.lower.slice()
        },
        fills: [
          // fill(bbUpperBand, bbLowerBand, color = isBB ? color.new(color.green, 90) : na, display = isBB ? all : none)
          {
            plot1: "plot2",
            plot2: "plot3",
            options: { title: "Bollinger Bands Background Fill" },
            colors: new Array(n).fill(isBB ? BB_FILL : "transparent")
          }
        ],
        visibility: { enableMA, isBB }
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
var HeikinLineTb365 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig
};
export {
  HeikinLineTb365,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig
};
