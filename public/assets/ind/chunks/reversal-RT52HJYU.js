import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/reversal.ts
var defaultInputs = {
  lookback: 20,
  confirmation: 3,
  nonRepaint: false
};
var inputConfig = [
  { id: "lookback", type: "int", title: "Candle Lookback", defval: 20 },
  { id: "confirmation", type: "int", title: "Confirm Within", defval: 3 },
  { id: "nonRepaint", type: "bool", title: "Non-Repainting Mode", defval: false }
];
var plotConfig = [];
var LIME = "#00E676";
var RED = "#FF5252";
var shapeConfig = [
  { id: "shape0", kind: "shape", title: "V Up", style: "triangleup", location: "belowbar", color: LIME, size: "small" },
  { id: "shape1", kind: "shape", title: "V Dn", style: "triangledown", location: "abovebar", color: RED, size: "small" }
];
var alertConditions = [
  { id: "alert0", title: "Bullish Revarsal", message: "Bullish Revarsal" },
  { id: "alert1", title: "Bearish Revarsal", message: "Bearish Revarsal" }
];
var metadata = {
  title: "Reversal",
  shortTitle: "Reversal",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const { lookback, confirmation, nonRepaint } = { ...defaultInputs, ...inputs };
  return {
    // a lookback below 1 reads the bars after the current one (close < low[-k])
    fullRunReason: () => lookback - 1 >= 0 ? null : "lookback reads later bars",
    init() {
      const s = {
        vupFlags: [],
        vdnFlags: [],
        markers: [],
        steps: [],
        vars: {
          bullActive: false,
          bullLow: 0,
          bullHigh: 0,
          bullSignal: false,
          bullCount: 0,
          bearActive: false,
          bearLow: 0,
          bearHigh: 0,
          bearSignal: false,
          bearCount: 0
        },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.vupFlags, s.vdnFlags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const n = bars.length;
      const pBullActive = v.bullActive;
      const pBullHigh = v.bullHigh;
      const pBullSignal = v.bullSignal;
      const pBullCount = v.bullCount;
      const pBearActive = v.bearActive;
      const pBearLow = v.bearLow;
      const pBearSignal = v.bearSignal;
      const pBearCount = v.bearCount;
      const close = bars[i].close;
      let bullCandle = 0;
      let bearCandle = 0;
      const last = lookback - 1;
      const step = last >= 0 ? 1 : -1;
      for (let k = 0; step > 0 ? k <= last : k >= last; k += step) {
        if (i - k < 0 || i - k >= n)
          continue;
        if (lt(close, bars[i - k].low))
          bullCandle += 1;
        if (gt(close, bars[i - k].high))
          bearCandle += 1;
      }
      if (bullCandle === lookback - 1) {
        v.bullActive = true;
        v.bullLow = bars[i].low;
        v.bullHigh = bars[i].high;
        v.bullSignal = false;
        v.bullCount = 0;
      }
      if (v.bullActive)
        v.bullCount += 1;
      if (bearCandle === lookback - 1) {
        v.bearActive = true;
        v.bearLow = bars[i].low;
        v.bearHigh = bars[i].high;
        v.bearSignal = false;
        v.bearCount = 0;
      }
      if (v.bearActive)
        v.bearCount += 1;
      if (lt(close, v.bullLow))
        v.bullActive = false;
      if (gt(close, v.bearHigh))
        v.bearActive = false;
      let vup = false;
      let vdn = false;
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      if (nonRepaint) {
        if (i > 0 && pBullActive && gt(prevClose, pBullHigh) && !pBullSignal && pBullCount <= confirmation + 1) {
          v.bullSignal = true;
          vup = true;
        }
      } else if (v.bullActive && gt(close, v.bullHigh) && !v.bullSignal && v.bullCount <= confirmation + 1) {
        v.bullSignal = true;
        vup = true;
      }
      if (nonRepaint) {
        if (i > 0 && pBearActive && lt(prevClose, pBearLow) && !pBearSignal && pBearCount <= confirmation + 1) {
          v.bearSignal = true;
          vdn = true;
        }
      } else if (v.bearActive && lt(close, v.bearLow) && !v.bearSignal && v.bearCount <= confirmation + 1) {
        v.bearSignal = true;
        vdn = true;
      }
      s.vupFlags[i] = vup;
      s.vdnFlags[i] = vdn;
      if (vup)
        s.markers.push({ id: "shape0", time: bars[i].time, position: "belowBar", shape: "triangleUp", color: LIME, size: "small" });
      if (vdn)
        s.markers.push({ id: "shape1", time: bars[i].time, position: "aboveBar", shape: "triangleDown", color: RED, size: "small" });
    },
    result(s, bars) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        alerts: alertStates(alertConditions, bars, [s.vupFlags, s.vdnFlags])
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
var Reversal = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, shapeConfig, alertConditions };
export {
  Reversal,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};
