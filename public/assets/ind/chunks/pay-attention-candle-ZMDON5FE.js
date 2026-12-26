import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/pay-attention-candle.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  atrLength: 9,
  atrMult: 1.5,
  upColor: color.lime,
  downColor: color.red
};
var inputConfig = [
  { id: "atrLength", type: "int", title: "ATR Length", defval: 9 },
  { id: "atrMult", type: "float", title: "ATR Multiplier", defval: 1.5 },
  { id: "upColor", type: "color", title: "Up Bar Color", defval: color.lime },
  { id: "downColor", type: "color", title: "Down Bar Color", defval: color.red }
];
var plotConfig = [];
var metadata = {
  title: "Pay Attention Candle",
  shortTitle: "PAC",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const atr = taStep.atr(cfg.atrLength);
      const s = { atr, markers: [], barColors: [], steps: [atr], vars: {}, lists: [], series: [] };
      s.lists = [s.markers, s.barColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const atrValue = s.atr.step(b.high, b.low, b.close);
      const bodySize = Math.abs(b.close - b.open);
      const isBigBody = gt(bodySize, atrValue * cfg.atrMult);
      const isBullish = ge(b.close, b.open);
      if (isBigBody)
        s.barColors.push({ time: b.time, color: isBullish ? cfg.upColor : cfg.downColor });
      if (isBigBody && isBullish) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: cfg.upColor, size: "tiny" });
      }
      if (isBigBody && !isBullish) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: cfg.downColor, size: "tiny" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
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
var PayAttentionCandle = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  PayAttentionCandle,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
