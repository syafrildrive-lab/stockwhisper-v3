import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/mesa-adaptive-ehlers-flow.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastLimit: 0.5,
  slowLimit: 0.05,
  bandMultiplier: 1.5,
  gradientSteps: 10,
  signalSmoothing: 3
};
var inputConfig = [
  { id: "fastLimit", type: "float", title: "Fast Limit", defval: 0.5, step: 0.1 },
  { id: "slowLimit", type: "float", title: "Slow Limit", defval: 0.05, step: 0.01 },
  { id: "bandMultiplier", type: "float", title: "Band Multiplier", defval: 1.5, step: 0.1 },
  { id: "gradientSteps", type: "int", title: "Gradient Steps", defval: 10 },
  { id: "signalSmoothing", type: "int", title: "Signal Smoothing", defval: 3 }
];
var BULL = "#00F1FF";
var BEAR = "#FF019A";
var plotConfig = [
  { id: "plot0", title: "MESA Adaptive", color: BULL, lineWidth: 2 },
  { id: "plot1", title: "FAMA", color: String(color.new(BULL, 50)), lineWidth: 1, display: "none" }
];
var metadata = {
  title: "MESA Adaptive Ehlers Flow | AlphaNatt",
  shortTitle: "MESA Adaptive Ehlers Flow | AlphaNatt",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nonZero = (x) => !isNaN(x) && Math.abs(x) > EPS;
var nz = (x) => isNaN(x) ? 0 : x;
var min = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.min(a, b);
var max = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
var at = (x, i) => i >= 0 ? x[i] : NaN;
var hilbert = (x, i, per1) => (0.0962 * x[i] + 0.5769 * nz(at(x, i - 2)) - 0.5769 * nz(at(x, i - 4)) - 0.0962 * nz(at(x, i - 6))) * (0.075 * nz(per1) + 0.54);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { fastLimit, slowLimit } = cfg;
  return {
    init() {
      const s = {
        mamaEma: taStep.ema(cfg.signalSmoothing),
        famaEma: taStep.ema(cfg.signalSmoothing),
        price: [],
        smooth: [],
        detrender: [],
        q1: [],
        i1: [],
        i2: [],
        q2: [],
        re: [],
        im: [],
        period: [],
        phase: [],
        alpha: [],
        mama: [],
        fama: [],
        plot0: [],
        plot1: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.mamaEma, s.famaEma];
      s.series = [
        s.price,
        s.smooth,
        s.detrender,
        s.q1,
        s.i1,
        s.i2,
        s.q2,
        s.re,
        s.im,
        s.period,
        s.phase,
        s.alpha,
        s.mama,
        s.fama,
        s.plot0,
        s.plot1
      ];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const { smooth, detrender, q1, i1, i2, q2, re, im, period, phase, alpha, mama, fama } = s;
      const price = (b.high + b.low) / 2;
      s.price[i] = price;
      const prices = s.price;
      smooth[i] = (4 * price + 3 * nz(at(prices, i - 1)) + 2 * nz(at(prices, i - 2)) + nz(at(prices, i - 3))) / 10;
      const per1 = at(period, i - 1);
      detrender[i] = hilbert(smooth, i, per1);
      q1[i] = hilbert(detrender, i, per1);
      i1[i] = nz(at(detrender, i - 3));
      const ji = hilbert(i1, i, per1);
      const jq = hilbert(q1, i, per1);
      i2[i] = 0.2 * (i1[i] - jq) + 0.8 * nz(at(i2, i - 1));
      q2[i] = 0.2 * (q1[i] + ji) + 0.8 * nz(at(q2, i - 1));
      const i2p = nz(at(i2, i - 1));
      const q2p = nz(at(q2, i - 1));
      re[i] = 0.2 * (i2[i] * i2p + q2[i] * q2p) + 0.8 * nz(at(re, i - 1));
      im[i] = 0.2 * (i2[i] * q2p - q2[i] * i2p) + 0.8 * nz(at(im, i - 1));
      let p = per1;
      if (nonZero(im[i]) && nonZero(re[i]))
        p = 2 * Math.PI / Math.atan(im[i] / re[i]);
      p = max(1.5, min(p, 50));
      period[i] = 0.2 * p + 0.8 * nz(per1);
      phase[i] = Math.atan(q1[i] / i1[i]) * 180 / Math.PI;
      let dp = nz(at(phase, i - 1)) - phase[i];
      dp = max(1, min(dp, 50));
      let a = fastLimit / dp;
      a = max(slowLimit, min(a, fastLimit));
      alpha[i] = a;
      mama[i] = a * price + (1 - a) * nz(at(mama, i - 1));
      fama[i] = 0.5 * a * mama[i] + (1 - 0.5 * a) * nz(at(fama, i - 1));
      const mamaSmooth = s.mamaEma.step(mama[i]);
      const famaSmooth = s.famaEma.step(fama[i]);
      const bull = gt(mamaSmooth, famaSmooth) && gt(b.close, mamaSmooth);
      const bear = lt(mamaSmooth, famaSmooth) && lt(b.close, mamaSmooth);
      const c = bull ? BULL : bear ? BEAR : color.gray;
      s.plot0[i] = { time: b.time, value: mamaSmooth, color: c };
      s.plot1[i] = { time: b.time, value: famaSmooth, color: String(color.new(c, 50)) };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() }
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
var MesaAdaptiveEhlersFlow = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MesaAdaptiveEhlersFlow,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
