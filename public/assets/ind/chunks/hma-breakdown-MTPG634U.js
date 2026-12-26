import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/hma-breakdown.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 50,
  candleGap: 1,
  up: color.lime,
  down: color.fuchsia,
  showMaCross: true,
  fastLength: 10,
  slowLength: 12
};
var inputConfig = [
  { id: "length", type: "int", title: "HMA Length", defval: 50 },
  { id: "candleGap", type: "int", title: "Candle Lookback", defval: 1 },
  { id: "up", type: "color", title: "Uptrend Color", defval: color.lime },
  { id: "down", type: "color", title: "Downtrend Color", defval: color.fuchsia },
  { id: "showMaCross", type: "bool", title: "Show EMA Cross", defval: true },
  { id: "fastLength", type: "int", title: "Fast EMA Length", defval: 10 },
  { id: "slowLength", type: "int", title: "Slow EMA Length", defval: 12 }
];
var plotConfig = [
  { id: "plot0", title: "WMA Half", color: color.lime, lineWidth: 1 },
  { id: "plot1", title: "WMA Full", color: color.lime, lineWidth: 1 },
  { id: "plot2", title: "Lower Band", color: color.lime, lineWidth: 2 },
  { id: "plot3", title: "Signal", color: String(color.new(color.lime, 50)), lineWidth: 1 },
  { id: "plot4", title: "HMA", color: color.lime, lineWidth: 2 },
  { id: "plot5", title: "Fast EMA", color: String(color.new(color.lime, 70)), lineWidth: 1 },
  { id: "plot6", title: "Slow EMA", color: color.lime, lineWidth: 1 }
];
var plotCandleConfig = [{ id: "tmaCandle", title: "TMA Candle", display: "none" }];
var CANDLE_WICK = "#737375";
var CANDLE_BORDER = "#000000";
var metadata = {
  title: "HMA Breakdown [NLR]",
  shortTitle: "HMA Breakdown [NLR]",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const sqrtLen = Math.trunc(Math.sqrt(cfg.length));
  const halfLen = Math.trunc(cfg.length / 2);
  const gap = Math.trunc(cfg.candleGap);
  const tr = (c, t) => String(color.new(c, t));
  const up = { c: cfg.up, t50: tr(cfg.up, 50), t90: tr(cfg.up, 90) };
  const down = { c: cfg.down, t50: tr(cfg.down, 50), t90: tr(cfg.down, 90) };
  const mxUp = { c: color.lime, t70: tr(color.lime, 70), t80: tr(color.lime, 80) };
  const mxDown = { c: "#ff0000", t70: tr("#ff0000", 70), t80: tr("#ff0000", 80) };
  const candle = (time, tmax, tma) => ({
    time,
    open: tmax,
    high: tma,
    low: tmax,
    close: tma,
    color: gt(tma, tmax) ? cfg.up : cfg.down,
    wickColor: CANDLE_WICK,
    borderColor: CANDLE_BORDER
  });
  return {
    init() {
      const s = {
        full: taStep.wma(),
        half: taStep.wma(),
        hma: taStep.wma(),
        signal: taStep.wma(),
        sma3: new WindowSma(3),
        wma5: taStep.wma(),
        mx1: taStep.ema(cfg.fastLength),
        mx2: taStep.ema(cfg.slowLength),
        tmaWma: taStep.wma(),
        tma: [],
        lower: [],
        wmaHalf: [],
        lowerFill: [],
        hmaFill: [],
        mxFill: [],
        plots: Array.from({ length: 7 }, () => []),
        tmaCandles: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.full, s.half, s.hma, s.signal, s.sma3, s.wma5, s.mx1, s.mx2, s.tmaWma];
      s.lists = [s.tmaCandles];
      s.series = [s.tma, s.lower, s.wmaHalf, s.lowerFill, s.hmaFill, s.mxFill, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const close = b.close;
      const wmaFull = s.full.step(close, cfg.length);
      const wmaHalf = s.half.step(close, halfLen);
      const hma = s.hma.step(2 * wmaHalf - wmaFull, sqrtLen);
      const signal = s.signal.step(hma, sqrtLen);
      const lower = wmaFull - (wmaHalf - wmaFull);
      const src2 = s.wma5.step(s.sma3.step(close), 5);
      const mx1 = s.mx1.step(src2);
      const mx2 = s.mx2.step(src2);
      const wmaClr = gt(wmaHalf, wmaFull) ? up : down;
      const hmaClr = gt(hma, signal) ? up : down;
      const mxClr = gt(mx1, mx2) ? mxUp : mxDown;
      const tma = s.tmaWma.step(wmaHalf, halfLen);
      s.tma[i] = tma;
      if (gap >= 0) {
        const tmax = i - gap >= 0 ? s.tma[i - gap] : NaN;
        if (!(isNaN(tmax) || isNaN(tma)))
          s.tmaCandles.push(candle(time, tmax, tma));
      }
      s.lower[i] = lower;
      s.wmaHalf[i] = wmaHalf;
      s.plots[0][i] = { time, value: wmaHalf, color: wmaClr.c };
      s.plots[1][i] = { time, value: wmaFull, color: wmaClr.c };
      s.plots[2][i] = { time, value: lower, color: wmaClr.c };
      s.plots[3][i] = { time, value: signal, color: hmaClr.t50 };
      s.plots[4][i] = { time, value: hma, color: hmaClr.c };
      s.plots[5][i] = { time, value: cfg.showMaCross ? mx1 : NaN, color: mxClr.t70 };
      s.plots[6][i] = { time, value: cfg.showMaCross ? mx2 : NaN, color: mxClr.c };
      s.lowerFill[i] = wmaClr.t90;
      s.hmaFill[i] = hmaClr.t90;
      s.mxFill[i] = mxClr.t80;
    },
    result(s, bars) {
      const n = bars.length;
      let tmaCandles = s.tmaCandles.slice();
      if (gap < 0) {
        tmaCandles = [];
        for (let i = 0; i < n; i++) {
          const tmax = i - gap >= 0 && i - gap < n ? s.tma[i - gap] : NaN;
          if (isNaN(tmax) || isNaN(s.tma[i]))
            continue;
          tmaCandles.push(candle(bars[i].time, tmax, s.tma[i]));
        }
      }
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills: [
          // fill(plowr, phalf, lower, wma_half, color.new(wma_clr, 90), na)
          {
            plot1: "plot2",
            plot2: "plot0",
            options: { title: "Lower Band / WMA Half" },
            gradient: {
              topValue: s.lower.slice(),
              bottomValue: s.wmaHalf.slice(),
              topColor: s.lowerFill.slice(),
              bottomColor: new Array(n).fill(null)
            }
          },
          // fill(psig, phma, color.new(hma_clr, 90))
          { plot1: "plot3", plot2: "plot4", options: { title: "Signal / HMA" }, colors: s.hmaFill.slice() },
          // fill(pmx1, pmx2, color.new(mxclr, 80))
          { plot1: "plot5", plot2: "plot6", options: { title: "Fast / Slow EMA" }, colors: s.mxFill.slice() }
        ],
        plotCandles: { tmaCandle: tmaCandles }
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
var HmaBreakdown = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  plotCandleConfig
};
export {
  HmaBreakdown,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
