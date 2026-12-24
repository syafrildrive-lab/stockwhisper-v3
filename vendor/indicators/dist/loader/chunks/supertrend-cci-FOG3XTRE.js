import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/supertrend-cci.ts
import { taCore, taStep } from "oakscriptjs";
var defaultInputs = {
  source: "close",
  cciPeriod: 28,
  midLine: 0,
  factor: 3,
  pd: 3
};
var inputConfig = [
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "cciPeriod", type: "int", title: "CCI Period", defval: 28, min: 1 },
  { id: "midLine", type: "int", title: "CCI Mid Line Pivot", defval: 0 },
  { id: "factor", type: "float", title: "[ST] Factor", defval: 3, min: 1, max: 100, step: 0.1 },
  { id: "pd", type: "int", title: "[ST] PD (ATR Period)", defval: 3, min: 1, max: 100 }
];
var plotConfig = [
  { id: "plot0", title: "SuperTrend CCI", color: "#26A69A", lineWidth: 4 }
];
var metadata = {
  title: "BEST Supertrend CCI",
  shortTitle: "ST-CCI",
  overlay: true
};
var CciStep = class {
  mean;
  len;
  values = [];
  last = 0;
  next = 0;
  pending = NaN;
  stepped = false;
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
    const len = this.len;
    const n = this.values.length;
    if (n < len - 1 || Number.isNaN(mean))
      return NaN;
    let sum = 0;
    for (let k = 0; k < len; k++)
      sum += Math.abs((k === 0 ? value : this.values[n - k]) - mean);
    const d = sum / len;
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
    this.values.push(this.pending);
    if (this.values.length > this.len * 2 + 1024)
      this.values = this.values.slice(-this.len);
  }
};
function study(inputs) {
  const { source, cciPeriod, midLine, factor, pd } = { ...defaultInputs, ...inputs };
  const value = barSource(source);
  const warmup = Math.max(cciPeriod, pd);
  return {
    fullRunReason: () => isBarSource(source) ? null : "source of another study",
    init() {
      const cci = new CciStep(cciPeriod);
      const atr = taStep.atr(pd);
      const s = {
        cci,
        atr,
        cciArr: [],
        trendUp: [],
        trendDown: [],
        trend: [],
        plot0: [],
        steps: [cci, atr],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.cciArr, s.trendUp, s.trendDown, s.trend, s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const cciCur = s.cci.step(value(b));
      s.cciArr[i] = cciCur;
      const atrVal = s.atr.step(b.high, b.low, b.close);
      const { trendUp, trendDown, trend } = s;
      let tsl;
      if (isNaN(atrVal)) {
        trendUp[i] = NaN;
        trendDown[i] = NaN;
        trend[i] = i > 0 ? trend[i - 1] : 1;
        tsl = NaN;
      } else {
        const hl2 = (b.high + b.low) / 2;
        const up = hl2 - factor * atrVal;
        const dn = hl2 + factor * atrVal;
        const cciPrev = i > 0 ? s.cciArr[i - 1] : NaN;
        if (i === 0 || isNaN(trendUp[i - 1])) {
          trendUp[i] = up;
        } else {
          trendUp[i] = !isNaN(cciPrev) && cciPrev > midLine ? Math.max(up, trendUp[i - 1]) : up;
        }
        if (i === 0 || isNaN(trendDown[i - 1])) {
          trendDown[i] = dn;
        } else {
          trendDown[i] = !isNaN(cciPrev) && cciPrev < midLine ? Math.min(dn, trendDown[i - 1]) : dn;
        }
        if (!isNaN(cciCur) && cciCur > midLine) {
          trend[i] = 1;
        } else if (!isNaN(cciCur) && cciCur < midLine) {
          trend[i] = -1;
        } else {
          trend[i] = i > 0 ? trend[i - 1] : 1;
        }
        tsl = trend[i] === 1 ? trendUp[i] : trendDown[i];
      }
      if (i < warmup || isNaN(tsl))
        s.plot0[i] = { time: b.time, value: NaN };
      else
        s.plot0[i] = { time: b.time, value: tsl, color: b.close >= tsl ? "#26A69A" : "#EF5350" };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice() },
        hlines: [
          { value: midLine, options: { color: "#787B86", linestyle: "solid", title: "CCI Mid Line" } }
        ]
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
var SupertrendCCI = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  SupertrendCCI,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
