import {
  PivotStep,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/pivot-point-supertrend.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  pivotLen: 2,
  atrFactor: 3,
  atrLen: 10,
  showPivot: false,
  showLabel: true,
  showCl: false,
  showSr: false
};
var inputConfig = [
  { id: "pivotLen", type: "int", title: "Pivot Point Period", defval: 2, min: 1, max: 50 },
  { id: "atrFactor", type: "float", title: "ATR Factor", defval: 3, min: 1, step: 0.1 },
  { id: "atrLen", type: "int", title: "ATR Period", defval: 10, min: 1 },
  { id: "showPivot", type: "bool", title: "Show Pivot Points", defval: false },
  { id: "showLabel", type: "bool", title: "Show Buy/Sell Labels", defval: true },
  { id: "showCl", type: "bool", title: "Show PP Center Line", defval: false },
  { id: "showSr", type: "bool", title: "Show Support/Resistance", defval: false }
];
var LIME = "#00E676";
var RED = "#FF5252";
var BLUE = "#2196F3";
var plotConfig = [
  { id: "plot0", title: "PP SuperTrend", color: LIME, lineWidth: 2 },
  { id: "plot1", title: "Center Line", color: BLUE, lineWidth: 1 },
  { id: "plot2", title: "Support", color: LIME, lineWidth: 1, style: "circles" },
  { id: "plot3", title: "Resistance", color: RED, lineWidth: 1, style: "circles" }
];
var metadata = {
  title: "Pivot Point SuperTrend",
  shortTitle: "PPST",
  overlay: true
};
function study(inputs) {
  const { pivotLen: prd, atrFactor: Factor, atrLen: Pd, showPivot, showLabel, showCl, showSr } = { ...defaultInputs, ...inputs };
  const isPivot = (v) => v != null && !isNaN(v) && v !== 0;
  return {
    init() {
      const s = {
        ph: new PivotStep(prd, prd, true),
        pl: new PivotStep(prd, prd, false),
        atr: taStep.atr(Pd),
        trend: [],
        plots: Array.from({ length: 4 }, () => []),
        markers: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: { center: NaN, prevTUp: NaN, prevTDown: NaN, support: NaN, resistance: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.ph, s.pl, s.atr];
      s.lists = [s.markers, ...s.times];
      s.series = [s.trend, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const ph = s.ph.step(i, b.high);
      const pl = s.pl.step(i, b.low);
      const lastpp = isPivot(ph) ? ph : isPivot(pl) ? pl : NaN;
      if (isPivot(lastpp)) {
        v.center = isNaN(v.center) ? lastpp : (v.center * 2 + lastpp) / 3;
      }
      const center = v.center;
      const atr = s.atr.step(b.high, b.low, b.close);
      const Up = center - Factor * atr;
      const Dn = center + Factor * atr;
      const close1 = i > 0 ? bars[i - 1].close : NaN;
      const TUp = close1 > v.prevTUp ? Math.max(Up, v.prevTUp) : Up;
      const TDown = close1 < v.prevTDown ? Math.min(Dn, v.prevTDown) : Dn;
      const close = b.close;
      const trend = close > v.prevTDown ? 1 : close < v.prevTUp ? -1 : i > 0 ? s.trend[i - 1] : 1;
      s.trend[i] = trend;
      const tsl = trend === 1 ? TUp : TDown;
      v.prevTUp = TUp;
      v.prevTDown = TDown;
      if (isPivot(pl))
        v.support = pl;
      if (isPivot(ph))
        v.resistance = ph;
      const t1 = i > 0 ? s.trend[i - 1] : 0;
      const lineColor = trend === 1 && t1 === 1 ? LIME : trend === -1 && t1 === -1 ? RED : "transparent";
      s.plots[0][i] = { time: b.time, value: tsl, color: lineColor };
      if (!showCl)
        s.plots[1][i] = { time: b.time, value: NaN };
      else {
        const hl2 = (b.high + b.low) / 2;
        s.plots[1][i] = { time: b.time, value: center, color: center < hl2 ? BLUE : RED };
      }
      s.plots[2][i] = { time: b.time, value: NaN };
      s.plots[3][i] = { time: b.time, value: NaN };
      if (i >= prd) {
        const back = bars[i - prd].time;
        s.plots[2][i - prd] = { time: back, value: showSr && isPivot(v.support) ? v.support : NaN };
        s.plots[3][i - prd] = { time: back, value: showSr && isPivot(v.resistance) ? v.resistance : NaN };
      }
      if (showPivot && i >= prd) {
        if (isPivot(ph)) {
          s.markers.push({ time: bars[i - prd].time, position: "aboveBar", shape: "labelDown", color: "transparent", text: "H", textColor: RED });
        }
        if (isPivot(pl)) {
          s.markers.push({ time: bars[i - prd].time, position: "belowBar", shape: "labelDown", color: "transparent", text: "L", textColor: LIME });
        }
      }
      if (showLabel && i > 0 && !isNaN(tsl)) {
        if (trend === 1 && s.trend[i - 1] === -1) {
          s.markers.push({
            time: b.time,
            position: "atPriceBottom",
            price: tsl,
            shape: "labelUp",
            color: LIME,
            text: "Buy",
            textColor: "#000000",
            size: "tiny"
          });
        }
        if (trend === -1 && s.trend[i - 1] === 1) {
          s.markers.push({
            time: b.time,
            position: "atPriceTop",
            price: tsl,
            shape: "labelDown",
            color: RED,
            text: "Sell",
            textColor: "#FFFFFF",
            size: "tiny"
          });
        }
      }
      const prev = i > 0 ? s.trend[i - 1] : NaN;
      const buy = i > 0 && trend === 1 && prev === -1;
      const sell = i > 0 && trend === -1 && prev === 1;
      const changed = i > 0 && trend !== prev;
      s.flags[0][i] = buy;
      s.flags[1][i] = sell;
      s.flags[2][i] = changed;
      if (buy)
        s.times[0].push(b.time);
      if (sell)
        s.times[1].push(b.time);
      if (changed)
        s.times[2].push(b.time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plots[0].slice(), "plot1": s.plots[1].slice(), "plot2": s.plots[2].slice(), "plot3": s.plots[3].slice() },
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
  { id: "alert0", title: "Buy Signal", message: "Buy Signal" },
  { id: "alert1", title: "Sell Signal", message: "Sell Signal" },
  { id: "alert2", title: "Trend Changed", message: "Trend Changed" }
];
var PivotPointSupertrend = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  PivotPointSupertrend,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
