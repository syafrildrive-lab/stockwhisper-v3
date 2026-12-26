import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/mama-fama.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  fastLimit: 0.5,
  slowLimit: 0.05,
  src: "hl2"
};
var inputConfig = [
  { id: "fastLimit", type: "float", title: "Fast Limit", defval: 0.5, min: 0.01, max: 1 },
  { id: "slowLimit", type: "float", title: "Slow Limit", defval: 0.05, min: 0.01, max: 0.5 },
  { id: "src", type: "source", title: "Source", defval: "hl2" }
];
var BLUE = String(color.rgb(30, 144, 255));
var ORANGE = String(color.rgb(244, 164, 96));
var plotConfig = [
  { id: "plot0", title: "MAMA", color: BLUE, lineWidth: 2 },
  { id: "plot1", title: "FAMA", color: BLUE, lineWidth: 2 }
];
var metadata = {
  title: "MAMA - FAMA (Ehlers) [KN]",
  shortTitle: "MAMA - FAMA (Ehlers) [KN]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
var nz = (x, r = 0) => Number.isFinite(x) ? x : r;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { fastLimit, slowLimit } = cfg;
  const source = barSource(cfg.src);
  const shift = (arr, v) => {
    for (let k = 6; k >= 1; k--)
      arr[k] = arr[k - 1];
    arr[0] = v;
  };
  const htCoef = (h, periodPrev2) => (0.0962 * h[0] + 0.5769 * h[2] - 0.5769 * h[4] - 0.0962 * h[6]) * (0.075 * nz(periodPrev2) + 0.54);
  const colorOf = (m, f) => gt(m, f) ? BLUE : gt(f, m) ? ORANGE : color.gray;
  const val = (x) => Number.isFinite(x) ? x : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        srcArr: [],
        mama: [],
        fama: [],
        detrH: [],
        plots: [[], []],
        markers: [],
        steps: [],
        vars: {
          smoothHist: new Array(7).fill(0),
          detrendHist: new Array(7).fill(0),
          I1Hist: new Array(7).fill(0),
          Q1Hist: new Array(7).fill(0),
          period: 0,
          periodPrev: NaN,
          periodPrev2: NaN,
          smoothPeriodPrev: NaN,
          phase: 0,
          phasePrev: NaN,
          I2Prev: NaN,
          Q2Prev: NaN,
          RePrev: NaN,
          ImPrev: NaN,
          mamaPrev: NaN,
          famaPrev: NaN
        },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.srcArr, s.mama, s.fama, s.detrH, ...s.plots];
      return s;
    },
    copyVars: (v) => ({
      ...v,
      smoothHist: v.smoothHist.slice(),
      detrendHist: v.detrendHist.slice(),
      I1Hist: v.I1Hist.slice(),
      Q1Hist: v.Q1Hist.slice()
    }),
    bar(st, i, bars) {
      const v = st.vars;
      const srcArr = st.srcArr;
      const src = source(bars[i]) ?? NaN;
      srcArr[i] = src;
      const smooth = (4 * src + 3 * nz(i >= 1 ? srcArr[i - 1] : NaN) + 2 * nz(i >= 2 ? srcArr[i - 2] : NaN) + nz(i >= 3 ? srcArr[i - 3] : NaN)) / 10;
      shift(v.smoothHist, smooth);
      const cof1 = htCoef(v.smoothHist, v.periodPrev2);
      const detrender = i > 5 ? cof1 : smooth;
      st.detrH[i] = detrender;
      shift(v.detrendHist, detrender);
      const cof2 = htCoef(v.detrendHist, v.periodPrev2);
      const Q1 = i > 5 ? cof2 : detrender;
      const I1 = nz(i - 3 >= 0 ? st.detrH[i - 3] : NaN, detrender);
      shift(v.I1Hist, I1);
      shift(v.Q1Hist, Q1);
      const cof3 = htCoef(v.I1Hist, v.periodPrev2);
      const cof4 = htCoef(v.Q1Hist, v.periodPrev2);
      const JI = i > 5 ? cof3 : I1;
      const JQ = i > 5 ? cof4 : Q1;
      const I2 = 0.2 * (I1 - JQ) + 0.8 * nz(v.I2Prev);
      const Q2 = 0.2 * (Q1 + JI) + 0.8 * nz(v.Q2Prev);
      const Re = 0.2 * (I2 * nz(v.I2Prev) + Q2 * nz(v.Q2Prev)) + 0.8 * nz(v.RePrev);
      const Im = 0.2 * (I2 * nz(v.Q2Prev) - Q2 * nz(v.I2Prev)) + 0.8 * nz(v.ImPrev);
      let period = v.period;
      if (ne(Re, 0) && ne(Im, 0)) {
        period = 360 / (Math.atan(Im / Re) * (180 / Math.PI));
      }
      period = Math.min(period, 1.5 * nz(v.periodPrev, period));
      period = Math.max(period, 0.67 * nz(v.periodPrev, period));
      period = Math.max(Math.min(period, 50), 6);
      v.period = period;
      const smoothPeriod = 0.2 * period + 0.8 * nz(v.smoothPeriodPrev, period);
      if (ne(I1, 0)) {
        v.phase = Math.atan(Q1 / I1) * (180 / Math.PI);
      }
      const phase = v.phase;
      const deltaPhase = Math.max(nz(v.phasePrev) - phase, 1);
      const alpha = Math.max(Math.min(fastLimit / deltaPhase, fastLimit), slowLimit);
      const m = alpha * src + (1 - alpha) * nz(v.mamaPrev, src);
      const f = 0.5 * alpha * m + (1 - 0.5 * alpha) * nz(v.famaPrev, src);
      st.mama[i] = m;
      st.fama[i] = f;
      v.periodPrev2 = v.periodPrev;
      v.periodPrev = period;
      v.smoothPeriodPrev = smoothPeriod;
      v.phasePrev = phase;
      v.I2Prev = I2;
      v.Q2Prev = Q2;
      v.RePrev = Re;
      v.ImPrev = Im;
      v.mamaPrev = m;
      v.famaPrev = f;
      if (i >= 1) {
        const pm = st.mama[i - 1];
        const pf = st.fama[i - 1];
        if (m > f && pm <= pf) {
          st.markers.push({ time: bars[i].time, position: "belowBar", shape: "triangleUp", color: BLUE, size: "small" });
        }
        if (m < f && pm >= pf) {
          st.markers.push({ time: bars[i].time, position: "aboveBar", shape: "triangleDown", color: ORANGE, size: "small" });
        }
      }
      const c = colorOf(m, f);
      st.plots[0][i] = { time: bars[i].time, value: val(m), color: c };
      st.plots[1][i] = { time: bars[i].time, value: val(f), color: c };
    },
    result(st) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: st.plots[0].slice(), plot1: st.plots[1].slice() },
        markers: st.markers.slice()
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
var MamaFama = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MamaFama,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
