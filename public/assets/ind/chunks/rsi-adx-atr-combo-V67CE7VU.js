import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-adx-atr-combo.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  rsiLen: 14,
  rsiSource: "close",
  rsiLower: 40,
  rsiUpper: 60,
  adxLen: 14,
  adxThreshold: 20,
  atrLen: 14,
  atrThreshold: 2.5
};
var inputConfig = [
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "rsiSource", type: "source", title: "RSI Source", defval: "close" },
  { id: "rsiLower", type: "int", title: "RSI Lower Bound", defval: 40 },
  { id: "rsiUpper", type: "int", title: "RSI Upper Bound", defval: 60 },
  { id: "adxLen", type: "int", title: "ADX Length", defval: 14 },
  { id: "adxThreshold", type: "int", title: "ADX Threshold", defval: 20 },
  { id: "atrLen", type: "int", title: "ATR Length", defval: 14 },
  { id: "atrThreshold", type: "float", title: "ATR Threshold", defval: 2.5 }
];
var plotConfig = [
  { id: "plot0", title: "RSI", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "ADX", color: color.orange, lineWidth: 1 },
  { id: "plot2", title: "ATR", color: color.purple, lineWidth: 1 }
];
var metadata = {
  title: "RSI + ADX + ATR Combo",
  shortTitle: "RSI_ADX_ATR",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const src = barSource(cfg.rsiSource);
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const signal = String(color.new(color.fuchsia, 85));
  return {
    fullRunReason: () => isBarSource(cfg.rsiSource) ? null : "source of another study",
    init() {
      const rsi = taStep.rsi(cfg.rsiLen);
      const tr = taStep.tr(false);
      const atrADX = taStep.rma(cfg.adxLen);
      const plusRma = taStep.rma(cfg.adxLen);
      const minusRma = taStep.rma(cfg.adxLen);
      const adx = taStep.rma(cfg.adxLen);
      const atr = taStep.atr(cfg.atrLen);
      const s = {
        rsi,
        tr,
        atrADX,
        plusRma,
        minusRma,
        adx,
        atr,
        plots: [[], [], []],
        flags: [],
        times: [],
        bgColors: [],
        steps: [rsi, tr, atrADX, plusRma, minusRma, adx, atr],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.times, s.bgColors];
      s.series = [...s.plots, s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const rsi = s.rsi.step(src(b));
      const up = i > 0 ? b.high - bars[i - 1].high : NaN;
      const down = i > 0 ? bars[i - 1].low - b.low : NaN;
      const plusDM = gt(up, down) && gt(up, 0) ? up : 0;
      const minusDM = gt(down, up) && gt(down, 0) ? down : 0;
      const atrADX = s.atrADX.step(s.tr.step(b.high, b.low, b.close));
      const plusRma = s.plusRma.step(plusDM);
      const minusRma = s.minusRma.step(minusDM);
      const plusDI = 100 * plusRma / atrADX;
      const minusDI = 100 * minusRma / atrADX;
      const dx = 100 * Math.abs(plusDI - minusDI) / (plusDI + minusDI);
      const adx = s.adx.step(dx);
      const atr = s.atr.step(b.high, b.low, b.close);
      const rsiCond = gt(rsi, cfg.rsiLower) && lt(rsi, cfg.rsiUpper);
      const adxCond = lt(adx, cfg.adxThreshold);
      const atrCond = lt(atr, cfg.atrThreshold);
      const comboSignal = rsiCond && adxCond && atrCond;
      s.flags[i] = comboSignal;
      if (comboSignal) {
        s.bgColors.push({ time: b.time, color: signal });
        s.times.push(b.time);
      }
      s.plots[0][i] = { time: b.time, value: fin(rsi) };
      s.plots[1][i] = { time: b.time, value: fin(adx) };
      s.plots[2][i] = { time: b.time, value: fin(atr) };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice() },
        hlines: [
          { value: cfg.rsiLower, options: { title: "RSI Lower", color: color.green, linestyle: "dashed" } },
          { value: cfg.rsiUpper, options: { title: "RSI Upper", color: color.red, linestyle: "dashed" } },
          { value: cfg.adxThreshold, options: { title: "ADX Threshold", color: color.gray, linestyle: "dashed" } }
        ],
        bgColors: s.bgColors.slice(),
        // alertcondition(comboSignal, "All Conditions Met")
        alerts: liveAlertStates(alertConditions, [s.times], [n > 0 && s.flags[n - 1]])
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
  { id: "alert0", title: "All Conditions Met", message: "RSI, ADX, and ATR conditions are all satisfied." }
];
var RsiAdxAtrCombo = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  RsiAdxAtrCombo,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
