import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-rsi-ma-differential.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  rsiBuy: 35,
  rsiSell: 75,
  fastLength: 50,
  slowLength: 100
};
var inputConfig = [
  { id: "rsiBuy", type: "int", title: "RSI Buy Signal", defval: 35 },
  { id: "rsiSell", type: "int", title: "RSI Sell Signal", defval: 75 },
  { id: "fastLength", type: "int", title: "Fast MA", defval: 50 },
  { id: "slowLength", type: "int", title: "Slow MA", defval: 100 }
];
var BAR_BUY = String(color.new("#ffcc80", 0));
var BAR_SELL = String(color.new("#e91e63", 0));
var BAR_NEUTRAL = String(color.new("#0097a7", 0));
var COL_BUY = String(color.new("#ffcc80", 30));
var COL_SELL = String(color.new("#e91e63", 30));
var COL_NEUTRAL = String(color.new("#111111", 30));
var DIFF_UP = String(color.new("#111111", 0));
var DIFF_HIGH = String(color.new("#e91e63", 0));
var DIFF_LOW = String(color.new("#ffcc80", 0));
var plotConfig = [
  { id: "plot0", title: "Volume MA Columns", color: COL_NEUTRAL, lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Volume MA", color: "#FFCD50", lineWidth: 1 },
  { id: "plot2", title: "MA Differential", color: DIFF_LOW, lineWidth: 4 }
];
var metadata = {
  title: "Volume + RSI & MA Differential",
  shortTitle: "VRMA Differential",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = {
        rsi: taStep.rsi(14),
        volSma: new WindowSma(20),
        fastSma: new WindowSma(cfg.fastLength),
        slowSma: new WindowSma(cfg.slowLength),
        diffMA: [],
        plots: [[], [], []],
        barColors: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.rsi, s.volSma, s.fastSma, s.slowSma];
      s.lists = [s.barColors];
      s.series = [s.diffMA, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const close = b.close;
      const volume = b.volume ?? NaN;
      const rs = s.rsi.step(close);
      const volumeMA = s.volSma.step(volume);
      const fastMA = s.fastSma.step(close);
      const slowMA = s.slowSma.step(close);
      const diffMA = (fastMA - slowMA) * (volumeMA / 2);
      s.diffMA[i] = diffMA;
      const buy = lt(rs, cfg.rsiBuy) && gt(volume, volumeMA);
      const sell = gt(rs, cfg.rsiSell) && lt(fastMA, close);
      s.barColors.push({ time: t, color: buy ? BAR_BUY : sell ? BAR_SELL : BAR_NEUTRAL });
      s.plots[0][i] = { time: t, value: volumeMA, color: buy ? COL_BUY : sell ? COL_SELL : COL_NEUTRAL };
      s.plots[1][i] = { time: t, value: volumeMA, color: "#FFCD50" };
      const prev = i > 0 ? s.diffMA[i - 1] : NaN;
      const c = gt(diffMA, prev) ? DIFF_UP : gt(diffMA, volumeMA / 2) ? DIFF_HIGH : DIFF_LOW;
      s.plots[2][i] = { time: t, value: 1, color: c };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice() },
        barColors: s.barColors.slice()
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
var VolumeRsiMaDifferential = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolumeRsiMaDifferential,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
