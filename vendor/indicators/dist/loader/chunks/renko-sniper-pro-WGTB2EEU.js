import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/renko-sniper-pro.ts
import { taStep, color } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  emaFastLen: 9,
  emaSlowLen: 21,
  rsiLen: 14,
  atrLen: 10,
  factor: 3,
  lookback: 10,
  sweepBuffer: 0.1
};
var inputConfig = [
  { id: "emaFastLen", type: "int", title: "Fast EMA", defval: 9 },
  { id: "emaSlowLen", type: "int", title: "Slow EMA", defval: 21 },
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14 },
  { id: "atrLen", type: "int", title: "Supertrend ATR Length", defval: 10 },
  { id: "factor", type: "float", title: "Supertrend Factor", defval: 3 },
  { id: "lookback", type: "int", title: "Liquidity Lookback (bars)", defval: 10 },
  { id: "sweepBuffer", type: "float", title: "Sweep Sensitivity (%)", defval: 0.1 }
];
var plotConfig = [
  { id: "plot0", title: "EMA 9", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "EMA 21", color: color.yellow, lineWidth: 1 },
  { id: "plot2", title: "Supertrend", color: color.green, lineWidth: 1 }
];
var metadata = {
  title: "Renko Sniper PRO",
  shortTitle: "Renko Sniper PRO",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const finite = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const s = {
        fast: taStep.ema(cfg.emaFastLen),
        slow: taStep.ema(cfg.emaSlowLen),
        st: taStep.supertrend(cfg.factor, cfg.atrLen),
        hh: new WindowExtreme(false, cfg.lookback),
        ll: new WindowExtreme(true, cfg.lookback),
        rsi: taStep.rsi(cfg.rsiLen),
        plot0: [],
        plot1: [],
        plot2: [],
        markers: [],
        alertCalls: [],
        steps: [],
        vars: { prevFast: NaN, prevSlow: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.fast, s.slow, s.st, s.hh, s.ll, s.rsi];
      s.lists = [s.markers, s.alertCalls];
      s.series = [s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = s.vars;
      const emaFast = s.fast.step(b.close);
      const emaSlow = s.slow.step(b.close);
      const [supertrend, direction] = s.st.step(b.high, b.low, b.close);
      const highestHigh = s.hh.step(b.high);
      const lowestLow = s.ll.step(b.low);
      const rsi = s.rsi.step(b.close);
      s.plot0[i] = { time: b.time, value: finite(emaFast) };
      s.plot1[i] = { time: b.time, value: finite(emaSlow) };
      s.plot2[i] = { time: b.time, value: finite(supertrend), color: eq(direction, 1) ? color.green : color.red };
      const liquiditySweepLow = lt(b.low, lowestLow) && gt(b.close, lowestLow);
      const liquiditySweepHigh = gt(b.high, highestHigh) && lt(b.close, highestHigh);
      const bullCross = i > 0 && gt(emaFast, emaSlow) && !gt(v.prevFast, v.prevSlow) && !isNaN(v.prevFast) && !isNaN(v.prevSlow);
      const bearCross = i > 0 && lt(emaFast, emaSlow) && !lt(v.prevFast, v.prevSlow) && !isNaN(v.prevFast) && !isNaN(v.prevSlow);
      v.prevFast = emaFast;
      v.prevSlow = emaSlow;
      const longCondition = liquiditySweepLow && bullCross && gt(b.close, emaSlow) && eq(direction, 1) && gt(rsi, 50);
      const shortCondition = liquiditySweepHigh && bearCross && lt(b.close, emaSlow) && eq(direction, -1) && lt(rsi, 50);
      if (longCondition) {
        s.alertCalls.push({ time: t, message: "\u{1F7E2} LONG SWEEP: Liquidity Grab + Bullish Confirmation", freq: "once_per_bar_close" });
      }
      if (shortCondition) {
        s.alertCalls.push({ time: t, message: "\u{1F534} SHORT SWEEP: Liquidity Grab + Bearish Confirmation", freq: "once_per_bar_close" });
      }
      if (liquiditySweepLow) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: color.green, size: "small" });
      }
      if (liquiditySweepHigh) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: color.red, size: "small" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        markers: s.markers.slice(),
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
var RenkoSniperPro = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  RenkoSniperPro,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
