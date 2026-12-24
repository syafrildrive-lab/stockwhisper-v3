import {
  WindowExtreme,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/williams-percent-range-with-threshold.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 50,
  src: "close",
  upperthreshold: -16,
  lowerthreshold: -67
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 50 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "upperthreshold", type: "float", title: "Uptrend Threshold", defval: -16, step: 1 },
  { id: "lowerthreshold", type: "float", title: "Downtrend Threshold", defval: -67, step: 1 }
];
var UP_LINE = String(color.rgb(14, 255, 122));
var DOWN_LINE = "#F10A3C";
var plotConfig = [
  { id: "plot0", title: "%R", color: UP_LINE, lineWidth: 2 }
];
var metadata = {
  title: "Williams Percent Range with Threshold",
  shortTitle: "Williams %R with Threshold",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const hi = new WindowExtreme(false, cfg.length);
      const lo = new WindowExtreme(true, cfg.length);
      const s = {
        hi,
        lo,
        plot0: [],
        candles: [],
        steps: [hi, lo],
        vars: { wrIsUp: false, wrIsDown: false },
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.candles];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const hi = s.hi.step(b.high);
      const lo = s.lo.step(b.low);
      const percentR = 100 * (value(b) - hi) / (hi - lo);
      if (gt(percentR, cfg.upperthreshold)) {
        v.wrIsUp = true;
        v.wrIsDown = false;
      } else if (lt(percentR, cfg.lowerthreshold)) {
        v.wrIsUp = false;
        v.wrIsDown = true;
      }
      const trendColor = v.wrIsUp ? UP_LINE : v.wrIsDown ? DOWN_LINE : color.gray;
      const candleColor = v.wrIsUp ? color.green : v.wrIsDown ? color.red : color.gray;
      s.plot0[i] = { time: b.time, value: Number.isFinite(percentR) ? percentR : NaN, color: trendColor };
      s.candles[i] = {
        time: b.time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: candleColor,
        wickColor: candleColor,
        borderColor: candleColor,
        forceOverlay: true
      };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines: [
          { value: cfg.upperthreshold, options: { title: "Uptrend Threshold", color: color.gray, linestyle: "dashed" } },
          { value: cfg.lowerthreshold, options: { title: "Downtrend Threshold", color: color.gray, linestyle: "dashed" } }
        ],
        plotCandles: { candleColor: s.candles.slice() }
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
var WilliamsPercentRangeWithThreshold = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  WilliamsPercentRangeWithThreshold,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
