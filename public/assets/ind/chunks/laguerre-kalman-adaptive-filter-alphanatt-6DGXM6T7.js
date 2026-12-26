import {
  WindowStdev,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/laguerre-kalman-adaptive-filter-alphanatt.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  gamma: 0.5,
  adaptivePeriod: 20,
  noiseLevel: 0.5,
  threshold: 1e-3
};
var inputConfig = [
  { id: "gamma", type: "float", title: "Laguerre Gamma", defval: 0.5, min: 0.1, max: 0.99, step: 0.01 },
  { id: "adaptivePeriod", type: "int", title: "Adaptive Period", defval: 20, min: 5, max: 100 },
  { id: "noiseLevel", type: "float", title: "Kalman Noise Reduction", defval: 0.5, min: 0.1, max: 2, step: 0.1 },
  { id: "threshold", type: "float", title: "Trend Threshold", defval: 1e-3, min: 1e-4, max: 0.01, step: 1e-4 }
];
var UP_COL = "#00F1FF";
var DOWN_COL = "#FF019A";
var plotConfig = [
  { id: "plot0", title: "Laguerre-Kalman Filter", color: DOWN_COL, lineWidth: 2 }
];
var metadata = {
  title: "Laguerre-Kalman Adaptive Filter | AlphaNatt",
  shortTitle: "LKAF AlphaNatt",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var nz = (v) => isNaN(v) ? 0 : v;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { gamma, adaptivePeriod, noiseLevel, threshold } = cfg;
  return {
    init() {
      const dev = new WindowStdev(adaptivePeriod);
      const ema = taStep.ema(3);
      const s = {
        dev,
        ema,
        smoothed: [],
        plot0: [],
        flags: [[], []],
        times: [[], []],
        steps: [dev, ema],
        vars: { l0: NaN, l1: NaN, l2: NaN, l3: NaN, a0: NaN, a1: NaN, a2: NaN, a3: NaN, estimate: NaN, errorCovariance: 1 },
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.smoothed, s.plot0, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const c = b.close;
      const stdev = s.dev.step(c);
      const L0 = (1 - gamma) * c + gamma * nz(v.l0);
      const L1 = -gamma * L0 + nz(v.l0) + gamma * nz(v.l1);
      const L2 = -gamma * L1 + nz(v.l1) + gamma * nz(v.l2);
      const L3 = -gamma * L2 + nz(v.l2) + gamma * nz(v.l3);
      v.l0 = L0;
      v.l1 = L1;
      v.l2 = L2;
      v.l3 = L3;
      const laguerreFilter = (L0 + 2 * L1 + 2 * L2 + L3) / 6;
      if (isNaN(v.estimate))
        v.estimate = laguerreFilter;
      const predictedEstimate = v.estimate;
      const predictedError = v.errorCovariance + noiseLevel * noiseLevel;
      const kalmanGain = predictedError / (predictedError + noiseLevel);
      v.estimate = predictedEstimate + kalmanGain * (laguerreFilter - predictedEstimate);
      v.errorCovariance = (1 - kalmanGain) * predictedError;
      const volatility = stdev / c;
      const adaptiveGamma = Math.min(0.99, Math.max(0.1, gamma * (1 + volatility * 10)));
      const A0 = (1 - adaptiveGamma) * c + adaptiveGamma * nz(v.a0);
      const A1 = -adaptiveGamma * A0 + nz(v.a0) + adaptiveGamma * nz(v.a1);
      const A2 = -adaptiveGamma * A1 + nz(v.a1) + adaptiveGamma * nz(v.a2);
      const A3 = -adaptiveGamma * A2 + nz(v.a2) + adaptiveGamma * nz(v.a3);
      v.a0 = A0;
      v.a1 = A1;
      v.a2 = A2;
      v.a3 = A3;
      const adaptiveFilter = (A0 + 2 * A1 + 2 * A2 + A3) / 6;
      const smoothed = s.ema.step((v.estimate + adaptiveFilter) / 2);
      s.smoothed[i] = smoothed;
      const prev = i > 0 ? s.smoothed[i - 1] : NaN;
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const filterTrend = gt(smoothed, prev + threshold);
      const priceTrend = gt(c, smoothed) && i > 0 && gt(prevClose, prev);
      s.plot0[i] = { time: b.time, value: smoothed, color: filterTrend && priceTrend ? UP_COL : DOWN_COL };
      const flags = [c > smoothed && prevClose <= prev, c < smoothed && prevClose >= prev];
      for (let k = 0; k < 2; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(b.time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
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
  { id: "alert0", title: "Filter Cross Up", message: "Price crossed above Laguerre-Kalman Filter" },
  { id: "alert1", title: "Filter Cross Down", message: "Price crossed below Laguerre-Kalman Filter" }
];
var LaguerreKalmanAdaptiveFilterAlphanatt = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  LaguerreKalmanAdaptiveFilterAlphanatt,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
