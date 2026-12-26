import {
  WindowExtreme,
  WindowSum,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/martell-mnq-quantum-scalper-pro.ts
import { taStep, color } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [
  { id: "plot0", title: "ALMA Macro Trend", color: String(color.new(color.blue, 20)), lineWidth: 2 },
  { id: "plot1", title: "Long SL", color: color.red, lineWidth: 2, style: "linebr" },
  { id: "plot2", title: "Long TP", color: color.green, lineWidth: 2, style: "linebr" },
  { id: "plot3", title: "Short SL", color: color.red, lineWidth: 2, style: "linebr" },
  { id: "plot4", title: "Short TP", color: color.green, lineWidth: 2, style: "linebr" }
];
var metadata = {
  title: "Martell MNQ Quantum Scalper Pro",
  shortTitle: "Martell MNQ Quantum Scalper Pro",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
var ALMA_LENGTH = 150;
var ALMA_OFFSET = 0.85;
var ALMA_SIGMA = 6;
var CHOP_LENGTH = 14;
var CHOP_LIMIT = 50;
var TSI_LONG = 25;
var TSI_SHORT = 13;
var TSI_SIGNAL = 7;
var ATR_PERIOD = 14;
var ATR_MULT = 2.5;
var AlmaStep = class {
  constructor(length, offset, sigma) {
    this.length = length;
    const m = offset * (length - 1);
    const s = length / sigma;
    let weightSum = 0;
    for (let i = 0; i < length; i++) {
      const weight = Math.exp(-1 * Math.pow(i - m, 2) / (2 * Math.pow(s, 2)));
      this.weights.push(weight);
      weightSum += weight;
    }
    for (let i = 0; i < length; i++)
      this.weights[i] /= weightSum;
  }
  weights = [];
  values = [];
  current = NaN;
  stepped = false;
  step(value) {
    this.stepped = true;
    this.current = value;
    const i = this.values.length;
    const length = this.length;
    if (i < length - 1)
      return NaN;
    let almaValue = 0;
    for (let j = 0; j < length; j++) {
      const k = i - length + 1 + j;
      almaValue += (k === i ? value : this.values[k]) * this.weights[j];
    }
    return almaValue;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.values.push(this.current);
  }
};
function study() {
  const bgLong = String(color.new(color.green, 90));
  const bgShort = String(color.new(color.red, 90));
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const s = {
        alma: new AlmaStep(ALMA_LENGTH, ALMA_OFFSET, ALMA_SIGMA),
        atr1: taStep.atr(1),
        atrSum: new WindowSum(CHOP_LENGTH),
        hh: new WindowExtreme(false, CHOP_LENGTH),
        ll: new WindowExtreme(true, CHOP_LENGTH),
        pc: taStep.change(),
        pcS: taStep.ema(TSI_SHORT),
        pcL: taStep.ema(TSI_LONG),
        absS: taStep.ema(TSI_SHORT),
        absL: taStep.ema(TSI_LONG),
        sig: taStep.ema(TSI_SIGNAL),
        up: taStep.crossover(),
        dn: taStep.crossunder(),
        atr: taStep.atr(ATR_PERIOD),
        plots: [[], [], [], [], []],
        markers: [],
        bgColors: [],
        alertCalls: [],
        steps: [],
        vars: { tradeState: 0, slPrice: NaN, tpPrice: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.alma, s.atr1, s.atrSum, s.hh, s.ll, s.pc, s.pcS, s.pcL, s.absS, s.absL, s.sig, s.up, s.dn, s.atr];
      s.lists = [s.markers, s.bgColors, s.alertCalls];
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const macroTrend = s.alma.step(b.close);
      const atrSum = s.atrSum.step(s.atr1.step(b.high, b.low, b.close));
      const rangeChop = s.hh.step(b.high) - s.ll.step(b.low);
      const chop = eq(rangeChop, 0) ? 50 : 100 * Math.log10(atrSum / rangeChop) / Math.log10(CHOP_LENGTH);
      const pc = s.pc.step(b.close);
      const dsPc = s.pcL.step(s.pcS.step(pc));
      const dsAbsPc = s.absL.step(s.absS.step(Math.abs(pc)));
      const tsi = 100 * (dsPc / dsAbsPc);
      const tsiEma = s.sig.step(tsi);
      const crossUp = s.up.step(tsi, tsiEma);
      const crossDn = s.dn.step(tsi, tsiEma);
      const atr = s.atr.step(b.high, b.low, b.close);
      const isTrending = lt(chop, CHOP_LIMIT);
      const bullishCross = crossUp && lt(tsi, 0);
      const bearishCross = crossDn && gt(tsi, 0);
      const longCond = gt(b.close, macroTrend) && isTrending && bullishCross;
      const shortCond = lt(b.close, macroTrend) && isTrending && bearishCross;
      if (v.tradeState === 1) {
        if (ge(b.high, v.tpPrice) || le(b.low, v.slPrice))
          v.tradeState = 0;
      }
      if (v.tradeState === -1) {
        if (le(b.low, v.tpPrice) || ge(b.high, v.slPrice))
          v.tradeState = 0;
      }
      const triggerLong = longCond && v.tradeState === 0;
      const triggerShort = shortCond && v.tradeState === 0;
      if (triggerLong) {
        v.tradeState = 1;
        v.slPrice = b.close - atr * ATR_MULT;
        v.tpPrice = b.close + atr * ATR_MULT;
      }
      if (triggerShort) {
        v.tradeState = -1;
        v.slPrice = b.close + atr * ATR_MULT;
        v.tpPrice = b.close - atr * ATR_MULT;
      }
      const { tradeState, slPrice, tpPrice } = v;
      s.plots[0][i] = { time: b.time, value: fin(macroTrend) };
      s.plots[1][i] = { time: b.time, value: tradeState === 1 ? fin(slPrice) : NaN };
      s.plots[2][i] = { time: b.time, value: tradeState === 1 ? fin(tpPrice) : NaN };
      s.plots[3][i] = { time: b.time, value: tradeState === -1 ? fin(slPrice) : NaN };
      s.plots[4][i] = { time: b.time, value: tradeState === -1 ? fin(tpPrice) : NaN };
      if (triggerLong) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "triangleUp",
          color: color.rgb(0, 255, 128),
          text: "BUY",
          textColor: "#2962FF",
          size: "normal"
        });
      }
      if (triggerShort) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "triangleDown",
          color: color.rgb(255, 0, 64),
          text: "SELL",
          textColor: "#2962FF",
          size: "normal"
        });
      }
      if (tradeState === 1)
        s.bgColors.push({ time: b.time, color: bgLong });
      else if (tradeState === -1)
        s.bgColors.push({ time: b.time, color: bgShort });
      if (triggerLong) {
        s.alertCalls.push({ time: b.time, message: "\xA1COMPRA MNQ! RR 1:1. Entrada detectada. Gestiona el riesgo.", freq: "once_per_bar_close" });
      }
      if (triggerShort) {
        s.alertCalls.push({ time: b.time, message: "\xA1VENTA MNQ! RR 1:1. Entrada detectada. Gestiona el riesgo.", freq: "once_per_bar_close" });
      }
    },
    result(s) {
      const [plot0, plot1, plot2, plot3, plot4] = s.plots.map((p) => p.slice());
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0, plot1, plot2, plot3, plot4 },
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
        alertCalls: s.alertCalls.slice()
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}) {
  return fullResult(createRun(_inputs).update(bars));
}
var MartellMnqQuantumScalperPro = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  MartellMnqQuantumScalperPro,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
