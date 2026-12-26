import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/stc-indicator-a-better-macd.ts
import { taStep, color } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  length: 12,
  fastLength: 26,
  slowLength: 50,
  factor: 0.5
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 12 },
  { id: "fastLength", type: "int", title: "FastLength", defval: 26 },
  { id: "slowLength", type: "int", title: "SlowLength", defval: 50 },
  { id: "factor", type: "float", title: "AAA", defval: 0.5 }
];
var LEVEL_COLOR = String(color.new("#787B86", 70));
var FILL_COLOR = String(color.new("#787B86", 96));
var UP_COLOR = String(color.new("#4CAF50", 20));
var DOWN_COLOR = String(color.new("#FF5252", 20));
var plotConfig = [
  { id: "plot0", title: "STC", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "Level 25", color: LEVEL_COLOR, lineWidth: 1 },
  { id: "plot2", title: "Level 75", color: LEVEL_COLOR, lineWidth: 1 }
];
var metadata = {
  title: "[SHK] Schaff Trend Cycle (STC)",
  shortTitle: "STC",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length, fastLength, slowLength, factor } = cfg;
  return {
    init() {
      const s = {
        fast: taStep.ema(fastLength),
        slow: taStep.ema(slowLength),
        ccc: new WindowExtreme(true, length),
        cHigh: new WindowExtreme(false, length),
        dLow: new WindowExtreme(true, length),
        dHigh: new WindowExtreme(false, length),
        stc: [],
        plots: [[], [], []],
        alertCalls: [],
        vars: { prevK1: NaN, prevD: NaN, prevK2: NaN, prevE: NaN },
        steps: [],
        lists: [],
        series: []
      };
      s.steps = [s.fast, s.slow, s.ccc, s.cHigh, s.dLow, s.dHigh];
      s.lists = [s.alertCalls];
      s.series = [s.stc, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const macd = (s.fast.step(b.close) ?? NaN) - (s.slow.step(b.close) ?? NaN);
      const ccc = s.ccc.step(macd);
      const cHigh = s.cHigh.step(macd);
      const range1 = cHigh - ccc;
      const k1 = gt(range1, 0) ? (macd - ccc) / range1 * 100 : isNaN(v.prevK1) ? 0 : v.prevK1;
      const ddd = isNaN(v.prevD) ? k1 : v.prevD + factor * (k1 - v.prevD);
      v.prevK1 = k1;
      v.prevD = ddd;
      const dLow = s.dLow.step(ddd);
      const dHigh = s.dHigh.step(ddd);
      const range = dHigh - dLow;
      const k2 = gt(range, 0) ? (ddd - dLow) / range * 100 : isNaN(v.prevK2) ? 0 : v.prevK2;
      const stc = isNaN(v.prevE) ? k2 : v.prevE + factor * (k2 - v.prevE);
      v.prevK2 = k2;
      v.prevE = stc;
      s.stc[i] = stc;
      const m = (j) => j >= 0 ? s.stc[j] : NaN;
      const t = b.time;
      if (le(m(i - 3), m(i - 2)) && gt(m(i - 2), m(i - 1)) && gt(m(i), 75))
        s.alertCalls.push({ time: t, message: "Red", freq: "once_per_bar" });
      if (ge(m(i - 3), m(i - 2)) && lt(m(i - 2), m(i - 1)) && lt(m(i), 25))
        s.alertCalls.push({ time: t, message: "Green", freq: "once_per_bar" });
      s.plots[0][i] = {
        time: b.time,
        value: Number.isFinite(stc) ? stc : NaN,
        color: i > 0 && gt(stc, s.stc[i - 1]) ? UP_COLOR : DOWN_COLOR
      };
      s.plots[1][i] = { time: b.time, value: 25 };
      s.plots[2][i] = { time: b.time, value: 75 };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice() },
        fills: [{ plot1: "plot1", plot2: "plot2", options: { color: FILL_COLOR } }],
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
var StcIndicatorABetterMacd = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  StcIndicatorABetterMacd,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
