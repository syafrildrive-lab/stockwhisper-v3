import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/macd-pro.ts
import { taStep, getSourceSeries, color } from "oakscriptjs";
var defaultInputs = {
  fastPeriod: 12,
  slowPeriod: 26,
  signalPeriod: 9,
  source: "close",
  enableLeader: true,
  leaderFactor: 1,
  showHistogram: true
};
var inputConfig = [
  { id: "fastPeriod", type: "int", title: "Fast EMA Period", defval: 12, min: 1, max: 100 },
  { id: "slowPeriod", type: "int", title: "Slow EMA Period", defval: 26, min: 1, max: 200 },
  { id: "signalPeriod", type: "int", title: "Signal Period", defval: 9, min: 1, max: 50 },
  { id: "source", type: "source", title: "Price Source", defval: "close" },
  { id: "enableLeader", type: "bool", title: "Enable Leader", defval: true },
  { id: "leaderFactor", type: "float", title: "Leader Sensitivity", defval: 1, min: 0.5, max: 2, step: 0.1 },
  { id: "showHistogram", type: "bool", title: "Show Histogram", defval: true }
];
var MACD_BULL = String(color.new(color.lime, 20));
var MACD_BEAR = String(color.new(color.red, 20));
var MACD_NEUTRAL = String(color.new("#2e5a8f", 40));
var SIGNAL_COL = String(color.new("#b3b0c2", 30));
var LEADER_COL = String(color.new("#49e0e8", 0));
var HIST_BULL_STRONG = String(color.new(color.lime, 0));
var HIST_BULL_WEAK = String(color.new(color.lime, 60));
var HIST_BEAR_STRONG = String(color.new(color.red, 0));
var HIST_BEAR_WEAK = String(color.new(color.red, 60));
var ZERO_COL = String(color.new(color.white, 80));
var plotConfig = [
  { id: "plot0", title: "MACD Line", color: MACD_NEUTRAL, lineWidth: 2 },
  { id: "plot1", title: "Signal Line", color: SIGNAL_COL, lineWidth: 1 },
  { id: "plot2", title: "MACD Leader", color: LEADER_COL, lineWidth: 1 },
  { id: "plot3", title: "MACD Histogram", color: HIST_BULL_STRONG, lineWidth: 1, style: "histogram" }
];
var hlineConfig = [
  { id: "hline0", price: 0, title: "Zero Line", color: ZERO_COL, linestyle: "dashed" }
];
var metadata = {
  title: "MACD Pro",
  shortTitle: "VEGA MACD Pro",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const barValue = barSource(cfg.source);
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init(bars) {
      const fast = taStep.ema(cfg.fastPeriod);
      const slow = taStep.ema(cfg.slowPeriod);
      const sig = taStep.ema(cfg.signalPeriod);
      const e1 = taStep.ema(cfg.fastPeriod);
      const e2 = taStep.ema(cfg.slowPeriod);
      const mom = taStep.mom(10);
      const sma = new WindowSma(14);
      const strengthAvg = new WindowSma(21);
      const s = {
        fast,
        slow,
        sig,
        e1,
        e2,
        mom,
        sma,
        strengthAvg,
        ext: isBarSource(cfg.source) ? null : getSourceSeries(bars, cfg.source).toArray().map((v) => v ?? NaN),
        plots: [[], [], [], []],
        steps: [fast, slow, sig, e1, e2, mom, sma, strengthAvg],
        vars: { sma1: NaN, hist1: NaN },
        lists: [],
        series: []
      };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time;
      const src = s.ext ? s.ext[i] : barValue(b);
      const fastEma = s.fast.step(src);
      const slowEma = s.slow.step(src);
      const macd = fastEma - slowEma;
      const signal = s.sig.step(macd);
      const h = macd - signal;
      const e1 = s.e1.step(src - fastEma);
      const e2 = s.e2.step(src - slowEma);
      const i1 = fastEma + cfg.leaderFactor * e1;
      const i2 = slowEma + cfg.leaderFactor * e2;
      const leader = cfg.enableLeader ? i1 - i2 : NaN;
      const momentum = s.mom.step(b.close);
      const smaClose = s.sma.step(b.close);
      const trendStrength = i > 0 ? Math.abs(smaClose - v.sma1) : NaN;
      const trendStrengthAvg = s.strengthAvg.step(trendStrength);
      const strong = gt(trendStrength, trendStrengthAvg);
      const bullish = gt(momentum, 0) && strong;
      const bearish = lt(momentum, 0) && strong;
      const macdColor = bullish ? MACD_BULL : bearish ? MACD_BEAR : MACD_NEUTRAL;
      const h1 = i > 0 ? v.hist1 : NaN;
      const histColor = gt(h, 0) ? gt(h, h1) ? HIST_BULL_STRONG : HIST_BULL_WEAK : lt(h, h1) ? HIST_BEAR_STRONG : HIST_BEAR_WEAK;
      s.plots[0][i] = { time: t, value: macd, color: macdColor };
      s.plots[1][i] = { time: t, value: signal, color: SIGNAL_COL };
      s.plots[2][i] = { time: t, value: leader, color: LEADER_COL };
      s.plots[3][i] = { time: t, value: cfg.showHistogram ? h : NaN, color: histColor };
      v.sma1 = smaClose;
      v.hist1 = h;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice(), plot3: s.plots[3].slice() },
        hlines: [{ value: 0, options: { title: "Zero Line", color: ZERO_COL, linestyle: "dashed" } }]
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
var MacdPro = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig
};
export {
  MacdPro,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
