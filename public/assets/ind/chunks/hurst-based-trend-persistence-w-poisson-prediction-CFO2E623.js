import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/hurst-based-trend-persistence-w-poisson-prediction.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  lookback: 20,
  lambdaLookback: 180,
  decayFactor: 0.618,
  volatilityLookback: 49
};
var inputConfig = [
  { id: "lookback", type: "int", title: "Hurst Lookback Period", defval: 20, min: 2 },
  { id: "lambdaLookback", type: "int", title: "Poisson Lookback Period", defval: 180, min: 10 },
  { id: "decayFactor", type: "float", title: "Poisson Decay Factor (0-1)", defval: 0.618, min: 0.5, max: 1 },
  { id: "volatilityLookback", type: "int", title: "Volatility Lookback", defval: 49, min: 5 }
];
var PROJ = "#ff8400";
var plotConfig = [
  { id: "plot0", title: "Poisson Projection", color: PROJ, lineWidth: 8, style: "area" },
  { id: "plot1", title: "Rolling Hurst Oscillator", color: color.green, lineWidth: 2 }
];
var metadata = {
  title: "Hurst-Based Trend Persistence w/Poisson Prediction",
  shortTitle: "Trending",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
var le = (a, b) => ge(b, a);
var ne = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && Math.abs(a - b) > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { lookback, lambdaLookback, decayFactor, volatilityLookback } = cfg;
  return {
    init() {
      const s = {
        plot0: [],
        plot1: [],
        steps: [],
        vars: {
          lastColorChangeBar: NaN,
          lastOscColor: null,
          weightedSumIntervals: 0,
          weightSum: 0,
          intervalsCount: 0,
          stableColorBarCount: 0
        },
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const close = (k) => k >= 0 ? bars[k].close : NaN;
      let sumSqVol = 0;
      for (let j = 0; j <= volatilityLookback - 1; j++) {
        const delta = close(i - j) - close(i - j - 1);
        sumSqVol += delta * delta;
      }
      const stdevVol = Math.sqrt(sumSqVol / volatilityLookback);
      const minInterval = Number.isNaN(stdevVol) ? NaN : Math.round(Math.max(3, Math.min(10, stdevVol * 5)));
      let hurstOsc = NaN;
      if (i + 1 >= lookback) {
        let sumClose = 0;
        for (let j = 0; j <= lookback - 1; j++)
          sumClose += close(i - (lookback - 1 - j));
        const mean = sumClose / lookback;
        let sumSq = 0;
        for (let j = 0; j <= lookback - 1; j++) {
          const dev = close(i - (lookback - 1 - j)) - mean;
          sumSq += dev * dev;
        }
        const stdev = Math.sqrt(sumSq / lookback);
        let cSum = 0;
        let localMax = -1e10;
        let localMin = 1e10;
        for (let j = 0; j <= lookback - 1; j++) {
          cSum += close(i - (lookback - 1 - j)) - mean;
          localMax = Math.max(localMax, cSum);
          localMin = Math.min(localMin, cSum);
        }
        const R = localMax - localMin;
        const RS = ne(stdev, 0) ? R / stdev : NaN;
        const H = gt(RS, 0) ? Math.log(RS) / Math.log(lookback) : NaN;
        hurstOsc = Number.isNaN(H) ? NaN : H - 0.5;
      }
      const priceSlope = close(i) - close(i - (lookback - 1));
      const oscillatorColor = ge(priceSlope, 0) ? color.green : color.red;
      if (v.lastOscColor === null) {
        v.lastOscColor = oscillatorColor;
        v.lastColorChangeBar = i;
        v.stableColorBarCount = 0;
      } else {
        if (oscillatorColor === v.lastOscColor)
          v.stableColorBarCount += 1;
        else
          v.stableColorBarCount = 0;
        if (ge(v.stableColorBarCount, minInterval)) {
          const currentInterval = i - v.lastColorChangeBar;
          if (le(i - v.lastColorChangeBar, lambdaLookback)) {
            const weight = Math.pow(decayFactor, v.intervalsCount);
            v.weightedSumIntervals += currentInterval * weight;
            v.weightSum += weight;
            v.intervalsCount += 1;
          }
          v.lastColorChangeBar = i;
          v.lastOscColor = oscillatorColor;
          v.stableColorBarCount = 0;
        }
      }
      const avgInterval = gt(v.weightSum, 0) ? v.weightedSumIntervals / v.weightSum : NaN;
      const lambda = !Number.isNaN(avgInterval) && gt(avgInterval, 0) ? 1 / avgInterval : 0;
      const t = !Number.isNaN(v.lastColorChangeBar) ? i - v.lastColorChangeBar : 0;
      const p = gt(lambda, 0) ? 1 - Math.exp(-lambda * t) : 0;
      const projTransp = 255 - Math.round(p * 255);
      const time = bars[i].time;
      s.plot0[i] = { time, value: p, color: String(color.new(PROJ, projTransp)) };
      s.plot1[i] = { time, value: hurstOsc, color: oscillatorColor };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: [{ value: 0, options: { title: "Baseline (H = 0.5)", color: "#999eb0", linestyle: "dashed" } }]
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
var HurstBasedTrendPersistenceWPoissonPrediction = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  HurstBasedTrendPersistenceWPoissonPrediction,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
