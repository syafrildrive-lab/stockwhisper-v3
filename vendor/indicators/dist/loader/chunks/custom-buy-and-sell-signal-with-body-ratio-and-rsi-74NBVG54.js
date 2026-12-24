import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/custom-buy-and-sell-signal-with-body-ratio-and-rsi.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  rsiLength: 14,
  coefVolume: 1.05
};
var inputConfig = [
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14 },
  { id: "coefVolume", type: "float", title: "Volume Coefficient", defval: 1.05, min: 0.1, step: 0.1 }
];
var plotConfig = [];
var metadata = {
  title: "Custom Buy and Sell Signal with Body Ratio, RSI, and Dynamic Volume Condition",
  shortTitle: "Custom Buy and Sell Signal with Body Ratio, RSI, and Dynamic Volume Condition",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const rsi = taStep.rsi(cfg.rsiLength);
      const highVol = new WindowExtreme(false, 24);
      const lowVol = new WindowExtreme(true, 24);
      const s = { rsi, highVol, lowVol, markers: [], steps: [rsi, highVol, lowVol], vars: {}, lists: [], series: [] };
      s.lists = [s.markers];
      return s;
    },
    bar(s, i, bars) {
      const { open, close, time } = bars[i];
      const rsi = s.rsi.step(close);
      const volume = bars[i].volume ?? NaN;
      const volPrev = i > 0 ? bars[i - 1].volume ?? NaN : NaN;
      const highVol = s.highVol.step(volPrev);
      const lowVol = s.lowVol.step(volPrev);
      if (i < 1)
        return;
      const prev = bars[i - 1];
      const bearish = lt(close, open);
      const bullish = gt(close, open);
      const prevBearish = lt(prev.close, prev.open);
      const prevBullish = gt(prev.close, prev.open);
      const bearBody = open - close;
      const bullBody = close - open;
      const prevBearBody = prev.open - prev.close;
      const prevBullBody = prev.close - prev.open;
      const bodyValidBuy = ge(bullBody, 0.9 * prevBearBody) && le(bullBody, 9 * prevBearBody);
      const bodyValidSell = ge(bearBody, 0.9 * prevBullBody) && le(bearBody, 9 * prevBullBody);
      const rsiBuy = lt(rsi, 40);
      const rsiSell = gt(rsi, 60) && lt(rsi, 100);
      const limit = (highVol + lowVol) / 2 * cfg.coefVolume;
      const volumeValid = gt(volume, limit);
      const buy = prevBearish && bullish && bodyValidBuy && rsiBuy && volumeValid;
      const sell = prevBullish && bearish && bodyValidSell && rsiSell && volumeValid;
      if (buy)
        s.markers.push({ time, position: "belowBar", shape: "labelUp", color: color.green, text: "BUY", textColor: color.blue });
      if (sell)
        s.markers.push({ time, position: "aboveBar", shape: "labelDown", color: color.red, text: "SELL", textColor: color.blue });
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
var CustomBuySellBodyRatioRsi = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CustomBuySellBodyRatioRsi,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
