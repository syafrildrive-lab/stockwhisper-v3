import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/savitzky-golay-hampel-filter-alphanatt.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  polyOrder: 2,
  windowSize: 21,
  hampelThreshold: 3,
  smoothingFactor: 3
};
var inputConfig = [
  { id: "polyOrder", type: "int", title: "Polynomial Order", defval: 2, min: 2, max: 5 },
  { id: "windowSize", type: "int", title: "Window Size", defval: 21, min: 7, max: 51, step: 2 },
  { id: "hampelThreshold", type: "float", title: "Hampel Threshold", defval: 3, min: 1, max: 5, step: 0.5 },
  { id: "smoothingFactor", type: "int", title: "Final Smoothing", defval: 3, min: 1, max: 7 }
];
var BULL = "#00F1FF";
var BEAR = "#FF019A";
var plotConfig = [
  { id: "plot0", title: "Savitzky-Golay Hampel Filter", color: BULL, lineWidth: 2 }
];
var metadata = {
  title: "Savitzky-Golay Hampel Filter | AlphaNatt",
  shortTitle: "SGHF | AlphaNatt",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var neq = (a, b) => Math.abs(a - b) > EPS;
var nz = (x, y = 0) => isNaN(x) ? y : x;
function sgCoeff(i, order, window) {
  const center = Math.floor(window / 2);
  const norm = window * (window * window - 1) / 12;
  if (order === 2) {
    const coeff = -center + i;
    const weight = 3 * window * (window + 1) - 7 - 20 * coeff * coeff;
    return weight / (4 * norm);
  } else if (order === 3) {
    const coeff = i - center;
    const h = coeff * coeff;
    return (315 + h * (-420 + h * 48)) / 320;
  }
  return 1 / window;
}
function median(values) {
  const s = values.slice().sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const window = cfg.windowSize % 2 === 0 ? cfg.windowSize + 1 : cfg.windowSize;
  const halfWindow = Math.floor(window / 2);
  const weights = [];
  let sumWeights = 0;
  for (let k = 0; k < window; k++) {
    weights.push(sgCoeff(k, cfg.polyOrder, window));
    sumWeights += Math.abs(weights[k]);
  }
  return {
    init() {
      const wma = taStep.wma();
      const atr = taStep.atr(14);
      const s = {
        wma,
        atr,
        sgFilter: [],
        isOutlier: [],
        finalFilter: [],
        plot0: [],
        flags: [[], []],
        times: [[], []],
        steps: [wma, atr],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.sgFilter, s.isOutlier, s.finalFilter, s.plot0, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const close = b.close;
      const closeAt = (j) => j >= 0 ? bars[j].close : NaN;
      const { sgFilter, isOutlier } = s;
      let sg = 0;
      for (let k = 0; k < window; k++) {
        const back = Math.abs(k - halfWindow);
        sg += nz(closeAt(i - back)) * weights[k];
      }
      sgFilter[i] = neq(sumWeights, 0) ? sg / sumWeights : close;
      const win = [];
      for (let k = 0; k < window; k++)
        win.push(nz(closeAt(i - k), close));
      const med = median(win);
      let mad = median(win.map((v) => Math.abs(v - med)));
      mad = eq(mad, 0) ? 1e-3 : mad;
      isOutlier[i] = gt(Math.abs(close - med), cfg.hampelThreshold * 1.4826 * mad);
      const cleanedPrice = isOutlier[i] ? sgFilter[i] : close;
      let fin = 0;
      for (let k = 0; k < window; k++) {
        const back = Math.abs(k - halfWindow);
        const j = i - back;
        const price = j >= 0 && isOutlier[j] ? sgFilter[j] : nz(closeAt(j), close);
        fin += price * weights[k];
      }
      const sgFinal = neq(sumWeights, 0) ? fin / sumWeights : cleanedPrice;
      const f0 = s.wma.step(sgFinal, cfg.smoothingFactor) ?? NaN;
      s.finalFilter[i] = f0;
      const atr = s.atr.step(b.high, b.low, close) ?? NaN;
      const ff = (j) => j >= 0 ? s.finalFilter[j] : NaN;
      const f1 = ff(i - 1);
      const firstDerivative = f0 - f1;
      const trendStrength = Math.abs(firstDerivative) / atr * 100;
      const strongTrend = gt(trendStrength, 1);
      const pc = i > 0 ? bars[i - 1].close : NaN;
      const crossUp = close > f0 && pc <= f1;
      const crossDown = close < f0 && pc >= f1;
      const flags = [crossUp && strongTrend, crossDown && strongTrend];
      for (let k = 0; k < 2; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(b.time);
      }
      const priceAbove = gt(close, f0);
      const rising = gt(f0, f1) && gt(f1, ff(i - 2));
      const bullish = rising && priceAbove || rising && strongTrend;
      s.plot0[i] = { time: b.time, value: f0, color: bullish ? BULL : BEAR };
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
  { id: "alert0", title: "SG-Hampel Bull Cross", message: "Price crossed above filter with strong trend" },
  { id: "alert1", title: "SG-Hampel Bear Cross", message: "Price crossed below filter with strong trend" }
];
var SavitzkyGolayHampelFilterAlphanatt = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SavitzkyGolayHampelFilterAlphanatt,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
