import {
  WindowExtreme,
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/vdubus-binarypro.ts
var defaultInputs = {
  upperChannelLen: 20,
  lowerChannelLen: 20,
  maPeriod: 50,
  bbLength: 20,
  bbMult: 1.5
};
var inputConfig = [
  { id: "upperChannelLen", type: "int", title: "Upper Channel", defval: 20, min: 1 },
  { id: "lowerChannelLen", type: "int", title: "Lower Channel", defval: 20, min: 1 },
  { id: "maPeriod", type: "int", title: "MA1 Period", defval: 50, min: 1 },
  { id: "bbLength", type: "int", title: "BB Length", defval: 20, min: 1 },
  { id: "bbMult", type: "float", title: "BB Multiplier", defval: 1.5, min: 1e-3, step: 0.1 }
];
var plotConfig = [
  { id: "upper", title: "Upper Channel", color: "#FF00FF", lineWidth: 2, style: "circles" },
  { id: "lower", title: "Lower Channel", color: "#FF00FF", lineWidth: 2, style: "circles" },
  { id: "ma50", title: "MA 50", color: "#EF5350", lineWidth: 2 },
  { id: "bbUpper", title: "BB Upper", color: "#2196F3", lineWidth: 1 },
  { id: "bbLower", title: "BB Lower", color: "#2196F3", lineWidth: 1 }
];
var metadata = {
  title: "vdubus BinaryPro",
  shortTitle: "VBP",
  overlay: true
};
function study(inputs) {
  const { upperChannelLen, lowerChannelLen, maPeriod, bbLength, bbMult } = { ...defaultInputs, ...inputs };
  const warmup = Math.max(upperChannelLen, lowerChannelLen, bbLength);
  return {
    init() {
      const upper = new WindowExtreme(false, upperChannelLen);
      const lower = new WindowExtreme(true, lowerChannelLen);
      const sma50 = new WindowSma(maPeriod);
      const stdev = new WindowStdev(bbLength);
      const s = {
        upper,
        lower,
        sma50,
        stdev,
        upperPlot: [],
        lowerPlot: [],
        ma50Plot: [],
        bbUpperPlot: [],
        bbLowerPlot: [],
        steps: [upper, lower, sma50, stdev],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.upperPlot, s.lowerPlot, s.ma50Plot, s.bbUpperPlot, s.bbLowerPlot];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const upper = s.upper.step(b.high);
      const lower = s.lower.step(b.low);
      const sma50 = s.sma50.step(b.close);
      const sd = s.stdev.step(b.close);
      const basis = (upper + lower) / 2;
      const dev = bbMult * sd;
      const bbUpper = basis + dev;
      const bbLower = basis - dev;
      s.upperPlot[i] = { time, value: i < warmup ? NaN : upper };
      s.lowerPlot[i] = { time, value: i < warmup ? NaN : lower };
      s.ma50Plot[i] = { time, value: i < maPeriod ? NaN : sma50 };
      s.bbUpperPlot[i] = { time, value: i < warmup || isNaN(bbUpper) ? NaN : bbUpper };
      s.bbLowerPlot[i] = { time, value: i < warmup || isNaN(bbLower) ? NaN : bbLower };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          "upper": s.upperPlot.slice(),
          "lower": s.lowerPlot.slice(),
          "ma50": s.ma50Plot.slice(),
          "bbUpper": s.bbUpperPlot.slice(),
          "bbLower": s.bbLowerPlot.slice()
        },
        fills: [
          { plot1: "bbUpper", plot2: "bbLower", options: { color: "rgba(33,150,243,0.10)", title: "BB Fill" } }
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
var VdubusBinaryPro = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  VdubusBinaryPro,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
