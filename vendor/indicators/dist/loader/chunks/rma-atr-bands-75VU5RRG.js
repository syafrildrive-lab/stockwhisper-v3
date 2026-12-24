import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rma-atr-bands.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  maSrc: "high",
  maLength: 14,
  atrLength: 13,
  upperMult: 0.4,
  lowerMult: 1.6,
  showATRBands: true,
  colorBars: true,
  showSignals: true
};
var inputConfig = [
  { id: "maSrc", type: "source", title: "Source", defval: "high" },
  { id: "maLength", type: "int", title: "Length", defval: 14, min: 1 },
  { id: "atrLength", type: "int", title: "ATR Length", defval: 13, min: 1 },
  { id: "upperMult", type: "float", title: "Upper ATR Multiplier", defval: 0.4, step: 0.1 },
  { id: "lowerMult", type: "float", title: "Lower ATR Multiplier", defval: 1.6, step: 0.1 },
  { id: "showATRBands", type: "bool", title: "Show ATR Bands", defval: true },
  { id: "colorBars", type: "bool", title: "Color Bars", defval: true },
  { id: "showSignals", type: "bool", title: "Show Signals", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "MA", color: "#787B86", lineWidth: 2 },
  { id: "plot1", title: "Upper ATR Band", color: "#787B86", lineWidth: 1 },
  { id: "plot2", title: "Lower ATR Band", color: "#787B86", lineWidth: 1 }
];
var metadata = {
  title: "RMA ATR Bands",
  shortTitle: "RMA ATR Bands",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.maSrc);
  const longColor = "#39FF14";
  const shortColor = "#8A2BE2";
  return {
    fullRunReason: () => isBarSource(cfg.maSrc) ? null : "source of another study",
    init() {
      const ma = taStep.rma(cfg.maLength);
      const atr = taStep.atr(cfg.atrLength);
      const s = {
        ma,
        atr,
        maPlot: [],
        upperPlot: [],
        lowerPlot: [],
        fillColors: [],
        markers: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [ma, atr],
        vars: { trend: 0, prevTrend: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.barColors, ...s.times];
      s.series = [s.maPlot, s.upperPlot, s.lowerPlot, s.fillColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const t = b.time;
      const ma = s.ma.step(value(b));
      const atr = s.atr.step(b.high, b.low, b.close);
      const upperLine = ma + atr * cfg.upperMult;
      const lowerLine = ma - atr * cfg.lowerMult;
      let trend = v.trend;
      if (gt(b.close, upperLine))
        trend = 1;
      if (lt(b.close, lowerLine))
        trend = -1;
      v.trend = trend;
      const prevTrend = v.prevTrend;
      const longSignal = trend === 1 && !isNaN(prevTrend) && prevTrend !== 1;
      const shortSignal = trend === -1 && !isNaN(prevTrend) && prevTrend !== -1;
      v.prevTrend = trend;
      const flags = [longSignal, shortSignal];
      for (let k = 0; k < 2; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(t);
      }
      const bandColor = trend === 1 ? longColor : trend === -1 ? shortColor : color.gray;
      s.maPlot[i] = { time: t, value: ma, color: bandColor };
      s.upperPlot[i] = { time: t, value: cfg.showATRBands ? upperLine : NaN, color: bandColor };
      s.lowerPlot[i] = { time: t, value: cfg.showATRBands ? lowerLine : NaN, color: bandColor };
      s.fillColors[i] = cfg.showATRBands ? String(color.new(bandColor, 88)) : "transparent";
      if (cfg.showSignals && longSignal) {
        s.markers.push({
          time: t,
          position: "belowBar",
          shape: "triangleUp",
          color: longColor,
          text: "LONG",
          textColor: color.white,
          size: "small"
        });
      }
      if (cfg.showSignals && shortSignal) {
        s.markers.push({
          time: t,
          position: "aboveBar",
          shape: "triangleDown",
          color: shortColor,
          text: "SHORT",
          textColor: color.white,
          size: "small"
        });
      }
      if (cfg.colorBars)
        s.barColors.push({ time: t, color: bandColor });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.maPlot.slice(), plot1: s.upperPlot.slice(), plot2: s.lowerPlot.slice() },
        // fill(maPlot, upperPlot / lowerPlot, color = showATRBands ? color.new(bandColor, 88) : na)
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { title: "Upper Fill" }, colors: s.fillColors.slice() },
          { plot1: "plot0", plot2: "plot2", options: { title: "Lower Fill" }, colors: s.fillColors.slice() }
        ],
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        // alertcondition(longSignal, "RMA ATR Bands Long") / alertcondition(shortSignal, "RMA ATR Bands Short")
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
  { id: "alert0", title: "RMA ATR Bands Long", message: "RMA ATR Bands Long Signal on {{ticker}}" },
  { id: "alert1", title: "RMA ATR Bands Short", message: "RMA ATR Bands Short Signal on {{ticker}}" }
];
var RMAATRBands = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  RMAATRBands,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
