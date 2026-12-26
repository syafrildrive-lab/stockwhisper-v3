import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trend-trader.ts
import { taStep, color } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  length: 21,
  multiplier: 3
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 21, min: 1 },
  { id: "multiplier", type: "float", title: "Multiplier", defval: 3, min: 1e-6 }
];
var plotConfig = [
  { id: "plot0", title: "Trend Trader Strategy", color: color.blue, lineWidth: 1 }
];
var metadata = {
  title: "Trend Trader Strategy",
  shortTitle: "Trend Trader Strategy",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const { length, multiplier } = { ...defaultInputs, ...inputs };
  const red = color.red;
  const green = color.green;
  const blue = color.blue;
  return {
    init() {
      const atr = taStep.atr(1);
      const wma = taStep.wma();
      const hi = new WindowExtreme(false, length);
      const lo = new WindowExtreme(true, length);
      const s = {
        atr,
        wma,
        hi,
        lo,
        plot0: [],
        barColors: [],
        alertCalls: [],
        steps: [atr, wma, hi, lo],
        vars: { avgTR1: NaN, highest1: NaN, lowest1: NaN, ret1: NaN, posPrev: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.barColors, s.alertCalls];
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const close = b.close;
      const avgTR = s.wma.step(s.atr.step(b.high, b.low, b.close), length);
      const highestC = s.hi.step(b.high);
      const lowestC = s.lo.step(b.low);
      const hiLimit = i > 0 ? v.highest1 - v.avgTR1 * multiplier : NaN;
      const loLimit = i > 0 ? v.lowest1 + v.avgTR1 * multiplier : NaN;
      const ret1 = v.ret1;
      const ret = gt(close, hiLimit) && gt(close, loLimit) ? hiLimit : lt(close, loLimit) && lt(close, hiLimit) ? loLimit : isNaN(ret1) ? close : ret1;
      const posPrev = v.posPrev;
      const pos = gt(close, ret) ? 1 : lt(close, ret) ? -1 : isNaN(posPrev) ? 0 : posPrev;
      const t = b.time;
      if (!isNaN(posPrev) && pos !== posPrev && pos === 1)
        s.alertCalls.push({ time: t, message: "Color changed - Buy", freq: "once_per_bar_close" });
      if (!isNaN(posPrev) && pos !== posPrev && pos === -1)
        s.alertCalls.push({ time: t, message: "Color changed - Sell", freq: "once_per_bar_close" });
      s.barColors.push({ time: t, color: pos === -1 ? red : pos === 1 ? green : blue, id: "barcolor0" });
      s.plot0[i] = { time: b.time, value: ret, color: blue };
      v.avgTR1 = avgTR;
      v.highest1 = highestC;
      v.lowest1 = lowestC;
      v.ret1 = ret;
      v.posPrev = pos;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        barColors: s.barColors.slice(),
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
var TrendTrader = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, hasAlertFunction };
export {
  TrendTrader,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
