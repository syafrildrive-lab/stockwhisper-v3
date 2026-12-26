import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trend-following-ma.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  maType: "EMA",
  period: 20,
  channelRate: 1,
  useLinReg: true,
  linRegPeriod: 10
};
var inputConfig = [
  { id: "maType", type: "string", title: "MA Type", defval: "EMA", options: ["EMA", "SMA", "RMA", "WMA", "VWMA"] },
  { id: "period", type: "int", title: "Period to Check Trend", defval: 20, min: 5 },
  { id: "channelRate", type: "float", title: "Trend Channel Rate %", defval: 1, min: 0.1, step: 0.1 },
  { id: "useLinReg", type: "bool", title: "Use Linear Regression", defval: true },
  { id: "linRegPeriod", type: "int", title: "Linear Regression Period", defval: 10, min: 2 }
];
var maLengths = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100];
var plotConfig = maLengths.map((len) => ({
  id: `ma${len}`,
  title: `MA ${len}`,
  color: "#888888",
  lineWidth: 1
}));
var metadata = {
  title: "Trend Following Moving Averages",
  shortTitle: "TFMA",
  overlay: true
};
function getColor(trend) {
  if (trend >= 10)
    return "#00FF00ff";
  if (trend >= 9)
    return "#00FF00ef";
  if (trend >= 8)
    return "#00FF00df";
  if (trend >= 7)
    return "#00FF00cf";
  if (trend >= 6)
    return "#00FF00bf";
  if (trend >= 5)
    return "#00FF00af";
  if (trend >= 4)
    return "#00FF009f";
  if (trend >= 3)
    return "#00FF008f";
  if (trend >= 2)
    return "#00FF007f";
  if (trend >= 1)
    return "#00FF006f";
  if (trend <= -10)
    return "#FF0000ff";
  if (trend <= -9)
    return "#FF0000ef";
  if (trend <= -8)
    return "#FF0000df";
  if (trend <= -7)
    return "#FF0000cf";
  if (trend <= -6)
    return "#FF0000bf";
  if (trend <= -5)
    return "#FF0000af";
  if (trend <= -4)
    return "#FF00009f";
  if (trend <= -3)
    return "#FF00008f";
  if (trend <= -2)
    return "#FF00007f";
  if (trend <= -1)
    return "#FF00006f";
  return void 0;
}
var LinregStep = class {
  constructor(len) {
    this.len = len;
    this.ring = new Float64Array(Math.max(1, len));
  }
  ring;
  count = 0;
  pending = NaN;
  stepped = false;
  step(value) {
    this.stepped = true;
    this.pending = value;
    const len = this.len;
    const c = this.count;
    if (c < len - 1)
      return NaN;
    if (isNaN(value))
      return NaN;
    const ring = this.ring;
    for (let j = 0; j < len - 1; j++)
      if (isNaN(ring[(c - (len - 1 - j)) % len]))
        return NaN;
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;
    for (let j = 0; j < len; j++) {
      const x = j + 1;
      const y = j === len - 1 ? value : ring[(c - (len - 1 - j)) % len];
      sumX += x;
      sumY += y;
      sumXY += x * y;
      sumX2 += x * x;
    }
    const slope = (len * sumXY - sumX * sumY) / (len * sumX2 - sumX * sumX);
    const intercept = sumY / len - slope * sumX / len + slope;
    return intercept + slope * (len - 1 - 0);
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.ring[this.count % this.len] = this.pending;
    this.count++;
  }
};
var WindowExtreme = class {
  constructor(len, lowest) {
    this.len = len;
    this.lowest = lowest;
  }
  qv = [];
  qi = [];
  head = 0;
  /** Committed finite values */
  count = 0;
  bars = 0;
  pending = NaN;
  stepped = false;
  step(value) {
    this.stepped = true;
    this.pending = value;
    const own = Number.isFinite(value);
    const n = this.count + (own ? 1 : 0);
    if (this.bars < this.len - 1 || n === 0)
      return NaN;
    const lo = n - this.len;
    let h = this.head;
    while (h < this.qi.length && this.qi[h] < lo)
      h++;
    if (h === this.qi.length)
      return value;
    const front = this.qv[h];
    if (!own)
      return front;
    return this.lowest ? Math.min(value, front) : Math.max(value, front);
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.bars++;
    const v = this.pending;
    if (!Number.isFinite(v))
      return;
    const { qv, qi } = this;
    while (qv.length > this.head && Object.is(this.lowest ? Math.min(qv[qv.length - 1], v) : Math.max(qv[qv.length - 1], v), v)) {
      qv.pop();
      qi.pop();
    }
    qv.push(v);
    qi.push(this.count);
    this.count++;
    const lo = this.count - this.len;
    while (this.head < qi.length && qi[this.head] < lo)
      this.head++;
    if (this.head > 1024 && this.head * 2 > qi.length) {
      this.qv = qv.slice(this.head);
      this.qi = qi.slice(this.head);
      this.head = 0;
    }
  }
};
function study(inputs) {
  const { maType, period: prd, channelRate, useLinReg, linRegPeriod: linprd } = { ...defaultInputs, ...inputs };
  const rate = channelRate / 100;
  function computeMA(len) {
    switch (maType) {
      case "EMA": {
        const m = taStep.ema(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "RMA": {
        const m = taStep.rma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, len), commit: () => m.commit() };
      }
      case "VWMA": {
        const m = taStep.vwma(len);
        return { step: (v, vol) => m.step(v, vol), commit: () => m.commit() };
      }
      default: {
        const m = taStep.sma();
        return { step: (v) => m.step(v, len), commit: () => m.commit() };
      }
    }
  }
  return {
    init() {
      const highest280 = new WindowExtreme(280, false);
      const lowest280 = new WindowExtreme(280, true);
      const lines = maLengths.map((len) => ({
        len,
        ma: computeMA(len),
        linreg: useLinReg ? new LinregStep(Math.floor(linprd)) : null,
        hh: new WindowExtreme(Math.trunc(prd), false),
        ll: new WindowExtreme(Math.trunc(prd), true),
        plot: []
      }));
      const steps = [highest280, lowest280];
      for (const l of lines)
        steps.push(l.ma, ...l.linreg ? [l.linreg] : [], l.hh, l.ll);
      return { highest280, lowest280, lines, steps, vars: {}, lists: [], series: lines.map((l) => l.plot) };
    },
    bar(s, i, bars) {
      const b = bars[i];
      const close = b.close;
      const volume = b.volume ?? 0;
      const highest280 = s.highest280.step(b.high);
      const lowest280 = s.lowest280.step(b.low);
      const pricerange = (highest280 ?? 0) - (lowest280 ?? 0);
      const chan = pricerange * rate;
      for (const l of s.lines) {
        const maV = l.ma.step(close, volume);
        const masrc = maV;
        const ma = l.linreg ? l.linreg.step(masrc) : masrc;
        const hh = l.hh.step(ma) ?? 0;
        const ll = l.ll.step(ma) ?? 0;
        const diff = Math.abs(hh - ll);
        const maVal = ma ?? 0;
        let trend = 0;
        if (diff > chan) {
          if (maVal > ll + chan)
            trend = 1;
          else if (maVal < hh - chan)
            trend = -1;
        }
        const trendV = chan !== 0 ? trend * diff / chan : 0;
        const warmup = Math.max(l.len, prd, 280);
        if (i < warmup || maV == null || isNaN(maV)) {
          l.plot[i] = { time: b.time, value: NaN };
          continue;
        }
        const color = getColor(trendV);
        if (color === void 0) {
          l.plot[i] = { time: b.time, value: NaN };
          continue;
        }
        l.plot[i] = { time: b.time, value: maV, color };
      }
    },
    result(s) {
      const plots = {};
      for (const l of s.lines)
        plots[`ma${l.len}`] = l.plot.slice();
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots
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
var TrendFollowingMA = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TrendFollowingMA,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
