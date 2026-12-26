import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/market-pulse-pro.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  smiLength: 21,
  smiSmoothK: 5,
  smiSmoothD: 5,
  rsiPeriod: 14,
  signalPeriod: 20,
  signalSmoothingMethod: "HMA",
  normalSmoothingMethod: "HMA",
  lineWidth: 4
};
var inputConfig = [
  { id: "smiLength", type: "int", title: "SMI Period", defval: 21 },
  { id: "smiSmoothK", type: "int", title: "SMI Smooth K", defval: 5 },
  { id: "smiSmoothD", type: "int", title: "SMI Smooth D", defval: 5 },
  { id: "rsiPeriod", type: "int", title: "RSI Period", defval: 14 },
  { id: "signalPeriod", type: "int", title: "Signal Period", defval: 20 },
  { id: "signalSmoothingMethod", type: "string", title: "Signal Line Smoothing", defval: "HMA", options: ["EMA", "HMA", "ZLA", "SSE"] },
  { id: "normalSmoothingMethod", type: "string", title: "SMI-RSI Smoothing", defval: "HMA", options: ["EMA", "HMA", "ZLA", "SSE"] },
  { id: "lineWidth", type: "int", title: "Line Width", defval: 4, min: 1, max: 4 }
];
var plotConfig = [
  { id: "plot0", title: "Bull Herd", color: color.lime, lineWidth: 4 },
  { id: "plot1", title: "Bear Winter", color: color.fuchsia, lineWidth: 4 }
];
var metadata = {
  title: "Market Pulse-X",
  shortTitle: "Pulse-X",
  overlay: false
};
var eq = (a, b) => Math.abs(a - b) <= 1e-10;
var Smoother = class {
  constructor(length, method) {
    this.method = method;
    this.ma = method === "HMA" ? taStep.hma(length) : method === "SSE" ? null : taStep.ema(length);
    this.lag = Math.floor((length - 1) / 2);
    const a1 = Math.exp(-1.414 * Math.PI / length);
    const b1 = 2 * a1 * Math.cos(1.414 * Math.PI / length);
    this.c2 = b1;
    this.c3 = -a1 * a1;
    this.c1 = 1 - this.c2 - this.c3;
  }
  ma;
  lag;
  /** The source and the SSE values by bar */
  src = [];
  ss = [];
  c1;
  c2;
  c3;
  step(i, v) {
    switch (this.method) {
      case "HMA":
        return this.ma.step(v);
      case "ZLA": {
        this.src[i] = v;
        const lag = this.lag;
        return this.ma.step(i - lag >= 0 ? v + (v - this.src[i - lag]) : NaN);
      }
      case "SSE": {
        const nz = (x) => Number.isFinite(x) ? x : 0;
        this.src[i] = v;
        const src1 = i >= 1 ? this.src[i - 1] : NaN;
        const ss1 = i >= 1 ? this.ss[i - 1] : NaN;
        const ss2 = i >= 2 ? this.ss[i - 2] : NaN;
        const r = this.c1 * (v + nz(src1)) / 2 + this.c2 * nz(ss1) + this.c3 * nz(ss2);
        this.ss[i] = r;
        return r;
      }
      default:
        return this.ma.step(v);
    }
  }
  commit() {
    this.ma?.commit();
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const s = {
        hh: new WindowExtreme(false, cfg.smiLength),
        ll: new WindowExtreme(true, cfg.smiLength),
        smiK: new Smoother(cfg.smiSmoothK, cfg.normalSmoothingMethod),
        rsi: taStep.rsi(cfg.rsiPeriod),
        rsiHi: new WindowExtreme(false, cfg.rsiPeriod),
        rsiLo: new WindowExtreme(true, cfg.rsiPeriod),
        signal: new Smoother(cfg.signalPeriod, cfg.signalSmoothingMethod),
        sigHi: new WindowExtreme(false, cfg.signalPeriod),
        sigLo: new WindowExtreme(true, cfg.signalPeriod),
        smoothBuy: new Smoother(10, cfg.normalSmoothingMethod),
        smoothSell: new Smoother(10, cfg.normalSmoothingMethod),
        buyLine: [],
        sellLine: [],
        plot0: [],
        plot1: [],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.hh, s.ll, s.smiK, s.rsi, s.rsiHi, s.rsiLo, s.signal, s.sigHi, s.sigLo, s.smoothBuy, s.smoothSell];
      s.lists = s.times;
      s.series = [s.buyLine, s.sellLine, s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const hh = s.hh.step(b.high);
      const ll = s.ll.step(b.low);
      const midpoint = (hh + ll) / 2;
      const rangel = hh - ll;
      const smiInput = (b.close - midpoint) / (eq(rangel, 0) ? 1 : rangel / 2) * 100;
      const smiK = s.smiK.step(i, smiInput);
      const rsi = s.rsi.step(b.close);
      const rsiHi = s.rsiHi.step(rsi);
      const rsiLo = s.rsiLo.step(rsi);
      const r = rsiHi - rsiLo;
      const stochRSI = (rsi - rsiLo) / (eq(r, 0) ? 1 : r) * 100;
      const signal = s.signal.step(i, b.close);
      const sigHi = s.sigHi.step(signal);
      const sigLo = s.sigLo.step(signal);
      const normSmiK = (smiK + 100) / 200;
      const normStochRSI = stochRSI / 100;
      const sigRange = sigHi - sigLo;
      const normSignal = (signal - sigLo) / (eq(sigRange, 0) ? 1 : sigRange);
      const buyDominance = (normSmiK + normStochRSI + normSignal) / 3 * 100;
      const sellDominance = 100 - buyDominance;
      const buy = fin(s.smoothBuy.step(i, buyDominance));
      const sell = fin(s.smoothSell.step(i, sellDominance));
      s.buyLine[i] = buy;
      s.sellLine[i] = sell;
      s.plot0[i] = { time: b.time, value: buy, color: color.lime };
      s.plot1[i] = { time: b.time, value: sell, color: color.fuchsia };
      const pb = i > 0 ? s.buyLine[i - 1] : NaN;
      const ps = i > 0 ? s.sellLine[i - 1] : NaN;
      const f0 = buy > sell && pb <= ps;
      const f1 = sell > buy && ps <= pb;
      const f2 = buy > 50 && pb <= 50;
      const f3 = buy < 50 && pb >= 50;
      s.flags[0][i] = f0;
      s.flags[1][i] = f1;
      s.flags[2][i] = f2;
      s.flags[3][i] = f3;
      if (f0)
        s.times[0].push(b.time);
      if (f1)
        s.times[1].push(b.time);
      if (f2)
        s.times[2].push(b.time);
      if (f3)
        s.times[3].push(b.time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: [{ value: 50, options: { title: "50%", color: color.gray, linestyle: "dashed" } }],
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
  { id: "alert0", title: "Bull \u{1F7E2} crossed X \u{1F845} Bear \u{1F534}", message: "Pulse-X: Bull \u{1F7E2} crossed above Bear \u{1F534}" },
  { id: "alert1", title: "Bear \u{1F7E0} crossed X \u{1F845} Bull \u{1F535}", message: "Pulse-X: Bear \u{1F7E0} crossed above Bull \u{1F535}" },
  { id: "alert2", title: "Bull Line rose \u{1F845} level 50", message: "Pulse-X: Bull Line rose \u{1F845} level 50" },
  { id: "alert3", title: "Bear Line fell \u{1F847} level 50", message: "Pulse-X: Bear Line fell \u{1F847} level 50" }
];
var MarketPulsePro = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  MarketPulsePro,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
