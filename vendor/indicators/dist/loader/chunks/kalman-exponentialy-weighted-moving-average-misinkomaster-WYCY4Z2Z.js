import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/kalman-exponentialy-weighted-moving-average-misinkomaster.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  n: 45,
  src: "close",
  processNoise: 5e-4,
  measureNoise: 0.097
};
var inputConfig = [
  { id: "n", type: "int", title: "Length", defval: 45, min: 2, step: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "processNoise", type: "float", title: "Process Noise (Q)", defval: 5e-4, min: 0, step: 1e-5 },
  { id: "measureNoise", type: "float", title: "Measurement Noise (R)", defval: 0.097, min: 0, step: 1e-3 }
];
var NONE = String(color.rgb(0, 0, 0, 100));
var LONG = String(color.rgb(40, 215, 255, 10));
var LONG_FILL = String(color.rgb(25, 230, 255, 50));
var SHORT = String(color.rgb(225, 30, 255, 10));
var SHORT_FILL = String(color.rgb(215, 40, 255, 60));
var plotConfig = [
  { id: "plot0", title: "Weighted Moving Average", color: LONG, lineWidth: 3 },
  { id: "plot1", title: "Exponentialy Weighted Moving Average", color: LONG, lineWidth: 3 }
];
var metadata = {
  title: "Kalman Exponentialy Weighted Moving Average | MisinkoMaster",
  shortTitle: "KEWMA | MisinkoMaster",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.n;
  const value = barSource(cfg.src);
  const a = 2 / (len + 1);
  const n1 = Math.abs(Math.round(len / 2));
  const Q = cfg.processNoise;
  const R = cfg.measureNoise;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const w1 = taStep.wma();
      const w2 = taStep.wma();
      const up = taStep.crossover();
      const dn = taStep.crossunder();
      const s = {
        w1,
        w2,
        up,
        dn,
        wma: [],
        plot0: [],
        plot1: [],
        colT: [],
        steps: [w1, w2, up, dn],
        vars: { xhat: NaN, P: 1, c: NONE, cT: NONE },
        lists: [],
        series: []
      };
      s.series = [s.wma, s.plot0, s.plot1, s.colT];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const src = value(b);
      if (i === 0)
        v.xhat = src;
      const xhatPrior = v.xhat;
      const pPrior = v.P + Q;
      const K = pPrior / (pPrior + R);
      v.xhat = xhatPrior + K * (src - xhatPrior);
      v.P = (1 - K) * pPrior;
      const xhat = v.xhat;
      const wma = s.w1.step(xhat, n1) * 2 - s.w2.step(xhat, len);
      s.wma[i] = wma;
      const prev = i > 0 ? s.wma[i - 1] : NaN;
      let e = wma * a + prev * (1 - a);
      e = e * a + prev * (1 - a);
      e = e * a + prev * (1 - a);
      const long = s.up.step(wma, e);
      const short = s.dn.step(wma, e);
      if (long && !short) {
        v.c = LONG;
        v.cT = LONG_FILL;
      }
      if (short) {
        v.c = SHORT;
        v.cT = SHORT_FILL;
      }
      s.plot0[i] = { time: b.time, value: wma, color: v.c };
      s.plot1[i] = { time: b.time, value: e, color: v.c };
      s.colT[i] = v.cT;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        // fill(w, ew, colT)
        fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "Plots Background" }, colors: s.colT.slice() }]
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
var KalmanExponentialyWeightedMovingAverageMisinkomaster = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  KalmanExponentialyWeightedMovingAverageMisinkomaster,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
