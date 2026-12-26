import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  WindowVwma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ema-vwma-atr-smoothed-buysell-tom-zeng-202509.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  ema1Len: 8,
  ema2Len: 21,
  ema3Len: 50,
  ema5Len: 200,
  atrPeriod: 21,
  atrMultip: 6.3,
  vwmaLen: 100,
  vwmaSrc: "close"
};
var inputConfig = [
  { id: "ema1Len", type: "int", title: "EMA 1", defval: 8 },
  { id: "ema2Len", type: "int", title: "EMA 2", defval: 21 },
  { id: "ema3Len", type: "int", title: "EMA 3", defval: 50 },
  { id: "ema5Len", type: "int", title: "EMA 5", defval: 200 },
  { id: "atrPeriod", type: "int", title: "ATR Period", defval: 21 },
  { id: "atrMultip", type: "float", title: "ATR Multiplier", defval: 6.3, min: 0.5, max: 1e3, step: 0.1 },
  { id: "vwmaLen", type: "int", title: "VWMA Smooth", defval: 100, min: 1 },
  { id: "vwmaSrc", type: "source", title: "VWMA Source", defval: "close" }
];
var VWMA_COLOR = String(color.new(color.blue, 60));
var LIME = String(color.new(color.lime, 0));
var RED = String(color.new(color.red, 0));
var plotConfig = [
  { id: "plot0", title: "EMA 1", color: color.red, lineWidth: 1 },
  { id: "plot1", title: "EMA 2", color: color.orange, lineWidth: 1 },
  { id: "plot2", title: "EMA 3", color: color.yellow, lineWidth: 1 },
  { id: "plot3", title: "EMA 5", color: color.blue, lineWidth: 1 },
  { id: "plot4", title: "ATR Trailing Stop", color: color.gray, lineWidth: 2 },
  { id: "plot5", title: "VWMA", color: VWMA_COLOR, lineWidth: 1 },
  { id: "plot6", title: "ATR-VWMA Avg", color: color.aqua, lineWidth: 2 }
];
var metadata = {
  title: "EMA + ATR Smoothed BuySell (merged) - Modified",
  shortTitle: "EMA_ATR_Combo_mod",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nz = (x, y) => isNaN(x) ? y : x;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const vwmaSrc = barSource(cfg.vwmaSrc);
  const fin = (x) => Number.isFinite(x) ? x : NaN;
  const EMA_COLORS = [color.red, color.orange, color.yellow, color.blue];
  return {
    fullRunReason: () => isBarSource(cfg.vwmaSrc) ? null : "source of another study",
    init() {
      const emas = [cfg.ema1Len, cfg.ema2Len, cfg.ema3Len, cfg.ema5Len].map((len) => taStep.ema(len));
      const atr = taStep.atr(cfg.atrPeriod);
      const vwma = new WindowVwma(cfg.vwmaLen);
      const s = {
        emas,
        atr,
        vwma,
        stop: [],
        plots: Array.from({ length: 7 }, () => []),
        flags: [[], []],
        markers: [],
        barColors: [],
        steps: [...emas, atr, vwma],
        vars: { pos: 0, isLong: false, isShort: false },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.barColors];
      s.series = [s.stop, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const time = b.time;
      const p = s.plots;
      for (let k = 0; k < 4; k++)
        p[k][i] = { time, value: fin(s.emas[k].step(b.close)), color: EMA_COLORS[k] };
      const xATR = s.atr.step(b.high, b.low, b.close);
      const nLoss = cfg.atrMultip * xATR;
      const c = b.close;
      const c1 = i > 0 ? bars[i - 1].close : NaN;
      const prevStop = nz(i > 0 ? s.stop[i - 1] : NaN, c1);
      let st;
      if (gt(c, prevStop) && gt(c1, prevStop))
        st = Math.max(prevStop, c - nLoss);
      else if (lt(c, prevStop) && lt(c1, prevStop))
        st = Math.min(prevStop, c + nLoss);
      else
        st = gt(c, prevStop) ? c - nLoss : c + nLoss;
      s.stop[i] = st;
      if (lt(c1, prevStop) && gt(c, st))
        v.pos = 1;
      else if (gt(c1, prevStop) && lt(c, st))
        v.pos = -1;
      const pos = v.pos;
      const LONG = !v.isLong && pos === 1;
      const SHORT = !v.isShort && pos === -1;
      s.flags[0][i] = LONG;
      s.flags[1][i] = SHORT;
      if (LONG) {
        v.isLong = true;
        v.isShort = false;
      }
      if (SHORT) {
        v.isLong = false;
        v.isShort = true;
      }
      if (v.isLong)
        s.barColors.push({ time, color: LIME });
      else if (v.isShort)
        s.barColors.push({ time, color: RED });
      if (LONG) {
        s.markers.push({ time, position: "belowBar", shape: "labelUp", color: color.green, text: "Buy", textColor: color.white, size: "normal" });
      }
      if (SHORT) {
        s.markers.push({ time, position: "aboveBar", shape: "labelDown", color: color.red, text: "Sell", textColor: color.white, size: "normal" });
      }
      const vwma = s.vwma.step(vwmaSrc(b), b.volume ?? NaN);
      const avg1 = isNaN(vwma) || isNaN(st) ? NaN : (vwma + st) / 2;
      p[4][i] = { time, value: fin(st), color: pos === 1 ? color.green : pos === -1 ? color.red : color.gray };
      p[5][i] = { time, value: fin(vwma), color: VWMA_COLOR };
      p[6][i] = { time, value: fin(avg1), color: color.aqua };
    },
    result(s, bars) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice(),
          plot5: p[5].slice(),
          plot6: p[6].slice()
        },
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        // alertcondition(LONG, "Buy Signal") / alertcondition(SHORT, "Sell Signal")
        alerts: alertStates(alertConditions, bars, s.flags)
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
  { id: "alert0", title: "Buy Signal", message: "Buy" },
  { id: "alert1", title: "Sell Signal", message: "Sell" }
];
var EmaVwmaAtrSmoothedBuysellTomZeng202509 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  EmaVwmaAtrSmoothedBuysellTomZeng202509,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
