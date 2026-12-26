import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/linear-predictive-filters.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  choice: "Griffiths Spectrum and Dominant Cycle",
  useTestSignal: false,
  src: "close",
  lowerBound: 18,
  upperBound: 40,
  length: 40,
  barsForward: 2
};
var CHOICES = [
  "Griffiths Predictor",
  "Griffiths Spectrum",
  "Griffiths Dominant Cycle",
  "Griffiths Spectrum and Dominant Cycle"
];
var inputConfig = [
  { id: "choice", type: "string", title: "Select Indicator:", defval: "Griffiths Spectrum and Dominant Cycle", options: CHOICES },
  { id: "useTestSignal", type: "bool", title: "Use Test Signal:", defval: false },
  { id: "src", type: "source", title: "Source:", defval: "close" },
  { id: "lowerBound", type: "int", title: "Lower Bound:", defval: 18 },
  { id: "upperBound", type: "int", title: "Upper Bound:", defval: 40 },
  { id: "length", type: "int", title: "Length:", defval: 40 },
  { id: "barsForward", type: "int", title: "Griffiths Predictor Bars Forward:", defval: 2 }
];
var SPECTRUM_PERIODS = Array.from({ length: 22 }, (_v, j) => 18 + j);
var plotConfig = [
  { id: "plot0", title: "Signal", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "Predict", color: color.red, lineWidth: 1 },
  ...SPECTRUM_PERIODS.map((k, j) => ({
    id: `plot${2 + j}`,
    title: `Spectrum ${k}`,
    color: "#000000",
    lineWidth: 1,
    style: "columns",
    histbase: k
  })),
  { id: "plot24", title: "Dominant Cycle", color: color.blue, lineWidth: 3 }
];
var metadata = {
  title: "TASC 2025.01 Linear Predictive Filters",
  shortTitle: "LPF",
  overlay: false
};
var gt = (a, b) => a - b > 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > 1e-10);
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > 1e-10;
function pineFor(from, to, body) {
  if (from <= to)
    for (let i = from; i <= to; i++)
      body(i);
  else
    for (let i = from; i >= to; i--)
      body(i);
}
function arrMax(a) {
  let m = NaN;
  for (const v of a)
    if (Number.isFinite(v) && (isNaN(m) || v > m))
      m = v;
  return m;
}
function griffithsUpdate(signal, i, length, XX, Coef) {
  const MU = 1 / length;
  let XBar = 0;
  XX[length] = signal[i];
  pineFor(1, length - 1, (count) => {
    const k = i - (length - count);
    XX[count] = k >= 0 && !isNaN(signal[k]) ? signal[k] : 0;
  });
  pineFor(1, length, (count) => {
    XBar += XX[length - count] * Coef[count];
  });
  pineFor(1, length, (count) => {
    Coef[count] = Coef[count] + MU * (XX[length] - XBar) * XX[length - count];
  });
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { lowerBound: LBound, upperBound: UBound, length: Length, useTestSignal } = cfg;
  const value = barSource(cfg.src);
  const nz = (v) => isNaN(v) ? 0 : v;
  const FROT = 2 * Math.PI;
  const hpA0 = Math.PI * Math.sqrt(2) / UBound;
  const hpA1 = Math.exp(-hpA0);
  const hpC2 = 2 * hpA1 * Math.cos(hpA0);
  const hpC3 = -hpA1 * hpA1;
  const hpC1 = (1 + hpC2 - hpC3) * 0.25;
  const ssA0 = Math.PI * Math.sqrt(2) / LBound;
  const ssA1 = Math.exp(-ssA0);
  const ssC2 = 2 * ssA1 * Math.cos(ssA0);
  const ssC3 = -ssA1 * ssA1;
  const ssC1 = 1 - ssC2 - ssC3;
  const length2 = Math.max(UBound, Length);
  const LP1 = length2 + 1;
  const cosT = /* @__PURE__ */ new Map();
  const sinT = /* @__PURE__ */ new Map();
  pineFor(LBound, UBound, (period) => {
    const c = [];
    const s = [];
    for (let count = 1; count <= length2; count++) {
      const a0 = FROT * count / period;
      c[count] = Math.cos(a0);
      s[count] = Math.sin(a0);
    }
    cosT.set(period, c);
    sinT.set(period, s);
  });
  const d1 = cfg.choice === "Griffiths Predictor";
  const d2 = cfg.choice === "Griffiths Spectrum" || cfg.choice === "Griffiths Spectrum and Dominant Cycle";
  const d3 = cfg.choice === "Griffiths Dominant Cycle" || cfg.choice === "Griffiths Spectrum and Dominant Cycle";
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        src: [],
        hp: [],
        lp: [],
        signal: [],
        cycle: [],
        plots: Array.from({ length: 25 }, () => []),
        steps: [],
        vars: {
          peak: NaN,
          xx1: new Array(Length + 1).fill(0),
          coef1: new Array(Length + 1).fill(0),
          xx2: new Array(LP1).fill(0),
          coef2: new Array(LP1).fill(0),
          pwr: new Array(LP1).fill(0)
          // Pwr column 0 (column 1 is written by Pine but not used)
        },
        lists: [],
        series: []
      };
      s.series = [s.src, s.hp, s.lp, s.signal, s.cycle, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const { src, hp, lp, signal, cycle } = s;
      const v = s.vars;
      src[i] = value(bars[i]);
      hp[i] = i >= 4 ? hpC1 * (src[i] - 2 * src[i - 1] + src[i - 2]) + hpC2 * nz(hp[i - 1]) + hpC3 * nz(hp[i - 2]) : 0;
      lp[i] = i >= 4 ? ssC1 * ((hp[i] + hp[i - 1]) / 2) + ssC2 * nz(lp[i - 1]) + ssC3 * nz(lp[i - 2]) : hp[i];
      v.peak = 0.991 * nz(v.peak);
      if (gt(Math.abs(lp[i]), v.peak))
        v.peak = Math.abs(lp[i]);
      signal[i] = useTestSignal ? Math.sin(FROT * i / 30) : ne(v.peak, 0) ? lp[i] / v.peak : 0;
      let XPred = 0;
      {
        const length = Length;
        const XX = v.xx1;
        const Coef = v.coef1;
        const barsF = 2;
        griffithsUpdate(signal, i, length, XX, Coef);
        pineFor(1, barsF, (advance) => {
          XPred = 0;
          pineFor(1, length, (count) => {
            XPred += XX[length + 1 - count] * Coef[count];
          });
          pineFor(advance, length - advance, (count) => {
            XX[count] = XX[count + 1];
          });
          pineFor(1, length - 1, (count) => {
            XX[count] = XX[count + 1];
          });
          XX[length] = XPred;
        });
      }
      const sp = new Array(100).fill("#000000");
      {
        const length = length2;
        const XX = v.xx2;
        const Coef = v.coef2;
        const pwr = v.pwr;
        griffithsUpdate(signal, i, length, XX, Coef);
        pineFor(LBound, UBound, (period) => {
          let re = 0;
          let im = 0;
          const c = cosT.get(period);
          const s2 = sinT.get(period);
          pineFor(1, length, (count) => {
            re += Coef[count] * c[count];
            im += Coef[count] * s2[count];
          });
          const denom = Math.pow(1 - re, 2) + Math.pow(im, 2);
          pwr[period] = 0.1 / denom;
        });
        const MaxPwr = arrMax(pwr);
        let cyc = pwr.indexOf(MaxPwr);
        const prev = i > 0 ? cycle[i - 1] : NaN;
        if (ge(cyc, prev + 2))
          cyc = prev + 2;
        else if (ge(prev - 2, cyc))
          cyc = prev - 2;
        cycle[i] = cyc;
        const norm = pwr.slice();
        if (ne(MaxPwr, 0))
          pineFor(LBound, UBound, (period) => {
            norm[period] = norm[period] / MaxPwr;
          });
        pineFor(LBound, UBound, (period) => {
          const p0 = norm[period];
          const r = ge(p0, 0.5) ? 255 : 255 * 2 * p0;
          const g = ge(p0, 0.5) ? 255 * (2 * p0 - 1) : 0;
          sp[period] = Number.isFinite(g) ? String(color.rgb(r, g, 0)) : String(color.rgb(255, 255, 255));
        });
      }
      const time = bars[i].time;
      s.plots[0][i] = { time, value: d1 ? signal[i] : NaN };
      s.plots[1][i] = { time, value: d1 ? XPred : NaN };
      SPECTRUM_PERIODS.forEach((k, j) => {
        s.plots[2 + j][i] = { time, value: d2 ? k + 1 : NaN, color: sp[k] };
      });
      s.plots[24][i] = { time, value: d3 ? cycle[i] : NaN };
    },
    copyVars: (v) => ({
      peak: v.peak,
      xx1: v.xx1.slice(),
      coef1: v.coef1.slice(),
      xx2: v.xx2.slice(),
      coef2: v.coef2.slice(),
      pwr: v.pwr.slice()
    }),
    result(s) {
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        // hline(0, display = D1): Pine default hline colour and dashed style
        hlines: d1 ? [{ value: 0, options: { color: "#787B86", linestyle: "dashed" } }] : [],
        markers: []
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
var LinearPredictiveFilters = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  LinearPredictiveFilters,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
