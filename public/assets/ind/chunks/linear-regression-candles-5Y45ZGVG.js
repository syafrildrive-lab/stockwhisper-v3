import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/linear-regression-candles.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 11,
  smoothLen: 1,
  signalLength: 11,
  smaSignal: true
};
var inputConfig = [
  { id: "length", type: "int", title: "Linear Regression Length", defval: 11, min: 1 },
  { id: "smoothLen", type: "int", title: "Smooth Length", defval: 1, min: 1 },
  { id: "signalLength", type: "int", title: "Signal Smoothing", defval: 11, min: 1 },
  { id: "smaSignal", type: "bool", title: "Simple MA (Signal Line)", defval: true }
];
var plotConfig = [
  { id: "signal", title: "Signal", color: "#FFFFFF", lineWidth: 1 }
];
var plotCandleConfig = [
  { id: "candle0", title: "LinReg Candles" },
  { id: "candle1", title: "LinReg Candles" }
];
var metadata = {
  title: "Linear Regression Candles",
  shortTitle: "LRCandle",
  overlay: true
};
var LinregStep = class {
  /** The committed values from position 0 to `count - 1`, the value of the bar stepped at `count` */
  values = [];
  count = 0;
  stepped = false;
  len;
  constructor(length) {
    taStep.linreg(length, 0);
    this.len = Math.floor(length);
  }
  step(value) {
    this.stepped = true;
    const h = this.values;
    const n = this.count;
    h[n] = value;
    const len = this.len;
    if (n < len - 1)
      return NaN;
    const base = n - len + 1;
    for (let j = 0; j < len; j++)
      if (isNaN(h[base + j]))
        return NaN;
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;
    for (let j = 0; j < len; j++) {
      const x = j + 1;
      const y = h[base + j];
      sumX += x;
      sumY += y;
      sumXY += x * y;
      sumX2 += x * x;
    }
    const slope = (len * sumXY - sumX * sumY) / (len * sumX2 - sumX * sumX);
    const intercept = sumY / len - slope * sumX / len + slope;
    return intercept + slope * (len - 1);
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.count++;
    if (this.count > this.len * 2 + 1024) {
      this.values = this.values.slice(this.count - this.len, this.count);
      this.count = this.len;
    }
  }
};
function study(inputs) {
  const { length, smoothLen, signalLength, smaSignal } = { ...defaultInputs, ...inputs };
  const warmup = length + smoothLen;
  const signalWarmup = warmup + signalLength;
  const none = (t) => ({ time: t, open: NaN, high: NaN, low: NaN, close: NaN });
  return {
    init() {
      const lr = [0, 1, 2, 3].map(() => new LinregStep(length));
      const smooth = smoothLen > 1 ? [0, 1, 2, 3].map(() => new WindowSma(smoothLen)) : null;
      const sig = smaSignal ? new WindowSma(signalLength) : taStep.ema(signalLength);
      const s = {
        lr,
        smooth,
        sig,
        candles: [],
        downCandles: [],
        signalPlot: [],
        steps: [...lr, ...smooth ?? [], sig],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.candles, s.downCandles, s.signalPlot];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const lrO = s.lr[0].step(b.open);
      const lrH = s.lr[1].step(b.high);
      const lrL = s.lr[2].step(b.low);
      const lrC = s.lr[3].step(b.close);
      let o = lrO;
      let h = lrH;
      let l = lrL;
      let c = lrC;
      if (s.smooth) {
        o = s.smooth[0].step(lrO ?? NaN);
        h = s.smooth[1].step(lrH ?? NaN);
        l = s.smooth[2].step(lrL ?? NaN);
        c = s.smooth[3].step(lrC ?? NaN);
      }
      if (i < warmup || o == null || c == null) {
        s.candles[i] = none(time);
        s.downCandles[i] = none(time);
      } else {
        const r = o < c;
        const col = r ? "#26A69A" : "#EF5350";
        const candle = { time, open: o, high: h, low: l, close: c, color: col, borderColor: col, wickColor: col };
        s.candles[i] = r ? candle : none(time);
        s.downCandles[i] = r ? none(time) : candle;
      }
      const v = s.sig.step(c != null && i >= warmup ? c : NaN);
      s.signalPlot[i] = { time: b.time, value: i < signalWarmup || v == null || isNaN(v) ? NaN : v };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { signal: s.signalPlot.slice() },
        plotCandles: { candle0: s.candles.slice(), candle1: s.downCandles.slice() }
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
var LinRegCandles = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, plotCandleConfig };
export {
  LinRegCandles,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
