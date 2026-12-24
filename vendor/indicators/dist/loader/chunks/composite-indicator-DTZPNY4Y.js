import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/composite-indicator.ts
import { taStep, taCore, compare, color } from "oakscriptjs";
var defaultInputs = {
  cciLength: 20,
  cciThreshold: 100,
  atrLength: 14,
  atrBuyMultiplier: 1,
  atrSellMultiplier: 0.95,
  atrMultiplier: 1.5
};
var inputConfig = [
  { id: "cciLength", type: "int", title: "CCI Length", defval: 20 },
  { id: "cciThreshold", type: "int", title: "CCI Threshold", defval: 100 },
  { id: "atrLength", type: "int", title: "ATR Length", defval: 14 },
  { id: "atrBuyMultiplier", type: "float", title: "ATR Multiplier for Buy Signal", defval: 1 },
  { id: "atrSellMultiplier", type: "float", title: "ATR Multiplier for Sell Signal", defval: 0.95 },
  { id: "atrMultiplier", type: "float", title: "ATR Multiplier for Stop Loss", defval: 1.5 }
];
var plotConfig = [
  { id: "plot0", title: "Long Stop Loss", color: color.green, lineWidth: 1 },
  { id: "plot1", title: "Short Stop Loss", color: color.red, lineWidth: 1 }
];
var metadata = {
  title: "Composite Indicator (CCI + ATR)",
  shortTitle: "Composite Indicator (CCI + ATR)",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var CciStep = class {
  mean;
  len;
  values = [];
  pending = NaN;
  stepped = false;
  last = 0;
  next = 0;
  constructor(length) {
    taCore.cci([], length);
    this.len = Math.floor(length);
    this.mean = new WindowSma(length);
  }
  step(value) {
    this.stepped = true;
    this.pending = value;
    this.next = this.last;
    const mean = this.mean.step(value);
    const n = this.values.length;
    if (n < this.len - 1 || Number.isNaN(mean))
      return NaN;
    let sum = 0;
    for (let k = 0; k < this.len; k++)
      sum += Math.abs((k === 0 ? value : this.values[n - k]) - mean);
    const d = sum / this.len;
    if (Number.isNaN(d))
      return NaN;
    if (!compare.eq(d, 0))
      this.next = (value - mean) / (0.015 * d);
    return this.next;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.last = this.next;
    this.mean.commit();
    this.values.push(this.pending);
    if (this.values.length > this.len * 2 + 1024)
      this.values = this.values.slice(-this.len);
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lower = -cfg.cciThreshold;
  const upper = cfg.cciThreshold;
  return {
    init() {
      const cciStep = new CciStep(cfg.cciLength);
      const atrStep = taStep.atr(cfg.atrLength);
      const atrSmaStep = new WindowSma(cfg.atrLength);
      const s = {
        cciStep,
        atrStep,
        atrSmaStep,
        cci: [],
        markers: [],
        longStop: [],
        shortStop: [],
        steps: [cciStep, atrStep, atrSmaStep],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.cci, s.longStop, s.shortStop];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const cci = s.cciStep.step((b.high + b.low + b.close) / 3);
      s.cci[i] = cci;
      const atr = s.atrStep.step(b.high, b.low, b.close);
      const atrSma = s.atrSmaStep.step(atr);
      const crossUp = i > 0 && cci > lower && s.cci[i - 1] <= lower;
      const crossDown = i > 0 && cci < upper && s.cci[i - 1] >= upper;
      const buySignal = crossUp && gt(atr, cfg.atrBuyMultiplier * atrSma);
      const sellSignal = crossDown && gt(atr, cfg.atrSellMultiplier * atrSma);
      if (buySignal) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "labelUp",
          color: color.green,
          text: "B",
          textColor: color.white
        });
      }
      if (sellSignal) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "S",
          textColor: color.white
        });
      }
      s.longStop[i] = { time: b.time, value: buySignal ? b.low - atr * cfg.atrMultiplier : NaN };
      s.shortStop[i] = { time: b.time, value: sellSignal ? b.high + atr * cfg.atrMultiplier : NaN };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.longStop.slice(), plot1: s.shortStop.slice() },
        markers: s.markers.slice()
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
var CompositeIndicator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  CompositeIndicator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
