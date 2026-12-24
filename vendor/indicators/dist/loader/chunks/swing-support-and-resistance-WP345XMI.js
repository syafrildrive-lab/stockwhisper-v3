import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  PivotStep,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/swing-support-and-resistance.ts
import { taStep, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Buy Alert", message: "Buy: Price broke above resistance" },
  { id: "alert1", title: "Sell Alert", message: "Sell: Price broke below support" }
];
var defaultInputs = {
  pivotLen: 10,
  showSupport: true,
  showResistance: true
};
var inputConfig = [
  { id: "pivotLen", type: "int", title: "Pivot Length", defval: 10 },
  { id: "showSupport", type: "bool", title: "Show Support", defval: true },
  { id: "showResistance", type: "bool", title: "Show Resistance", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Resistance", color: color.red, lineWidth: 2, style: "circles" },
  { id: "plot1", title: "Support", color: color.green, lineWidth: 2, style: "circles" }
];
var metadata = {
  title: "Swing Support and Resistance [Vijay]",
  shortTitle: "Swing Signal [Vijay]",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.pivotLen;
  const backShift = Number.isInteger(len) && len >= 0;
  return {
    init() {
      const s = {
        ph: new PivotStep(len, len, true),
        pl: new PivotStep(len, len, false),
        over: taStep.crossover(),
        under: taStep.crossunder(),
        resistance: [],
        support: [],
        plot0: [],
        plot1: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { r: NaN, s: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.ph, s.pl, s.over, s.under];
      s.lists = [s.markers, ...s.times];
      s.series = [s.resistance, s.support, s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const pivotHigh = s.ph.step(i, b.high);
      const pivotLow = s.pl.step(i, b.low);
      if (!isNaN(pivotHigh))
        v.r = pivotHigh;
      if (!isNaN(pivotLow))
        v.s = pivotLow;
      s.resistance[i] = v.r;
      s.support[i] = v.s;
      if (backShift && i - len >= 0) {
        const t = bars[i - len].time;
        s.plot0[i - len] = { time: t, value: cfg.showResistance ? v.r : NaN, color: color.red };
        s.plot1[i - len] = { time: t, value: cfg.showSupport ? v.s : NaN, color: color.green };
      }
      const buySignal = !!s.over.step(b.close, v.r);
      const sellSignal = !!s.under.step(b.close, v.s);
      const time = b.time;
      if (buySignal) {
        s.markers.push({
          time,
          position: "belowBar",
          shape: "triangleUp",
          color: color.green,
          text: "Buy",
          textColor: color.green,
          size: "small"
        });
      }
      if (sellSignal) {
        s.markers.push({
          time,
          position: "aboveBar",
          shape: "triangleDown",
          color: color.red,
          text: "Sell",
          textColor: color.red,
          size: "small"
        });
      }
      s.flags[0][i] = buySignal;
      s.flags[1][i] = sellSignal;
      if (buySignal)
        s.times[0].push(time);
      if (sellSignal)
        s.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      let plot0;
      let plot1;
      if (backShift) {
        plot0 = s.plot0.slice(0, Math.max(0, n - len));
        plot1 = s.plot1.slice(0, Math.max(0, n - len));
      } else {
        const interval = barInterval(bars);
        const shifted = (vals, show, col) => {
          const out = [];
          for (let i = 0; i < n; i++) {
            const t = barTime(bars, i - len, interval);
            if (isNaN(t))
              continue;
            out.push({ time: t, value: show ? vals[i] : NaN, color: col });
          }
          return out;
        };
        plot0 = shifted(s.resistance, cfg.showResistance, color.red);
        plot1 = shifted(s.support, cfg.showSupport, color.green);
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0, plot1 },
        markers: s.markers.slice(),
        // alertcondition(buySignal, 'Buy Alert') / alertcondition(sellSignal, 'Sell Alert')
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
var SwingSupportAndResistance = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SwingSupportAndResistance,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
