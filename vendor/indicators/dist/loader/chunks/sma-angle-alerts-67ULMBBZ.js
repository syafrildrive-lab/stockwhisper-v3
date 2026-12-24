import {
  WindowSma,
  WindowVwma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/sma-angle-alerts.ts
import { ta, taStep, Series, color } from "oakscriptjs";
var defaultInputs = {
  maType: "SMA",
  maLength: 9,
  angleThreshold: 35,
  barsToCheck: 5
};
var inputConfig = [
  { id: "maType", type: "string", title: "MA Type", defval: "SMA", options: ["SMA", "EMA", "WMA", "VWMA"] },
  { id: "maLength", type: "int", title: "MA Length", defval: 9 },
  { id: "angleThreshold", type: "float", title: "Angle Threshold (Degrees)", defval: 35 },
  { id: "barsToCheck", type: "int", title: "Bars to Check for Slope", defval: 5 }
];
var plotConfig = [
  { id: "plot0", title: "Selected MA", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "Slope Angle (\xB0)", color: color.orange, lineWidth: 1 }
];
var metadata = {
  title: "MA Angle Alerts (SMA, EMA, VWMA, WMA)",
  shortTitle: "MA Angle Alerts (SMA, EMA, VWMA, WMA)",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var upBg = String(color.new(color.green, 85));
var downBg = String(color.new(color.red, 85));
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { maType, maLength, angleThreshold, barsToCheck } = cfg;
  const future = barsToCheck < 0;
  const maOf = () => {
    if (maType === "EMA")
      return taStep.ema(maLength);
    if (maType === "WMA") {
      const m = taStep.wma();
      return { step: (v) => m.step(v, maLength), commit: () => m.commit() };
    }
    if (maType === "VWMA")
      return new WindowVwma(maLength);
    return new WindowSma(maLength);
  };
  const maArray = (bars) => {
    const A = (s) => s.toArray().map((v) => v ?? NaN);
    const close = Series.fromArray(bars, bars.map((b) => b.close));
    if (maType === "EMA")
      return A(ta.ema(close, maLength));
    if (maType === "WMA")
      return A(ta.wma(close, maLength));
    if (maType === "VWMA")
      return A(ta.vwma(close, maLength, Series.fromArray(bars, bars.map((b) => b.volume ?? NaN))));
    return A(ta.sma(close, maLength));
  };
  return {
    fullRunReason: () => future ? "negative slope length (values of later bars)" : null,
    init(bars) {
      const pre = future ? maArray(bars) : null;
      const maStep = pre ? null : maOf();
      const s = {
        pre,
        maStep,
        ma: [],
        plot0: [],
        plot1: [],
        bgColors: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: maStep ? [maStep] : [],
        vars: { lastAngleUp: false, lastAngleDown: false },
        lists: [],
        series: []
      };
      s.lists = [s.bgColors, s.markers, ...s.times];
      s.series = [s.ma, s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const ma = s.pre ?? s.ma;
      if (!s.pre)
        s.ma[i] = s.maStep.step(b.close, b.volume ?? NaN);
      const prev = i - barsToCheck >= 0 ? ma[i - barsToCheck] : NaN;
      const maSlope = (ma[i] - prev) / barsToCheck;
      const slopeAngle = Math.atan(maSlope) * (180 / Math.PI);
      const angleUp = gt(slopeAngle, angleThreshold);
      const angleDown = lt(slopeAngle, -angleThreshold);
      const angleUpAlert = angleUp && !s.vars.lastAngleUp;
      const angleDownAlert = angleDown && !s.vars.lastAngleDown;
      s.flags[0][i] = angleUpAlert;
      s.flags[1][i] = angleDownAlert;
      if (angleUpAlert)
        s.times[0].push(t);
      if (angleDownAlert)
        s.times[1].push(t);
      s.vars.lastAngleUp = angleUp;
      s.vars.lastAngleDown = angleDown;
      s.plot0[i] = { time: t, value: ma[i] };
      s.plot1[i] = { time: t, value: Number.isFinite(slopeAngle) ? slopeAngle : NaN };
      if (angleDownAlert)
        s.bgColors.push({ time: t, color: downBg });
      else if (angleUpAlert)
        s.bgColors.push({ time: t, color: upBg });
      if (angleUpAlert) {
        s.markers.push({ time: t, position: "belowBar", shape: "labelUp", color: color.green, text: "UP", textColor: color.blue });
      }
      if (angleDownAlert) {
        s.markers.push({ time: t, position: "aboveBar", shape: "labelDown", color: color.red, text: "DOWN", textColor: color.blue });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: [
          { value: angleThreshold, options: { title: "Upper Threshold", color: color.green, linestyle: "dotted" } },
          { value: -angleThreshold, options: { title: "Lower Threshold", color: color.red, linestyle: "dotted" } }
        ],
        bgColors: s.bgColors.slice(),
        markers: s.markers.slice(),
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
  { id: "alert0", title: "MA Angling Up", message: "MA is angling up beyond threshold." },
  { id: "alert1", title: "MA Angling Down", message: "MA is angling down beyond threshold." }
];
var SmaAngleAlerts = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SmaAngleAlerts,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
