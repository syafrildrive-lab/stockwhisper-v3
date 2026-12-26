import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-bb-oversold-scalper-with-macd-confirmation.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  useBB: true,
  useRSI: true,
  useDSS: true,
  lookbackBB: 20,
  lookbackRSI: 10,
  validWindow: 15,
  rsiLen: 14,
  bbLen: 20,
  bbMult: 2,
  dssLen: 10,
  dssSmooth: 5,
  macdFast: 12,
  macdSlow: 26,
  macdSignal: 9
};
var inputConfig = [
  { id: "useBB", type: "bool", title: "1. BB%b Filter active?", defval: true, group: "Filter" },
  { id: "useRSI", type: "bool", title: "2. RSI Filter active?", defval: true, group: "Filter" },
  { id: "useDSS", type: "bool", title: "3. DSS Crossover filter active?", defval: true, group: "Filter" },
  { id: "lookbackBB", type: "int", title: "BB%b Lookback (candles)", defval: 20, group: "Lookback Periods" },
  { id: "lookbackRSI", type: "int", title: "RSI Lookback (candles)", defval: 10, group: "Lookback Periods" },
  { id: "validWindow", type: "int", title: "MACD Lookback(candles)", defval: 15, group: "Lookback Periods" },
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14, group: "Relative Strength Index" },
  { id: "bbLen", type: "int", title: "BB Length", defval: 20, group: "Bollinger Bands" },
  { id: "bbMult", type: "float", title: "BB StdDev", defval: 2, group: "Bollinger Bands" },
  { id: "dssLen", type: "int", title: "DSS P-Period", defval: 10, group: "Double Smoothed Stochastic" },
  { id: "dssSmooth", type: "int", title: "DSS EMA-Smoothing", defval: 5, group: "Double Smoothed Stochastic" },
  { id: "macdFast", type: "int", title: "MACD Fast", defval: 12, group: "Moving Average Convergence Divergence" },
  { id: "macdSlow", type: "int", title: "MACD Slow", defval: 26, group: "Moving Average Convergence Divergence" },
  { id: "macdSignal", type: "int", title: "MACD Signal", defval: 9, group: "Moving Average Convergence Divergence" }
];
var plotConfig = [];
var metadata = {
  title: "RSI & BB Oversold Scalper with MACD Confirmation",
  shortTitle: "Oversold Scalper",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const buyColor = String(color.new(color.lime, 60));
  return {
    init() {
      const s = {
        bb: taStep.bb(cfg.bbLen, cfg.bbMult),
        rsi: taStep.rsi(cfg.rsiLen),
        high_: taStep.highest(),
        low_: taStep.lowest(),
        ema1: taStep.ema(cfg.dssSmooth),
        high_2: taStep.highest(),
        low_2: taStep.lowest(),
        dssLine: taStep.ema(cfg.dssSmooth),
        dssSig: taStep.ema(cfg.dssSmooth),
        macd: taStep.macd(cfg.macdFast, cfg.macdSlow, cfg.macdSignal),
        lowestBB: taStep.lowest(),
        lowestRSI: taStep.lowest(),
        dssCross: taStep.crossover(),
        macdCross: taStep.crossover(),
        markers: [],
        steps: [],
        vars: { setupIsActive: false, barsSinceSetup: 0 },
        lists: [],
        series: []
      };
      s.steps = [
        s.bb,
        s.rsi,
        s.high_,
        s.low_,
        s.ema1,
        s.high_2,
        s.low_2,
        s.dssLine,
        s.dssSig,
        s.macd,
        s.lowestBB,
        s.lowestRSI,
        s.dssCross,
        s.macdCross
      ];
      s.lists = [s.markers];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const c = b.close;
      const [, upperB, lowerB] = s.bb.step(c);
      const bbPercentB = (c - lowerB) / (upperB - lowerB);
      const rsiVal = s.rsi.step(c);
      const high_ = s.high_.step(b.high, cfg.dssLen);
      const low_ = s.low_.step(b.low, cfg.dssLen);
      const delta = high_ - low_;
      const frac = gt(delta, 0) ? (c - low_) / delta * 100 : 0;
      const ema1 = s.ema1.step(frac);
      const high_2 = s.high_2.step(ema1, cfg.dssLen);
      const low_2 = s.low_2.step(ema1, cfg.dssLen);
      const delta2 = high_2 - low_2;
      const frac2 = gt(delta2, 0) ? (ema1 - low_2) / delta2 * 100 : 0;
      const dssLine = s.dssLine.step(frac2);
      const dssSig = s.dssSig.step(dssLine);
      const [macdLine, signalLine] = s.macd.step(c);
      const lowestBB = s.lowestBB.step(bbPercentB, cfg.lookbackBB);
      const lowestRSI = s.lowestRSI.step(rsiVal, cfg.lookbackRSI);
      const dssCross = s.dssCross.step(dssLine, dssSig);
      const macdBullishCross = s.macdCross.step(macdLine, signalLine);
      const v = s.vars;
      const condBB = lt(lowestBB, 0);
      const condRSI = lt(lowestRSI, 30);
      const condDSS = dssCross && lt(dssLine, 20);
      const setupTrigger = (cfg.useBB ? condBB : true) && (cfg.useRSI ? condRSI : true) && (cfg.useDSS ? condDSS : true);
      if (setupTrigger) {
        v.setupIsActive = true;
        v.barsSinceSetup = 0;
      }
      if (v.setupIsActive)
        v.barsSinceSetup = v.barsSinceSetup + 1;
      if (v.barsSinceSetup > cfg.validWindow)
        v.setupIsActive = false;
      const buySignal = v.setupIsActive && macdBullishCross;
      if (buySignal) {
        v.setupIsActive = false;
        v.barsSinceSetup = 0;
        s.markers.push({ time: b.time, position: "belowBar", shape: "labelUp", color: buyColor, size: "small" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice()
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
var RsiBbOversoldScalperWithMacdConfirmation = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  RsiBbOversoldScalperWithMacdConfirmation,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
