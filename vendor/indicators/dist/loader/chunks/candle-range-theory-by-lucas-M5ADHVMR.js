import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/candle-range-theory-by-lucas.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var PREV_HIGH_COL = String(color.new(color.blue, 70));
var PREV_LOW_COL = String(color.new(color.orange, 70));
var BUY_COL = String(color.new(color.green, 0));
var SELL_COL = String(color.new(color.red, 0));
var PINE_TEXT = "#2962FF";
var plotConfig = [
  { id: "plot0", title: "Prev High", color: PREV_HIGH_COL, lineWidth: 1 },
  { id: "plot1", title: "Prev Low", color: PREV_LOW_COL, lineWidth: 1 }
];
var metadata = {
  title: "Candle Range Theory (CRT) Setup (Refined)",
  shortTitle: "Candle Range Theory (CRT) Setup (Refined)",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(_inputs) {
  return {
    init() {
      const s = { plot0: [], plot1: [], markers: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.markers];
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const p = i > 0 ? bars[i - 1] : void 0;
      const pH = p ? p.high : NaN;
      const pL = p ? p.low : NaN;
      s.plot0[i] = { time: b.time, value: pH, color: PREV_HIGH_COL };
      s.plot1[i] = { time: b.time, value: pL, color: PREV_LOW_COL };
      const prevBody = p ? Math.abs(p.close - p.open) : NaN;
      const currBody = Math.abs(b.close - b.open);
      const bullBodyInside = gt(b.open, pL) && gt(b.close, pL) && lt(b.open, pH) && lt(b.close, pH);
      const bullCRT = lt(b.low, pL) && bullBodyInside && gt(prevBody, currBody);
      const bearBodyInside = lt(b.open, pH) && lt(b.close, pH) && gt(b.open, pL) && gt(b.close, pL);
      const bearCRT = gt(b.high, pH) && bearBodyInside && gt(prevBody, currBody);
      if (bullCRT && !bearCRT) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "triangleUp",
          color: BUY_COL,
          text: "Buy",
          textColor: PINE_TEXT,
          size: "small"
        });
      }
      if (bearCRT && !bullCRT) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "triangleDown",
          color: SELL_COL,
          text: "Sell",
          textColor: PINE_TEXT,
          size: "small"
        });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plot0.slice(),
          plot1: s.plot1.slice()
        },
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
var CandleRangeTheoryByLucas = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  CandleRangeTheoryByLucas,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
