import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/atr-based-zigzag-w-ema.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  atrLength: 14,
  atrMult: 5,
  lineSmoothLength: 50,
  upTrendColor: "rgb(0, 255, 132)",
  downTrendColor: "rgb(255, 0, 0)"
};
var inputConfig = [
  { id: "atrLength", type: "int", title: "ATR Length", defval: 14 },
  { id: "atrMult", type: "float", title: "ATR Multiplier", defval: 5 },
  { id: "lineSmoothLength", type: "int", title: "Line Smoothness (EMA Length)", defval: 50 },
  { id: "upTrendColor", type: "color", title: "Uptrend Line Color", defval: "rgb(0, 255, 132)" },
  { id: "downTrendColor", type: "color", title: "Downtrend Line Color", defval: "rgb(255, 0, 0)" }
];
var plotConfig = [
  { id: "plot0", title: "Trend Line", color: "rgb(0, 255, 132)", lineWidth: 3 }
];
var metadata = {
  title: "ATR Based Zigzag w EMA",
  shortTitle: "ATR Based Zigzag w EMA",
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
      const ema = taStep.ema(cfg.lineSmoothLength);
      const s = {
        atr,
        ema,
        plot0: [],
        barColors: [],
        steps: [atr, ema],
        // var float LL = na; var float HH = na; var int trend = 1
        vars: { LL: NaN, HH: NaN, trend: 1 },
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.barColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const { high, low } = b;
      const atr = s.atr.step(high, low, b.close);
      const smooth = s.ema.step((high + low) / 2);
      const v = s.vars;
      if (isNaN(v.LL))
        v.LL = low;
      if (isNaN(v.HH))
        v.HH = high;
      const band = atr * cfg.atrMult;
      if (v.trend > 0) {
        if (ge(high, v.HH))
          v.HH = high;
        else if (gt(v.HH - band, low)) {
          v.trend = -1;
          v.LL = low;
        }
      } else if (ge(v.LL, low)) {
        v.LL = low;
      } else if (gt(high, v.LL + band)) {
        v.trend = 1;
        v.HH = high;
      }
      const c = v.trend === 1 ? cfg.upTrendColor : cfg.downTrendColor;
      s.plot0[i] = { time: b.time, value: smooth, color: c };
      s.barColors[i] = { time: b.time, color: c };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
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
var AtrBasedZigzagWEma = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AtrBasedZigzagWEma,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
