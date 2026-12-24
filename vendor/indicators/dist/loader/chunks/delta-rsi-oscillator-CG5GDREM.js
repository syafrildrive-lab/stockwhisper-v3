import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/delta-rsi-oscillator.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  rsiLength: 14,
  degree: 2,
  window: 18,
  showSignal: true,
  signalLength: 9
};
var inputConfig = [
  { id: "src", type: "source", title: "RSI Source", defval: "close" },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "degree", type: "int", title: "Polynomial Order", defval: 2, min: 1 },
  { id: "window", type: "int", title: "Frame Length (must be greater than Order)", defval: 18, min: 2 },
  { id: "showSignal", type: "bool", title: "Show D-RSI Signal Line", defval: true },
  { id: "signalLength", type: "int", title: "D-RSI Signal Length", defval: 9 }
];
var UP_RISING = "#26A748";
var UP_FALLING = "#C1E5CB";
var DOWN_RISING = "#FBBEC2";
var DOWN_FALLING = "#BA3840";
var SILVER = "#B2B5BE";
var plotConfig = [
  { id: "plot0", title: "D-RSI", color: "#2196F3", lineWidth: 2, style: "columns" },
  { id: "plot1", title: "Signal Line", color: SILVER, lineWidth: 2 },
  { id: "plot2", title: "Zero Line", color: SILVER, lineWidth: 1 }
];
var metadata = {
  title: "Delta-RSI Oscillator",
  shortTitle: "D-RSI",
  overlay: false
};
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var mget = (A, i, j, nrows) => A[i + nrows * j];
var mset = (A, value, i, j, nrows) => {
  A[i + nrows * j] = value;
};
function transpose(A, nrows, ncolumns) {
  const AT = new Array(nrows * ncolumns).fill(0);
  for (let i = 0; i <= nrows - 1; i++) {
    for (let j = 0; j <= ncolumns - 1; j++)
      mset(AT, mget(A, i, j, nrows), j, i, ncolumns);
  }
  return AT;
}
function multiply(A, B, nrowsA, ncolumnsA, ncolumnsB) {
  const C = new Array(nrowsA * ncolumnsB).fill(0);
  const nrowsB = ncolumnsA;
  for (let i = 0; i <= nrowsA - 1; i++) {
    for (let j = 0; j <= ncolumnsB - 1; j++) {
      let elementC = 0;
      for (let k = 0; k <= ncolumnsA - 1; k++)
        elementC = elementC + mget(A, i, k, nrowsA) * mget(B, k, j, nrowsB);
      mset(C, elementC, i, j, nrowsA);
    }
  }
  return C;
}
function vnorm(X, n) {
  let norm = 0;
  for (let i = 0; i <= n - 1; i++)
    norm = norm + Math.pow(X[i], 2);
  return Math.sqrt(norm);
}
function qrDiag(A, nrows, ncolumns) {
  const Q = new Array(nrows * ncolumns).fill(0);
  const R = new Array(ncolumns * ncolumns).fill(0);
  const a = new Array(nrows).fill(0);
  for (let i = 0; i <= nrows - 1; i++)
    a[i] = mget(A, i, 0, nrows);
  let r = vnorm(a, nrows);
  mset(R, r, 0, 0, ncolumns);
  for (let i = 0; i <= nrows - 1; i++)
    mset(Q, a[i] / r, i, 0, nrows);
  if (ncolumns !== 1) {
    for (let k = 1; k <= ncolumns - 1; k++) {
      for (let i = 0; i <= nrows - 1; i++)
        a[i] = mget(A, i, k, nrows);
      for (let j = 0; j <= k - 1; j++) {
        r = 0;
        for (let i = 0; i <= nrows - 1; i++)
          r = r + mget(Q, i, j, nrows) * a[i];
        mset(R, r, j, k, ncolumns);
        for (let i = 0; i <= nrows - 1; i++)
          a[i] = a[i] - r * mget(Q, i, j, nrows);
      }
      r = vnorm(a, nrows);
      mset(R, r, k, k, ncolumns);
      for (let i = 0; i <= nrows - 1; i++)
        mset(Q, a[i] / r, i, k, nrows);
    }
  }
  return [Q, R];
}
function pinv(A, nrows, ncolumns) {
  const [Q, R] = qrDiag(A, nrows, ncolumns);
  const QT = transpose(Q, nrows, ncolumns);
  const Rinv = new Array(ncolumns * ncolumns).fill(0);
  mset(Rinv, 1 / mget(R, 0, 0, ncolumns), 0, 0, ncolumns);
  if (ncolumns !== 1) {
    for (let j = 1; j <= ncolumns - 1; j++) {
      for (let i = 0; i <= j - 1; i++) {
        let r = 0;
        for (let k = i; k <= j - 1; k++)
          r = r + mget(Rinv, i, k, ncolumns) * mget(R, k, j, ncolumns);
        mset(Rinv, r, i, j, ncolumns);
      }
      for (let k = 0; k <= j - 1; k++) {
        mset(Rinv, -mget(Rinv, k, j, ncolumns) / mget(R, j, j, ncolumns), k, j, ncolumns);
      }
      mset(Rinv, 1 / mget(R, j, j, ncolumns), j, j, ncolumns);
    }
  }
  return multiply(Rinv, QT, ncolumns, ncolumns, nrows);
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const { window, degree } = cfg;
  const J = new Array(window * (degree + 1)).fill(0);
  for (let i = 0; i <= window - 1; i++) {
    for (let j = 0; j <= degree; j++)
      mset(J, Math.pow(i, j), i, j, window);
  }
  const C = pinv(J, window, degree + 1);
  const Y = new Array(window).fill(NaN);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        rsi: taStep.rsi(cfg.rsiLength),
        signal: taStep.ema(cfg.signalLength),
        rsiArr: [],
        drsi: [],
        plot0: [],
        plot1: [],
        plot2: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.rsi, s.signal];
      s.series = [s.rsiArr, s.drsi, s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, bar, bars) {
      const b = bars[bar];
      const src = s.rsiArr;
      src[bar] = s.rsi.step(value(b));
      for (let j = 0; j <= window - 1; j++) {
        const k = bar - (window - 1 - j);
        Y[j] = k >= 0 ? src[k] : NaN;
      }
      const coef = multiply(C, Y, degree + 1, window, 1);
      let d = 0;
      for (let i = 1; i <= degree; i++)
        d = d + i * coef[i] * Math.pow(window - 1, i - 1);
      const drsi = Number.isFinite(d) ? d : NaN;
      s.drsi[bar] = drsi;
      const signal = s.signal.step(drsi);
      const prev = bar > 0 ? s.drsi[bar - 1] : NaN;
      const rising = lt(prev, drsi);
      const col = ge(drsi, 0) ? rising ? UP_RISING : UP_FALLING : rising ? DOWN_RISING : DOWN_FALLING;
      s.plot0[bar] = { time: b.time, value: drsi, color: col };
      s.plot1[bar] = { time: b.time, value: cfg.showSignal ? signal : NaN };
      s.plot2[bar] = { time: b.time, value: 0 };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() }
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
var DeltaRsiOscillator = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  DeltaRsiOscillator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
