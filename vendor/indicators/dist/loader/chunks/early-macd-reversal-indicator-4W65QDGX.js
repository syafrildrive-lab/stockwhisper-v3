import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/early-macd-reversal-indicator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastLength: 12,
  slowLength: 26,
  src: "close",
  signalLength: 9
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "Fast EMA Length", defval: 12 },
  { id: "slowLength", type: "int", title: "Slow EMA Length", defval: 26 },
  { id: "src", type: "source", title: "Value Source", defval: "close" },
  { id: "signalLength", type: "int", title: "Signal Smoothing", defval: 9 }
];
var GROW_ZONE = "#0096c4d0";
var BUY_ZONE = "#4cff16e1";
var SELL_ZONE = "#ff1010c2";
var FALL_ZONE = "#e220b2c4";
var BUY_BG = "#02b61d94";
var SELL_BG = "#f4000083";
var SHAPE_COL = String(color.rgb(255, 255, 255));
var plotConfig = [
  { id: "plot0", title: "Histogram", color: GROW_ZONE, lineWidth: 4, style: "histogram" }
];
var metadata = {
  title: "Early MACD Reversal Indicator",
  shortTitle: "MACD Reversal",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        fast: taStep.ema(cfg.fastLength),
        slow: taStep.ema(cfg.slowLength),
        sig: taStep.ema(cfg.signalLength),
        hist: [],
        plot0: [],
        markers: [],
        bgColors: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.fast, s.slow, s.sig];
      s.lists = [s.markers, s.bgColors];
      s.series = [s.hist, s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      const v = value(bars[i]);
      const macd = s.fast.step(v) - s.slow.step(v);
      const cur = macd - s.sig.step(macd);
      s.hist[i] = cur;
      const hist = s.hist;
      const h = (k) => i - k >= 0 ? hist[i - k] : NaN;
      const rising = lt(h(1), cur);
      const col = ge(cur, 0) ? rising ? GROW_ZONE : SELL_ZONE : rising ? BUY_ZONE : FALL_ZONE;
      s.plot0[i] = { time: t, value: Number.isFinite(cur) ? cur : NaN, color: col };
      const buySig = lt(cur, 0) && lt(h(1), cur) && lt(h(1), 0) && lt(h(2), 0) && lt(h(3), 0) && lt(h(4), 0) && lt(h(5), 0) && lt(h(1), h(2)) && lt(h(2), h(3)) && lt(h(3), h(4)) && lt(h(4), h(5));
      const sellSig = gt(cur, 0) && gt(h(1), cur) && gt(h(1), 0) && gt(h(2), 0) && gt(h(3), 0) && gt(h(4), 0) && gt(h(5), 0) && gt(h(1), h(2)) && gt(h(2), h(3)) && gt(h(3), h(4)) && gt(h(4), h(5));
      if (sellSig)
        s.bgColors.push({ time: t, color: SELL_BG });
      else if (buySig)
        s.bgColors.push({ time: t, color: BUY_BG });
      if (buySig)
        s.markers.push({ time: t, position: "top", shape: "triangleUp", color: SHAPE_COL, size: "small" });
      if (sellSig)
        s.markers.push({ time: t, position: "bottom", shape: "triangleDown", color: SHAPE_COL, size: "small" });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice()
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
var EarlyMacdReversalIndicator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  EarlyMacdReversalIndicator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
