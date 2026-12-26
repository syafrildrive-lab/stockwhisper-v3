import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/price-action-engulfing-patterns.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var DRAWING_BLUE = "#2962FF";
var plotConfig = [
  { id: "plot0", title: "Plot", color: DRAWING_BLUE, lineWidth: 1 }
];
var metadata = {
  title: "Price Action: Engulfing Patterns",
  shortTitle: "Price Action: Engulfing Patterns",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study() {
  return {
    init() {
      const s = { plot0: [], markers: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.markers];
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      s.plot0[i] = { time: b.time, value: b.close, color: DRAWING_BLUE };
      if (i < 1)
        return;
      const p = bars[i - 1];
      const bullish = lt(p.close, p.open) && gt(b.close, b.open) && ge(b.close, p.open) && le(b.open, p.close);
      const bearish = gt(p.close, p.open) && lt(b.close, b.open) && ge(b.open, p.close) && le(b.close, p.open);
      if (bullish) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "labelUp",
          color: color.green,
          text: "Bullish Engulfing",
          textColor: DRAWING_BLUE,
          size: "auto"
        });
      }
      if (bearish) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "Bearish Engulfing",
          textColor: DRAWING_BLUE,
          size: "auto"
        });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        markers: s.markers.slice()
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}) {
  return fullResult(createRun(_inputs).update(bars));
}
var PriceActionEngulfingPatterns = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PriceActionEngulfingPatterns,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
