import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cci-obv.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  cciLength: 20,
  threshold: 0,
  emaLength: 13
};
var inputConfig = [
  { id: "cciLength", type: "int", title: "CCI Length", defval: 20, min: 1 },
  { id: "threshold", type: "int", title: "CCI threshold for OBV coding", defval: 0 },
  { id: "emaLength", type: "int", title: "EMA length", defval: 13, min: 1 }
];
var plotConfig = [
  { id: "obv", title: "OBV_CCI coded", color: "#26A69A", lineWidth: 2 },
  { id: "obvEma", title: "EMA of OBV", color: "#FF9800", lineWidth: 2 }
];
var metadata = {
  title: "CCI coded OBV",
  shortTitle: "CCIOBV",
  overlay: false
};
var CciWindow = class {
  mean;
  len;
  /** Values of the committed bars (na included) */
  history = [];
  pending = NaN;
  stepped = false;
  last = 0;
  next = 0;
  constructor(length) {
    taStep.cci(length);
    this.mean = new WindowSma(length);
    this.len = Math.floor(length);
  }
  step(value) {
    this.stepped = true;
    this.pending = value;
    this.next = this.last;
    const mean = this.mean.step(value);
    const h = this.history;
    if (h.length < this.len - 1 || Number.isNaN(mean))
      return NaN;
    let sum = 0;
    for (let k = 0; k < this.len; k++)
      sum += Math.abs((k === 0 ? value : h[h.length - k]) - mean);
    const d = sum / this.len;
    if (Number.isNaN(d))
      return NaN;
    if (!(Math.abs(d) <= 1e-10))
      this.next = (value - mean) / (0.015 * d);
    return this.next;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.last = this.next;
    this.mean.commit();
    this.history.push(this.pending);
    if (this.history.length > this.len * 2 + 1024)
      this.history = this.history.slice(-this.len);
  }
};
var GREEN = "#26A69A";
var RED = "#EF5350";
function study(inputs) {
  const { cciLength, threshold, emaLength } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const cci = new CciWindow(cciLength);
      const ema = taStep.ema(emaLength);
      const s = { cci, ema, obvPlot: [], emaPlot: [], steps: [cci, ema], vars: { obv: 0 }, lists: [], series: [] };
      s.series = [s.obvPlot, s.emaPlot];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      if (i > 0) {
        const chg = b.close - bars[i - 1].close;
        const vol = b.volume ?? 0;
        if (chg > 0) {
          s.vars.obv = s.vars.obv + vol;
        } else if (chg < 0) {
          s.vars.obv = s.vars.obv - vol;
        }
      }
      const v = s.vars.obv;
      const cci = s.cci.step(b.close);
      const emaOBV = s.ema.step(v);
      s.obvPlot[i] = { time: b.time, value: v, color: !isNaN(cci) && cci >= threshold ? GREEN : RED };
      s.emaPlot[i] = { time: b.time, value: emaOBV ?? NaN };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { obv: s.obvPlot.slice(), obvEma: s.emaPlot.slice() }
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
var CCIOBV = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CCIOBV,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
