import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/breakout-an-reversal-signal-detector-with-colored-in-bar-trends.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  x: 10
};
var inputConfig = [
  { id: "x", type: "int", title: "N\xFAmero de velas anteriores (X)", defval: 10, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "MAX of Last X Period", color: color.red, lineWidth: 1 },
  { id: "plot1", title: "MIN of Last X Period", color: color.green, lineWidth: 1 }
];
var metadata = {
  title: "Breakout Signal Detector with Color-Coded Trends",
  shortTitle: "Breakout Signal Detector with Color-Coded Trends",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = {
        hi: new WindowExtreme(false, cfg.x),
        lo: new WindowExtreme(true, cfg.x),
        plot0: [],
        plot1: [],
        markers: [],
        barColors: [],
        steps: [],
        vars: {
          prevBullishSignal: false,
          prevBearishSignal: false,
          inBullishPhase: false,
          inBearishPhase: false,
          // ta.valuewhen(close_below_low, close, 0) / ta.valuewhen(close_above_high, close, 0): each call keeps the
          // history of the bars where it runs (the right side of the lazy `and` / `or`)
          vwBelowLow: NaN,
          vwAboveHigh: NaN
        },
        lists: [],
        series: []
      };
      s.steps = [s.hi, s.lo];
      s.lists = [s.markers, s.barColors];
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time;
      const highest = s.hi.step(i > 0 ? bars[i - 1].high : NaN);
      const lowest = s.lo.step(i > 0 ? bars[i - 1].low : NaN);
      const closeBelowLow = lt(b.close, lowest);
      const closeAboveHigh = gt(b.close, highest);
      let bullish = false;
      if (closeAboveHigh) {
        if (!v.prevBullishSignal)
          bullish = true;
        else {
          if (closeBelowLow)
            v.vwBelowLow = b.close;
          bullish = lt(v.vwBelowLow, b.close);
        }
      }
      let bearish = false;
      if (closeBelowLow) {
        if (!v.prevBearishSignal)
          bearish = true;
        else {
          if (closeAboveHigh)
            v.vwAboveHigh = b.close;
          bearish = gt(v.vwAboveHigh, b.close);
        }
      }
      s.plot0[i] = { time: t, value: highest };
      s.plot1[i] = { time: t, value: lowest };
      if (bearish)
        s.markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: color.red, size: "tiny" });
      if (bullish)
        s.markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: color.green, size: "tiny" });
      if (bullish) {
        v.inBullishPhase = true;
        v.inBearishPhase = false;
        v.prevBullishSignal = true;
        v.prevBearishSignal = false;
      }
      if (bearish) {
        v.inBearishPhase = true;
        v.inBullishPhase = false;
        v.prevBearishSignal = true;
        v.prevBullishSignal = false;
      }
      if (v.inBearishPhase)
        s.barColors.push({ time: t, color: color.red });
      else if (v.inBullishPhase)
        s.barColors.push({ time: t, color: color.green });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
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
var BreakoutAnReversalSignalDetectorWithColoredInBarTrends = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  BreakoutAnReversalSignalDetectorWithColoredInBarTrends,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
