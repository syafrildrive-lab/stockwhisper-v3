import {
  WindowExtreme,
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/roc-weighted-ma-oscillator.ts
import { taStep, taCore, color } from "oakscriptjs";
var defaultInputs = {
  rocLen: 55,
  maLen: 7,
  sigLen: 9,
  src: "hlcc4",
  neutralThr: 0.5,
  maType: "TEMA",
  paint: false,
  colScheme: "Default"
};
var MA_TYPES = ["SMA", "EMA", "SMMA", "WMA", "VWMA", "TEMA", "DEMA", "LSMA", "HMA", "ALMA"];
var inputConfig = [
  { id: "rocLen", type: "int", title: "ROC Length", defval: 55 },
  { id: "maLen", type: "int", title: "MA Length", defval: 7 },
  { id: "sigLen", type: "int", title: "Signal Length", defval: 9 },
  { id: "src", type: "source", title: "Calculation Source", defval: "hlcc4" },
  { id: "neutralThr", type: "float", title: "Neutral Threshold", defval: 0.5 },
  { id: "maType", type: "string", title: "MA Type", defval: "TEMA", options: MA_TYPES },
  { id: "paint", type: "bool", title: "Colour Candles?", defval: false },
  { id: "colScheme", type: "string", title: "Color Scheme", defval: "Default", options: ["Default", "Modern", "Cool", "Alternate", "Bright"] }
];
var plotConfig = [
  { id: "plot0", title: "Oscillator", color: "#00ff73", lineWidth: 2, style: "histogram" },
  { id: "plot1", title: "Signal", color: color.white, lineWidth: 1 },
  { id: "plot2", title: "Upper Bound 3", color: "#606060", lineWidth: 1 },
  { id: "plot3", title: "Upper Bound 2.5", color: "#606060", lineWidth: 1 },
  { id: "plot4", title: "Lower Bound -3", color: "#606060", lineWidth: 1 },
  { id: "plot5", title: "Lower Bound -2.5", color: "#606060", lineWidth: 1 }
];
var metadata = {
  title: "ROC-Weighted MA Oscillator",
  shortTitle: "ROCWMA",
  overlay: false
};
var SCHEMES = {
  Default: ["#00ff73", "#ff0040", "#606060"],
  Modern: ["#23d7e4", "#e11179", "#707070"],
  Cool: ["#00ffcc", "#1600db", "#505050"],
  Alternate: ["#00ff80", "#ff6600", "#505050"],
  Bright: ["#e8ec00", "#f200fa", "#505050"]
};
var gt = (a, b) => a - b > 1e-10;
var div = (a, b) => b === 0 ? NaN : a / b;
var finite = (v) => Number.isFinite(v) ? v : NaN;
var AlmaStep = class {
  constructor(length, offset, sigma) {
    this.length = length;
    taCore.alma([], length, offset, sigma);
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
function maStep(length, type) {
  const of = (ms, step) => ({
    step,
    commit: () => {
      for (const m of ms)
        m.commit();
    }
  });
  switch (type) {
    case "SMA": {
      const m = taStep.sma();
      return of([m], (v) => m.step(v, length));
    }
    case "EMA": {
      const m = taStep.ema(length);
      return of([m], (v) => m.step(v));
    }
    case "SMMA": {
      const m = taStep.rma(length);
      return of([m], (v) => m.step(v));
    }
    case "WMA": {
      const m = taStep.wma();
      return of([m], (v) => m.step(v, length));
    }
    case "VWMA": {
      const m = taStep.vwma(length);
      return of([m], (v, vol) => m.step(v, vol));
    }
    case "TEMA": {
      const e1 = taStep.ema(length);
      const e2 = taStep.ema(length);
      const e3 = taStep.ema(length);
      return of([e1, e2, e3], (v) => {
        const a1 = e1.step(v);
        const a2 = e2.step(a1);
        const a3 = e3.step(a2);
        return 3 * (a1 - a2) + a3;
      });
    }
    case "DEMA": {
      const e1 = taStep.ema(length);
      const e2 = taStep.ema(length);
      return of([e1, e2], (v) => {
        const a1 = e1.step(v);
        return 2 * a1 - e2.step(a1);
      });
    }
    case "LSMA": {
      const m = taStep.linreg(length, 0);
      return of([m], (v) => m.step(v));
    }
    case "HMA": {
      const half = taStep.wma();
      const full = taStep.wma();
      const out = taStep.wma();
      const len = Math.floor(Math.sqrt(length));
      return of([half, full, out], (v) => out.step(2 * half.step(v, length / 2) - full.step(v, length), len));
    }
    case "ALMA":
      return new AlmaStep(length, 0.85, 6);
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { rocLen, maLen, sigLen, neutralThr, paint } = cfg;
  const [bull, bear] = SCHEMES[cfg.colScheme];
  const neutral = SCHEMES[cfg.colScheme][2];
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const roc = taStep.roc(rocLen);
      taStep.lowest().step(0, rocLen);
      const ma = maStep(maLen, cfg.maType);
      taStep.sma().step(0, rocLen);
      taStep.stdev().step(0, rocLen);
      const s = {
        roc,
        rocLo: new WindowExtreme(true, rocLen),
        rocHi: new WindowExtreme(false, rocLen),
        ma,
        mean: new WindowSma(rocLen),
        sd: new WindowStdev(rocLen),
        sig: taStep.ema(sigLen),
        plots: Array.from({ length: 6 }, () => []),
        upperFill: [],
        lowerFill: [],
        markers: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { prevColor: null },
        lists: [],
        series: []
      };
      s.steps = [s.roc, s.rocLo, s.rocHi, s.ma, s.mean, s.sd, s.sig];
      s.lists = [s.markers, s.barColors, ...s.times];
      s.series = [...s.plots, s.upperFill, s.lowerFill, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time;
      const src = value(b);
      const roc = s.roc.step(src);
      const rocLo = s.rocLo.step(roc);
      const rocHi = s.rocHi.step(roc);
      const normRoc = div(roc - rocLo, rocHi - rocLo);
      const m = s.ma.step(src, b.volume ?? NaN);
      const rwma = m + normRoc * (src - m);
      const mean = s.mean.step(rwma);
      const sd = s.sd.step(rwma);
      const o = (rwma - mean) / sd;
      const signal = s.sig.step(finite(o));
      const prevColor = v.prevColor;
      const inNeutralZone = gt(o, -neutralThr) && gt(neutralThr, o);
      const currentCol = inNeutralZone ? prevColor : gt(o, neutralThr) ? bull : gt(-neutralThr, o) ? bear : neutral;
      const longSignal = currentCol === bull && prevColor === bear;
      const shortSignal = currentCol === bear && prevColor === bull;
      v.prevColor = currentCol;
      const p = s.plots;
      p[0][i] = { time: t, value: finite(o), color: currentCol ?? "transparent" };
      p[1][i] = { time: t, value: signal, color: color.white };
      p[2][i] = { time: t, value: 3, color: "#606060" };
      p[3][i] = { time: t, value: 2.5, color: "#606060" };
      p[4][i] = { time: t, value: -3, color: "#606060" };
      p[5][i] = { time: t, value: -2.5, color: "#606060" };
      s.upperFill[i] = gt(o, 0) ? String(color.from_gradient(o, 0, 3, "#0e0e0e", bear)) : "transparent";
      s.lowerFill[i] = gt(0, o) ? String(color.from_gradient(o, -3, 0, bull, "#0e0e0e")) : "transparent";
      if (paint && currentCol !== null)
        s.barColors.push({ time: t, color: currentCol });
      if (longSignal) {
        s.markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: bull, text: "\u{1D40B}", textColor: bull, size: "small", forceOverlay: true });
      }
      if (shortSignal) {
        s.markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: bear, text: "\u{1D412}", textColor: bear, size: "small", forceOverlay: true });
      }
      const up = gt(o, neutralThr);
      const dn = gt(neutralThr, o);
      s.flags[0][i] = up;
      s.flags[1][i] = dn;
      if (up)
        s.times[0].push(t);
      if (dn)
        s.times[1].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      const [plot0, plot1, plot2, plot3, plot4, plot5] = s.plots.map((p) => p.slice());
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0, plot1, plot2, plot3, plot4, plot5 },
        fills: [
          { plot1: "plot2", plot2: "plot3", colors: s.upperFill.slice() },
          { plot1: "plot4", plot2: "plot5", colors: s.lowerFill.slice() }
        ],
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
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
  { id: "alert0", title: "ROC Weighted MA Postive Trend", message: "ROC Weighted MA Bullish Signal on: {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "ROC Weighted MA Negative Trend", message: "ROC Weighted MA Bearish Signal on: {{exchange}}:{{ticker}}" }
];
var RocWeightedMAOscillator = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  RocWeightedMAOscillator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
