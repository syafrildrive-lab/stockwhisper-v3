import {
  WindowSma,
  WindowSum,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/asdqwe123-2-0.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  atrPeriod: 10,
  factor: 3,
  x1: 40,
  alpha: 0.9,
  atrBandPeriod: 14,
  atrMultiplierUpper: 1.5,
  atrMultiplierLower: 1.5
};
var inputConfig = [
  { id: "atrPeriod", type: "int", title: "Supertrend ATR Length", defval: 10 },
  { id: "factor", type: "float", title: "Supertrend Factor", defval: 3, step: 0.01 },
  { id: "x1", type: "int", title: "Period", defval: 40 },
  { id: "alpha", type: "float", title: "Alpha", defval: 0.9, step: 0.1 },
  { id: "atrBandPeriod", type: "int", title: "ATR Period", defval: 14, min: 1 },
  { id: "atrMultiplierUpper", type: "float", title: "ATR Multiplier Upper", defval: 1.5 },
  { id: "atrMultiplierLower", type: "float", title: "ATR Multiplier Lower", defval: 1.5 }
];
var plotConfig = [
  { id: "plot0", title: "Upper ATR Band", color: color.green, lineWidth: 1 },
  { id: "plot1", title: "Lower ATR Band", color: color.red, lineWidth: 1 }
];
var metadata = {
  title: "Purple Cloud 2.0 [ATP]",
  shortTitle: "Purple Cloud 2.0 [ATP]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var vwma = (num, den, len) => {
  const d = den / len;
  return d === 0 || Number.isNaN(d) ? NaN : num / len / d;
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const x1 = cfg.x1;
  const lenA = Math.ceil(x1 / 4);
  const lenB = Math.ceil(x1 / 2);
  return {
    init() {
      const s = {
        atrX: taStep.atr(x1),
        atrBand: taStep.atr(cfg.atrBandPeriod),
        sums: [lenA, lenA, lenA, lenB, lenB, lenB, x1, x1].map((len) => new WindowSum(len)),
        sma: new WindowSma(x1),
        plot0: [],
        plot1: [],
        markers: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { b1Prev: NaN, xsPrev: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.atrX, s.atrBand, ...s.sums, s.sma];
      s.lists = [s.markers, s.barColors, ...s.times];
      s.series = [s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const bar = bars[i];
      const t = bar.time;
      const c = bar.close;
      const vol = bar.volume ?? NaN;
      const hl2v = (bar.high + bar.low) / 2 * vol;
      const x2 = s.atrX.step(bar.high, bar.low, c) * cfg.alpha;
      const w = s.sums;
      const volA = w[2].step(vol);
      const volB = w[5].step(vol);
      const vA = vwma(w[0].step(hl2v * vol), volA, lenA);
      const vVolA = vwma(w[1].step(vol * vol), volA, lenA);
      const vB = vwma(w[3].step(hl2v * vol), volB, lenB);
      const vVolB = vwma(w[4].step(vol * vol), volB, lenB);
      const a3 = 2 * (vA / vVolA) - vB / vVolB;
      const a4 = vwma(w[6].step(a3 * vol), w[7].step(vol), x1);
      const smaClose = s.sma.step(c);
      const atrBand = s.atrBand.step(bar.high, bar.low, c);
      const xh = c + x2;
      const xl = c - x2;
      const b1 = isNaN(v.b1Prev) ? smaClose : (v.b1Prev * (x1 - 1) + c) / x1;
      const buy = le(a4, xl) && gt(c, b1);
      const sell = ge(a4, xh) && lt(c, b1);
      const xs = buy ? 1 : sell ? -1 : v.xsPrev;
      const changed = !isNaN(xs) && !isNaN(v.xsPrev) && xs !== v.xsPrev;
      const long = buy && changed;
      const short = sell && changed;
      s.flags[0][i] = long;
      s.flags[1][i] = short;
      if (long)
        s.times[0].push(t);
      if (short)
        s.times[1].push(t);
      if (xs === 1)
        s.barColors.push({ time: t, color: color.green });
      else if (xs === -1)
        s.barColors.push({ time: t, color: color.red });
      if (long) {
        s.markers.push({
          time: t,
          position: "belowBar",
          shape: "labelUp",
          color: color.green,
          text: "BUY",
          textColor: color.white,
          size: "tiny"
        });
      }
      if (short) {
        s.markers.push({
          time: t,
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "SELL",
          textColor: color.white,
          size: "tiny"
        });
      }
      s.plot0[i] = { time: t, value: c + atrBand * cfg.atrMultiplierUpper };
      s.plot1[i] = { time: t, value: c - atrBand * cfg.atrMultiplierLower };
      v.b1Prev = b1;
      v.xsPrev = xs;
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "PC Long", message: "PC Long" },
  { id: "alert1", title: "PC Short", message: "PC Short" }
];
var PurpleCloud20Atp = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  PurpleCloud20Atp,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
