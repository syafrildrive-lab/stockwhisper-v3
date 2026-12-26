import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/adaptive-gaussian-afr.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  atrLen: 14,
  atrMult: 1.5,
  gLen: 20,
  lookback: 10
};
var inputConfig = [
  { id: "atrLen", type: "int", title: "ATR Period", defval: 14 },
  { id: "atrMult", type: "float", title: "ATR Factor", defval: 1.5, step: 0.05 },
  { id: "gLen", type: "int", title: "Gaussian Base Length", defval: 20 },
  { id: "lookback", type: "int", title: "Adaptive Lookback", defval: 10 }
];
var BULL_COL = String(color.rgb(45, 162, 252));
var BEAR_COL = String(color.rgb(113, 59, 249));
var plotConfig = [
  { id: "plot0", title: "Adaptive Gaussian AFR", color: BULL_COL, lineWidth: 3 },
  { id: "plot1", title: "Gaussian Source", color: String(color.new(BULL_COL, 70)), lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Adaptive Gaussian AFR",
  shortTitle: "AG-AFR",
  overlay: true
};
var nz = (v) => isNaN(v) ? 0 : v;
var max = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
var min = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.min(a, b);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const root = Math.pow(Math.sqrt(2), 2 / 4) - 1;
  const bullFaded = String(color.new(BULL_COL, 70));
  const bearFaded = String(color.new(BEAR_COL, 70));
  return {
    init() {
      const s = {
        // vol_ratio = ta.atr(lookback) / ta.atr(lookback * 2)
        atrShort: taStep.atr(cfg.lookback),
        atrLong: taStep.atr(cfg.lookback * 2),
        atrVal: taStep.atr(cfg.atrLen),
        gSrc: [],
        plot0: [],
        plot1: [],
        candles: [],
        // var float afr_level = 0.0
        steps: [],
        vars: { prevAfr: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.atrShort, s.atrLong, s.atrVal];
      s.series = [s.gSrc, s.plot0, s.plot1, s.candles];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const gSrc = s.gSrc;
      const atrShort = s.atrShort.step(b.high, b.low, b.close);
      const atrLong = s.atrLong.step(b.high, b.low, b.close);
      const atrVal = s.atrVal.step(b.high, b.low, b.close);
      const volRatio = atrShort / atrLong;
      const adaptiveLen = max(2, Math.round(cfg.gLen / max(volRatio, 0.5)));
      const beta = (1 - Math.cos(2 * Math.PI / adaptiveLen)) / root;
      const alpha = -beta + Math.sqrt(beta * beta + 2 * beta);
      const g = (k) => i - k >= 0 ? nz(gSrc[i - k]) : 0;
      const hl2 = (b.high + b.low) / 2;
      gSrc[i] = Math.pow(alpha, 4) * hl2 + 4 * (1 - alpha) * g(1) - 6 * Math.pow(1 - alpha, 2) * g(2) + 4 * Math.pow(1 - alpha, 3) * g(3) - Math.pow(1 - alpha, 4) * g(4);
      const ol = gSrc[i] - atrVal * cfg.atrMult;
      const oh = gSrc[i] + atrVal * cfg.atrMult;
      const last = nz(s.vars.prevAfr);
      const bull = b.close - last > 1e-10;
      const afr = bull ? max(ol, last) : min(oh, last);
      s.vars.prevAfr = afr;
      const col = bull ? BULL_COL : BEAR_COL;
      s.plot0[i] = { time: b.time, value: afr, color: col };
      s.plot1[i] = { time: b.time, value: gSrc[i], color: bull ? bullFaded : bearFaded };
      s.candles[i] = {
        time: b.time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: col,
        borderColor: col,
        wickColor: col,
        forceOverlay: true
      };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        plotCandles: { BarColor: s.candles.slice() }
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
var AdaptiveGaussianAFR = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AdaptiveGaussianAFR,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
