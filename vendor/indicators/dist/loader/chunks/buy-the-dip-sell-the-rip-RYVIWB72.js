import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/buy-the-dip-sell-the-rip.ts
import { taStep, color } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  rsiLength: 14,
  rsiSmaLength: 14,
  oversold: 30,
  overbought: 70
};
var inputConfig = [
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14 },
  { id: "rsiSmaLength", type: "int", title: "RSI SMA Length", defval: 14 },
  { id: "oversold", type: "int", title: "Oversold", defval: 30 },
  { id: "overbought", type: "int", title: "Overbought", defval: 70 }
];
var plotConfig = [];
var metadata = {
  title: "Buy the Dip & Sell the Rip",
  shortTitle: "Buy the Dip & Sell the Rip",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var PINE_TEXT_COLOR = "#2962FF";
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const rsi = taStep.rsi(cfg.rsiLength);
      const sma = new WindowSma(cfg.rsiSmaLength);
      const s = {
        rsi,
        sma,
        rsiArr: [],
        markers: [],
        alertCalls: [],
        steps: [rsi, sma],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.alertCalls];
      s.series = [s.rsiArr];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const r = s.rsi.step(b.close);
      const rsiSma = s.sma.step(r);
      s.rsiArr[i] = r;
      const rsi1 = i > 0 ? s.rsiArr[i - 1] : NaN;
      const btd = lt(rsi1, cfg.oversold) && gt(r, rsi1);
      const str = gt(r, cfg.overbought) && gt(rsiSma, cfg.overbought) && gt(rsi1, r);
      if (btd) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "triangleUp",
          color: color.lime,
          text: "DIP",
          textColor: PINE_TEXT_COLOR,
          size: "small"
        });
      }
      if (str) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "triangleDown",
          color: color.red,
          text: "RIP",
          textColor: PINE_TEXT_COLOR,
          size: "small"
        });
      }
      if (btd)
        s.alertCalls.push({ time: b.time, message: "Buy the Dip!", freq: "once_per_bar_close" });
      if (str)
        s.alertCalls.push({ time: b.time, message: "Sell the Rip!", freq: "once_per_bar_close" });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        alertCalls: s.alertCalls.slice()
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
var BuyTheDipSellTheRip = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, hasAlertFunction };
export {
  BuyTheDipSellTheRip,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
