import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/50-body-candle.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  maxBodySize: 50
};
var inputConfig = [
  { id: "maxBodySize", type: "float", title: "Minimal Body Size (%)", defval: 50 }
];
var plotConfig = [];
var metadata = {
  title: "<50% Body Candle",
  shortTitle: "<50% Body Candle",
  overlay: true
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const white = String(color.new(color.white, 0));
  return {
    init() {
      const s = { markers: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.markers];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const midCandleBody = (b.open + b.close) / 2;
      const lowHighRange = (b.high - b.low) / 100 * cfg.maxBodySize;
      const candleBodySize = ge(b.close, b.open) ? b.close - b.open : b.open - b.close;
      if (le(candleBodySize, lowHighRange) && !isNaN(midCandleBody)) {
        s.markers.push({
          time: b.time,
          position: "atPriceMiddle",
          price: midCandleBody,
          shape: "circle",
          color: "transparent",
          text: "\u25AA",
          textColor: white,
          size: "tiny"
        });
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
var BodyCandle50 = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  BodyCandle50,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
