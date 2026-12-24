import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cvd-big-trade-detector-by-hk.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  btLookback: 50,
  btMult: 2,
  // input.color(color.new(color.teal, 10)): the input stores alpha 0.9, byte 230
  cvdUpColor: "#089981E6",
  cvdDownColor: "#880E4FE6",
  btBuyColor: "#00E676",
  btSellColor: "#F23645"
};
var inputConfig = [
  { id: "btLookback", type: "int", title: "Lookback Period", defval: 50, min: 10 },
  { id: "btMult", type: "float", title: "Sensitivity (Sigma)", defval: 2, min: 1, step: 0.1 },
  { id: "cvdUpColor", type: "color", title: "CVD Up Color", defval: "#089981E6" },
  { id: "cvdDownColor", type: "color", title: "CVD Down Color", defval: "#880E4FE6" },
  { id: "btBuyColor", type: "color", title: "Big Buy Marker", defval: "#00E676" },
  { id: "btSellColor", type: "color", title: "Big Sell Marker", defval: "#F23645" }
];
var plotConfig = [];
var plotCandleConfig = [{ id: "cvd", title: "CVD Floating Bars" }];
var metadata = {
  title: "Big Trade CVD (Floating Bars)",
  shortTitle: "IOM CVD Float",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = {
        cum: taStep.cum(),
        avgBuy: new WindowSma(cfg.btLookback),
        stdBuy: new WindowStdev(cfg.btLookback),
        avgSell: new WindowSma(cfg.btLookback),
        stdSell: new WindowStdev(cfg.btLookback),
        cvd: [],
        candles: [],
        markers: [],
        steps: [],
        vars: { threshBuy: NaN, threshSell: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.cum, s.avgBuy, s.stdBuy, s.avgSell, s.stdSell];
      s.lists = [s.markers];
      s.series = [s.cvd, s.candles];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const range = b.high - b.low;
      const volume = b.volume ?? NaN;
      const rawBuy = eq(range, 0) ? 0 : (b.close - b.low) / range * volume;
      const rawSell = eq(range, 0) ? 0 : (b.high - b.close) / range * volume;
      const cvdClose = s.cum.step(rawBuy - rawSell);
      s.cvd[i] = cvdClose;
      const t = b.time;
      const cvdOpen = i > 0 && !isNaN(s.cvd[i - 1]) ? s.cvd[i - 1] : 0;
      const cvdHigh = Math.max(cvdOpen, cvdClose);
      const cvdLow = Math.min(cvdOpen, cvdClose);
      const col = ge(cvdClose, cvdOpen) ? cfg.cvdUpColor : cfg.cvdDownColor;
      s.candles[i] = { time: t, open: cvdOpen, high: cvdHigh, low: cvdLow, close: cvdClose, color: col, wickColor: col, borderColor: col };
      const threshBuy = v.threshBuy;
      const threshSell = v.threshSell;
      v.threshBuy = s.avgBuy.step(rawBuy) + s.stdBuy.step(rawBuy) * cfg.btMult;
      v.threshSell = s.avgSell.step(rawSell) + s.stdSell.step(rawSell) * cfg.btMult;
      if (gt(rawBuy, threshBuy) && !isNaN(cvdClose)) {
        s.markers.push({ time: t, position: "atPriceMiddle", price: cvdClose, shape: "circle", color: cfg.btBuyColor, size: "tiny", id: "shape0" });
      }
      if (gt(rawSell, threshSell) && !isNaN(cvdClose)) {
        s.markers.push({ time: t, position: "atPriceMiddle", price: cvdClose, shape: "circle", color: cfg.btSellColor, size: "tiny", id: "shape1" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        plotCandles: { cvd: s.candles.slice() }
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
var CvdBigTradeDetector = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, plotCandleConfig };
export {
  CvdBigTradeDetector,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
