import {
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  PivotStep,
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/quantum-regression-oscillator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  len: 14,
  smooth: 3,
  regLen: 9,
  colBull: "#00bcd4",
  colBear: "#ff5252",
  showBands: true,
  showDiv: true,
  divLook: 5
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "len", type: "int", title: "Length", defval: 14, min: 1 },
  { id: "smooth", type: "int", title: "Smoothing Factor", defval: 3, min: 1 },
  { id: "regLen", type: "int", title: "Linear Regression Length", defval: 9, min: 2 },
  { id: "colBull", type: "color", title: "Bullish Color", defval: "#00bcd4" },
  { id: "colBear", type: "color", title: "Bearish Color", defval: "#ff5252" },
  { id: "showBands", type: "bool", title: "Show Volatility Bands", defval: true },
  { id: "showDiv", type: "bool", title: "Show Divergences", defval: true },
  { id: "divLook", type: "int", title: "Divergence Lookback", defval: 5, min: 1 }
];
var BAND_COLOR = String(color.new(color.gray, 80));
var plotConfig = [
  { id: "plot0", title: "Quantum Oscillator", color: "#00bcd4", lineWidth: 2 },
  { id: "plot1", title: "Upper Band", color: BAND_COLOR, lineWidth: 1, display: "none" },
  { id: "plot2", title: "Lower Band", color: BAND_COLOR, lineWidth: 1, display: "none" }
];
var alertConditions = [
  { id: "alert0", title: "Oversold Bounce", message: "QRO bounced from lower band" },
  { id: "alert1", title: "Overbought Rejection", message: "QRO rejected from upper band" },
  { id: "alert2", title: "Bullish Divergence", message: "Bullish Divergence Detected" },
  { id: "alert3", title: "Bearish Divergence", message: "Bearish Divergence Detected" }
];
var metadata = {
  title: "Quantum Regression Oscillator [ICN]",
  shortTitle: "QRO [ICN]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const lb = cfg.divLook;
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        rsi: taStep.rsi(cfg.len),
        reg: taStep.linreg(cfg.regLen, 0),
        ema: taStep.ema(cfg.smooth),
        basis: new WindowSma(50),
        dev: new WindowStdev(50),
        plPrice: new PivotStep(lb, lb, false),
        phPrice: new PivotStep(lb, lb, true),
        plOsc: new PivotStep(lb, lb, false),
        phOsc: new PivotStep(lb, lb, true),
        qro: [],
        upper: [],
        lower: [],
        oscColor: [],
        plot0: [],
        plot1: [],
        plot2: [],
        markers: [],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.rsi, s.reg, s.ema, s.basis, s.dev, s.plPrice, s.phPrice, s.plOsc, s.phOsc];
      s.lists = [s.markers, ...s.times];
      s.series = [s.qro, s.upper, s.lower, s.oscColor, s.plot0, s.plot1, s.plot2, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const rawRsi = s.rsi.step(value(b));
      const regRsi = s.reg.step(rawRsi);
      const q = s.ema.step(regRsi);
      const qro = s.qro;
      qro[i] = q;
      const basis = s.basis.step(q);
      const dev = s.dev.step(q);
      const upper = basis + 2 * dev;
      const lower = basis - 2 * dev;
      s.upper[i] = upper;
      s.lower[i] = lower;
      const at = (a, k) => k >= 0 ? a[k] : NaN;
      const lowAt = (k) => k >= 0 ? bars[k].low : NaN;
      const highAt = (k) => k >= 0 ? bars[k].high : NaN;
      const plPrice = s.plPrice.step(i, b.low);
      const phPrice = s.phPrice.step(i, b.high);
      const plOsc = s.plOsc.step(i, q);
      const phOsc = s.phOsc.step(i, q);
      const bullDiv = !isNaN(plPrice) && !isNaN(plOsc) && lt(lowAt(i - lb), lowAt(i - lb - 5)) && gt(at(qro, i - lb), at(qro, i - lb - 5));
      const bearDiv = !isNaN(phPrice) && !isNaN(phOsc) && gt(highAt(i - lb), highAt(i - lb - 5)) && lt(at(qro, i - lb), at(qro, i - lb - 5));
      const oscColor = gt(q, at(qro, i - 1)) ? cfg.colBull : cfg.colBear;
      s.oscColor[i] = oscColor;
      if (cfg.showDiv && i - lb >= 0) {
        const t = barTime(bars, i - lb);
        if (bullDiv)
          s.markers.push({ time: t, position: "bottom", shape: "circle", color: cfg.colBull, size: "tiny" });
        if (bearDiv)
          s.markers.push({ time: t, position: "top", shape: "circle", color: cfg.colBear, size: "tiny" });
      }
      s.plot0[i] = { time, value: fin(q), color: oscColor };
      s.plot1[i] = { time, value: fin(upper), color: BAND_COLOR };
      s.plot2[i] = { time, value: fin(lower), color: BAND_COLOR };
      const pq = i > 0 ? qro[i - 1] : NaN;
      const pl = i > 0 ? s.lower[i - 1] : NaN;
      const pu = i > 0 ? s.upper[i - 1] : NaN;
      const flags = [q > lower && pq <= pl, q < upper && pq >= pu, bullDiv, bearDiv];
      for (let k = 0; k < 4; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: 2 },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines: [{ value: 50, options: { title: "Midline", color: String(color.new(color.gray, 50)), linestyle: "dotted" } }],
        fills: [
          {
            plot1: "plot1",
            plot2: "plot2",
            options: { title: "Volatility Background" },
            colors: s.oscColor.map((c) => String(color.new(c, 90)))
          }
        ],
        markers: s.markers.slice(),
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
var QuantumRegressionOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  QuantumRegressionOscillator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
