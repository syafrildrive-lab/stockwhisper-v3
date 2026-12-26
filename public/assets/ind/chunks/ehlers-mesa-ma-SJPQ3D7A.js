import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ehlers-mesa-ma.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  src: "hl2",
  fastLimit: 0.5,
  slowLimit: 0.05,
  markCrossovers: false,
  fillRegion: false,
  barColorsOn: false
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "hl2" },
  { id: "fastLimit", type: "float", title: "Fast Limit", defval: 0.5, min: 0.01, max: 1, step: 0.01 },
  { id: "slowLimit", type: "float", title: "Slow Limit", defval: 0.05, min: 0.01, max: 1, step: 0.01 },
  { id: "markCrossovers", type: "bool", title: "Mark crossover points", defval: false },
  { id: "fillRegion", type: "bool", title: "Fill MAMA/FAMA Region", defval: false },
  { id: "barColorsOn", type: "bool", title: "Enable Bar colors", defval: false }
];
var plotConfig = [
  // duml = plot(fr ? (mama > fama ? mama : fama) : na, style=circles, color=gray, linewidth=0, title="DummyL")
  { id: "duml", title: "DummyL", color: "#808080", lineWidth: 0, style: "circles" },
  { id: "plot0", title: "MAMA", color: "#FF0000", lineWidth: 2 },
  { id: "plot1", title: "FAMA", color: "#008000", lineWidth: 2 }
];
var metadata = {
  title: "Ehlers MESA Adaptive Moving Average",
  shortTitle: "MESA",
  overlay: true
};
var nz = (v) => Number.isFinite(v) ? v : 0;
var back = (arr, i, k) => i - k >= 0 ? arr[i - k] : NaN;
var ne = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && a !== b;
function study(inputs) {
  const { fastLimit: fl, slowLimit: sl, src, markCrossovers, fillRegion, barColorsOn } = { ...defaultInputs, ...inputs };
  const source = barSource(src);
  const value = (v) => Number.isFinite(v) ? v : NaN;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const st = {
        cross: taStep.cross(),
        s: [],
        sp: [],
        dt: [],
        q1: [],
        i1: [],
        i2: [],
        q2: [],
        re: [],
        im: [],
        p1: [],
        p3: [],
        p: [],
        phase: [],
        mama: [],
        fama: [],
        mamaPlot: [],
        famaPlot: [],
        dumlPlot: [],
        arrows: [],
        barColors: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      st.steps = markCrossovers ? [st.cross] : [];
      st.lists = [st.arrows, st.barColors];
      st.series = [
        st.s,
        st.sp,
        st.dt,
        st.q1,
        st.i1,
        st.i2,
        st.q2,
        st.re,
        st.im,
        st.p1,
        st.p3,
        st.p,
        st.phase,
        st.mama,
        st.fama,
        st.mamaPlot,
        st.famaPlot,
        st.dumlPlot
      ];
      return st;
    },
    bar(st, i, bars) {
      const { s, sp, dt, q1, i1, i2, q2, re, im, p1, p3, p, phase, mama, fama } = st;
      const b = bars[i];
      s[i] = source(b);
      const hilbert = (x, i3) => (0.0962 * x[i3] + 0.5769 * nz(back(x, i3, 2)) - 0.5769 * nz(back(x, i3, 4)) - 0.0962 * nz(back(x, i3, 6))) * (0.075 * nz(back(p, i3, 1)) + 0.54);
      sp[i] = (4 * s[i] + 3 * back(s, i, 1) + 2 * back(s, i, 2) + back(s, i, 3)) / 10;
      dt[i] = hilbert(sp, i);
      q1[i] = hilbert(dt, i);
      i1[i] = nz(back(dt, i, 3));
      const jI = hilbert(i1, i);
      const jq = hilbert(q1, i);
      const i2_ = i1[i] - jq;
      const q2_ = q1[i] + jI;
      i2[i] = 0.2 * i2_ + 0.8 * nz(back(i2, i, 1));
      q2[i] = 0.2 * q2_ + 0.8 * nz(back(q2, i, 1));
      const re_ = i2[i] * nz(back(i2, i, 1)) + q2[i] * nz(back(q2, i, 1));
      const im_ = i2[i] * nz(back(q2, i, 1)) - q2[i] * nz(back(i2, i, 1));
      re[i] = 0.2 * re_ + 0.8 * nz(back(re, i, 1));
      im[i] = 0.2 * im_ + 0.8 * nz(back(im, i, 1));
      p1[i] = ne(im[i], 0) && ne(re[i], 0) ? 360 / Math.atan(im[i] / re[i]) : nz(back(p, i, 1));
      const prevP1 = nz(back(p1, i, 1));
      const p2 = p1[i] > 1.5 * prevP1 ? 1.5 * prevP1 : p1[i] < 0.67 * prevP1 ? 0.67 * prevP1 : p1[i];
      p3[i] = p2 < 6 ? 6 : p2 > 50 ? 50 : p2;
      p[i] = 0.2 * p3[i] + 0.8 * nz(back(p3, i, 1));
      phase[i] = Math.atan(q1[i] / i1[i]);
      const dphase_ = nz(back(phase, i, 1)) - phase[i];
      const dphase = dphase_ < 1 ? 1 : dphase_;
      const alpha_ = fl / dphase;
      const alpha = alpha_ < sl ? sl : alpha_ > fl ? fl : alpha_;
      mama[i] = alpha * s[i] + (1 - alpha) * nz(back(mama, i, 1));
      fama[i] = 0.5 * alpha * mama[i] + (1 - 0.5 * alpha) * nz(back(fama, i, 1));
      const time = b.time;
      const m = mama[i];
      const f = fama[i];
      st.mamaPlot[i] = { time, value: value(m) };
      st.famaPlot[i] = { time, value: value(f) };
      st.dumlPlot[i] = { time, value: fillRegion ? value(m > f ? m : f) : NaN };
      if (markCrossovers && st.cross.step(m, f)) {
        const v = m < f ? -1 : 1;
        st.arrows.push({ time, id: "arrow0", value: v, color: v > 0 ? "#00FF00" : "#FF0000" });
      }
      if (barColorsOn)
        st.barColors.push({ time, color: m > f ? "#00FF00" : "#FF0000", id: "barcolor0" });
    },
    result(st) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { duml: st.dumlPlot.slice(), plot0: st.mamaPlot.slice(), plot1: st.famaPlot.slice() },
        // fill(duml, mamal, red, transp=70, title="NegativeFill") / fill(duml, famal, green, transp=70, title="PositiveFill")
        fills: [
          { plot1: "duml", plot2: "plot0", options: { title: "NegativeFill", color: "rgba(255, 0, 0, 0.3)" } },
          { plot1: "duml", plot2: "plot1", options: { title: "PositiveFill", color: "rgba(0, 128, 0, 0.3)" } }
        ],
        arrows: st.arrows.slice(),
        barColors: st.barColors.slice()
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
var EhlersMESAMA = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  EhlersMESAMA,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
