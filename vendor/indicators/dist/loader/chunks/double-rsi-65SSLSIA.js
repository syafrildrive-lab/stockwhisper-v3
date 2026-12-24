import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/double-rsi.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  barColor: true,
  glow: true,
  length: 13,
  longThreshold: 59,
  shortThreshold: 52
};
var inputConfig = [
  { id: "barColor", type: "bool", title: "Bar Color", defval: true },
  { id: "glow", type: "bool", title: "Make it Glow?", defval: true },
  { id: "length", type: "int", title: "DRSI Length", defval: 13 },
  { id: "longThreshold", type: "int", title: "Long Threshold", defval: 59 },
  { id: "shortThreshold", type: "int", title: "Short Threshold", defval: 52 }
];
var plotConfig = [
  { id: "plot0", title: "DRSI", color: String(color.new(color.lime, 30)), lineWidth: 1 },
  { id: "plot1", title: "DRSI", color: String(color.new(color.lime, 30)), lineWidth: 2 },
  { id: "plot2", title: "DRSI", color: String(color.new(color.lime, 80)), lineWidth: 10 },
  { id: "plot3", title: "DRSI", color: String(color.new(color.lime, 85)), lineWidth: 16 }
];
var metadata = {
  title: "Double RSI",
  shortTitle: "DRSI",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const TRANSP = [30, 30, 80, 85];
  return {
    init() {
      const rsi = taStep.rsi(cfg.length);
      const rsi2 = taStep.rsi(cfg.length);
      const s = {
        rsi,
        rsi2,
        plots: TRANSP.map(() => []),
        candles: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [rsi, rsi2],
        vars: { T: NaN, col: null, lastT: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [...s.plots, s.candles, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const rsi = s.rsi.step(b.close);
      const drsi = 2 * rsi - s.rsi2.step(rsi);
      const T = gt(drsi, cfg.longThreshold) ? 1 : lt(drsi, cfg.shortThreshold) ? -1 : v.T;
      const col = gt(T, 0) ? color.lime : lt(T, 0) ? color.red : v.col;
      v.T = T;
      v.col = col;
      const value = Number.isFinite(drsi) ? drsi : NaN;
      TRANSP.forEach((t, k) => {
        s.plots[k][i] = { time: b.time, value, color: cfg.glow ? String(color.new(col, t)) : "transparent" };
      });
      const c = cfg.barColor && col !== null ? col : "transparent";
      s.candles[i] = {
        time: b.time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: c,
        wickColor: c,
        borderColor: c,
        forceOverlay: true
      };
      let buy = false;
      let sell = false;
      if (!isNaN(T)) {
        if (!isNaN(v.lastT)) {
          if (T > 0 && v.lastT <= 0) {
            buy = true;
            s.markers.push({
              time: b.time,
              position: "belowBar",
              shape: "triangleUp",
              color: "#00ffbf",
              size: "tiny",
              forceOverlay: true
            });
          }
          if (T < 0 && v.lastT >= 0) {
            sell = true;
            s.markers.push({
              time: b.time,
              position: "aboveBar",
              shape: "triangleDown",
              color: "#ff0040",
              size: "tiny",
              forceOverlay: true
            });
          }
        }
        v.lastT = T;
      }
      s.flags[0][i] = buy;
      s.flags[1][i] = sell;
      if (buy)
        s.times[0].push(b.time);
      if (sell)
        s.times[1].push(b.time);
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice() },
        hlines: [
          { value: cfg.longThreshold, options: { title: "Long Threshold", color: color.lime, linestyle: "dashed" } },
          { value: cfg.shortThreshold, options: { title: "Short Threshold", color: color.red, linestyle: "dashed" } }
        ],
        markers: s.markers.slice(),
        plotCandles: { barColor: s.candles.slice() },
        // alertcondition(ta.crossover(T, 0), "DRSI: Buy") / alertcondition(ta.crossunder(T, 0), "DRSI: Sell")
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
  { id: "alert0", title: "DRSI: Buy", message: "DRSI Buy Signal" },
  { id: "alert1", title: "DRSI: Sell", message: "DRSI Sell Signal" }
];
var DoubleRsi = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  DoubleRsi,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
