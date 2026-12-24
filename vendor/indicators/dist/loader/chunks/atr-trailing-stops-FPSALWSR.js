import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/atr-trailing-stops.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  atrPeriod: 14,
  atrMultiplier: 3,
  trailMode: "Trailing",
  flipOn: "Close",
  bodyPercent: 100,
  wickPercent: 100,
  smoothing: "RMA"
};
var inputConfig = [
  { id: "atrPeriod", type: "int", title: "ATR Lookback Period", defval: 14 },
  { id: "atrMultiplier", type: "float", title: "ATR Multiplier", defval: 3, min: 0.5, max: 4, step: 0.1 },
  { id: "trailMode", type: "string", title: "Trail Mode", defval: "Trailing", options: ["Running", "Trailing"] },
  { id: "flipOn", type: "string", title: "Flip Trail on:", defval: "Close", options: ["Close", "Wick"] },
  { id: "bodyPercent", type: "int", title: "Percentage of Body to Include", defval: 100, min: 0, max: 200, step: 10, group: "Advanced Settings" },
  { id: "wickPercent", type: "int", title: "Percentage of Wick to Include", defval: 100, min: 0, max: 200, step: 10 },
  { id: "smoothing", type: "string", title: "ATR Smoothing Mode", defval: "RMA", options: ["RMA", "SMA", "EMA", "WMA"] }
];
var WHITE_60 = String(color.new(color.white, 60));
var NAVY_50 = String(color.new(color.navy, 50));
var MAROON_50 = String(color.new(color.maroon, 50));
var plotConfig = [
  { id: "plot0", title: "Running ATR Low", color: WHITE_60, lineWidth: 1 },
  { id: "plot1", title: "Running ATR High", color: WHITE_60, lineWidth: 1 },
  { id: "plot2", title: "Trailing ATR Long Stop", color: NAVY_50, lineWidth: 3, style: "linebr" },
  { id: "plot3", title: "Trailing ATR Long Stop Highlight", color: "#00897B", lineWidth: 1, style: "linebr" },
  { id: "plot4", title: "Trailing ATR Short Stop", color: MAROON_50, lineWidth: 3, style: "linebr" },
  { id: "plot5", title: "Trailing ATR Short Stop Highlight", color: "#FF5252", lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "ATR + Trailing Stops",
  shortTitle: "ATR Trail",
  overlay: true
};
var alertConditions = [
  { id: "alert0", title: "Long: Price crossed ATR up", message: "Price crossed the trailing ATR short stop (bullish)" },
  { id: "alert1", title: "Short: Price crossed ATR down", message: "Price crossed trailing ATR long stop (bearish)" }
];
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const running = cfg.trailMode === "Running";
  const trailing = cfg.trailMode === "Trailing";
  const flipLongSrc = (b) => cfg.flipOn === "Close" ? b.close : b.high;
  const flipShortSrc = (b) => cfg.flipOn === "Close" ? b.close : b.low;
  const at = (a, k) => k >= 0 ? a[k] : NaN;
  return {
    init() {
      let ma;
      if (cfg.smoothing === "RMA")
        ma = taStep.rma(cfg.atrPeriod);
      else if (cfg.smoothing === "SMA")
        ma = new WindowSma(cfg.atrPeriod);
      else if (cfg.smoothing === "EMA")
        ma = taStep.ema(cfg.atrPeriod);
      else {
        const w = taStep.wma();
        ma = { step: (v) => w.step(v, cfg.atrPeriod), commit: () => w.commit() };
      }
      const s = {
        ma,
        longPlot: [],
        shortPlot: [],
        plots: [[], [], [], [], [], []],
        flags: [[], []],
        times: [[], []],
        steps: [ma],
        vars: { trailLong: NaN, trailShort: NaN, isLongPrev: null, isShortPrev: null },
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.longPlot, s.shortPlot, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const time = b.time;
      let tr = NaN;
      if (i > 0) {
        const c1 = bars[i - 1].close;
        const body = Math.max(Math.abs(b.open - b.close), Math.abs(b.open - c1), Math.abs(b.close - c1));
        const wick = b.high - Math.max(b.open, b.close) + Math.min(b.open, b.close) - b.low;
        tr = body * (cfg.bodyPercent / 100) + wick * (cfg.wickPercent / 100);
      }
      const atrM = s.ma.step(tr) * cfg.atrMultiplier;
      const atrLow = b.low - atrM;
      const atrHigh = b.high + atrM;
      let trailLong = le(atrLow, v.trailLong) ? v.trailLong : atrLow;
      let trailShort = ge(atrHigh, v.trailShort) ? v.trailShort : atrHigh;
      const isLongPrev = v.isLongPrev;
      const isShortPrev = v.isShortPrev;
      let flipLong = isShortPrev === true && gt(flipLongSrc(b), trailShort);
      let flipShort = isLongPrev === true && lt(flipShortSrc(b), trailLong);
      flipLong = flipShort && flipLong && gt(b.close, trailLong) ? true : flipShort && flipLong && le(b.close, trailLong) ? false : flipLong;
      flipShort = flipLong && flipShort && lt(b.close, trailShort) ? true : flipShort && flipLong && ge(b.close, trailShort) ? false : flipShort;
      const isLong = flipLong ? true : flipShort ? false : isLongPrev === null ? true : isLongPrev;
      const isShort = flipShort ? true : flipLong ? false : isShortPrev === null ? true : isShortPrev;
      if (isLong && isLongPrev === false)
        trailLong = atrLow;
      if (isShort && isShortPrev === false)
        trailShort = atrHigh;
      const longPlot = isLong ? trailLong : NaN;
      const shortPlot = isShort ? trailShort : NaN;
      s.longPlot[i] = longPlot;
      s.shortPlot[i] = shortPlot;
      v.trailLong = trailLong;
      v.trailShort = trailShort;
      v.isLongPrev = isLong;
      v.isShortPrev = isShort;
      const p = s.plots;
      p[0][i] = { time, value: running ? atrLow : NaN };
      p[1][i] = { time, value: running ? atrHigh : NaN };
      p[2][i] = { time, value: trailing ? longPlot : NaN };
      p[3][i] = { time, value: trailing ? longPlot : NaN };
      p[4][i] = { time, value: trailing ? shortPlot : NaN };
      p[5][i] = { time, value: trailing ? shortPlot : NaN };
      const prev = i > 0 ? bars[i - 1] : null;
      const crossShortStop = gt(flipLongSrc(b), at(s.shortPlot, i - 1)) && le(prev ? flipLongSrc(prev) : NaN, at(s.shortPlot, i - 2));
      const crossLongStop = lt(flipShortSrc(b), at(s.longPlot, i - 1)) && ge(prev ? flipShortSrc(prev) : NaN, at(s.longPlot, i - 2));
      s.flags[0][i] = crossShortStop;
      s.flags[1][i] = crossLongStop;
      if (crossShortStop)
        s.times[0].push(time);
      if (crossLongStop)
        s.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice(),
          plot5: p[5].slice()
        },
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var ATRTrailingStops = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  ATRTrailingStops,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
