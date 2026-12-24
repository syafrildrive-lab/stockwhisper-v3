import {
  WindowSma,
  WindowSum,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/range-channel-by-atilla-yurtseven.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  lookBack: 200,
  maType: "Linear MA (Linear Regression)"
};
var MA_TYPES = [
  "SMA (Simple MA)",
  "EMA (Exponential MA)",
  "WMA (Weighted MA)",
  "Linear MA (Linear Regression)",
  "SMMA (Smoothed MA)",
  "VWMA (Volume Weighted MA)",
  "HWMA (Hull WMA)",
  "RMA (Running MA)",
  "ALMA (Arnaud Legoux MA)",
  "DEMA (Double EMA)",
  "TEMA (Triple EMA)"
];
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "lookBack", type: "int", title: "Lookback", defval: 200, min: 1 },
  { id: "maType", type: "string", title: "Moving Average Type", defval: "Linear MA (Linear Regression)", options: MA_TYPES }
];
var plotConfig = [
  { id: "plot0", title: "Moving Average", color: "#2962FF", lineWidth: 1, forceOverlay: true },
  { id: "plot1", title: "Upper Edge", color: color.gray, lineWidth: 1, style: "circles", forceOverlay: true },
  { id: "plot2", title: "Lower Edge", color: color.gray, lineWidth: 1, style: "circles", forceOverlay: true },
  { id: "plot3", title: "Untrended", color: color.green, lineWidth: 1, style: "histogram" },
  { id: "plot4", title: "Positive Mean", color: color.gray, lineWidth: 1, style: "circles" },
  { id: "plot5", title: "Negative Mean", color: color.gray, lineWidth: 1, style: "circles" }
];
var metadata = {
  title: "Range Channel by Atilla Yurtseven",
  shortTitle: "Range Channel",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function movingAverage(maType, len) {
  const L = Math.floor(len);
  switch (maType) {
    case "EMA (Exponential MA)":
      return taStep.ema(len);
    case "WMA (Weighted MA)": {
      const m = taStep.wma();
      return { step: (v) => m.step(v, len), commit: () => m.commit() };
    }
    case "Linear MA (Linear Regression)":
      return {
        step: (_v, _vol, i, src) => {
          if (i < L - 1)
            return NaN;
          for (let j = 0; j < L; j++)
            if (isNaN(src[i - j]))
              return NaN;
          let sumX = 0;
          let sumY = 0;
          let sumXY = 0;
          let sumX2 = 0;
          for (let j = 0; j < L; j++) {
            const x = j + 1;
            const y = src[i - (L - 1 - j)];
            sumX += x;
            sumY += y;
            sumXY += x * y;
            sumX2 += x * x;
          }
          const slope = (L * sumXY - sumX * sumY) / (L * sumX2 - sumX * sumX);
          const intercept = sumY / L - slope * sumX / L + slope;
          return intercept + slope * (L - 1 - 0);
        },
        commit: () => {
        }
      };
    case "VWMA (Volume Weighted MA)": {
      const num = new WindowSum(len);
      const den = new WindowSum(len);
      return {
        step: (v, volume) => {
          const nu = num.step(v * volume) / L;
          const d = den.step(volume) / L;
          return d === 0 || isNaN(d) ? NaN : nu / d;
        },
        commit: () => {
          num.commit();
          den.commit();
        }
      };
    }
    case "HWMA (Hull WMA)": {
      const half = taStep.wma();
      const full = taStep.wma();
      const outer = taStep.wma();
      const outerLen = Math.round(Math.sqrt(len));
      return {
        step: (v) => outer.step(half.step(v, len / 2) * 2 - full.step(v, len), outerLen),
        commit: () => {
          half.commit();
          full.commit();
          outer.commit();
        }
      };
    }
    case "RMA (Running MA)":
      return taStep.rma(len);
    case "ALMA (Arnaud Legoux MA)": {
      const m = 0.85 * (len - 1);
      const sd = len / 6;
      const weights = [];
      let weightSum = 0;
      for (let i = 0; i < len; i++) {
        const weight = Math.exp(-1 * Math.pow(i - m, 2) / (2 * Math.pow(sd, 2)));
        weights.push(weight);
        weightSum += weight;
      }
      for (let i = 0; i < len; i++)
        weights[i] /= weightSum;
      return {
        step: (_v, _vol, i, src) => {
          if (i < len - 1)
            return NaN;
          let almaValue = 0;
          for (let j = 0; j < len; j++)
            almaValue += src[i - len + 1 + j] * weights[j];
          return almaValue;
        },
        commit: () => {
        }
      };
    }
    case "TEMA (Triple EMA)": {
      const ema1 = taStep.ema(len);
      const ema2 = taStep.ema(len);
      const ema3 = taStep.ema(len);
      return {
        step: (v) => {
          const e1 = ema1.step(v);
          const e2 = ema2.step(e1);
          const e3 = ema3.step(e2);
          return e1 * 3 - e2 * 3 + e3;
        },
        commit: () => {
          ema1.commit();
          ema2.commit();
          ema3.commit();
        }
      };
    }
    case "DEMA (Double EMA)": {
      const ema1 = taStep.ema(len);
      const ema2 = taStep.ema(len);
      return {
        step: (v) => {
          const e1 = ema1.step(v);
          return e1 * 2 - ema2.step(e1);
        },
        commit: () => {
          ema1.commit();
          ema2.commit();
        }
      };
    }
    default: {
      const sma = new WindowSma(len);
      return { step: (v) => sma.step(v), commit: () => sma.commit() };
    }
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const fin = (x) => Number.isFinite(x) ? x : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        ma: movingAverage(cfg.maType, cfg.lookBack),
        src: [],
        plots: Array.from({ length: 6 }, () => []),
        steps: [],
        vars: { posSum: 0, posCount: 0, negSum: 0, negCount: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.ma];
      s.series = [s.src, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time;
      const src = value(b);
      s.src[i] = src;
      const ma = s.ma.step(src, b.volume ?? NaN, i, s.src);
      const diff = (src / ma - 1) * 100;
      const d = diff / 100;
      if (gt(d, 0)) {
        v.posSum += d;
        v.posCount += 1;
      } else if (lt(d, 0)) {
        v.negSum += d;
        v.negCount += 1;
      }
      const positiveDiff = v.posCount > 0 ? v.posSum / v.posCount : 0;
      const negativeDiff = v.negCount > 0 ? v.negSum / v.negCount : 0;
      const p = s.plots;
      p[0][i] = { time: t, value: fin(ma) };
      p[1][i] = { time: t, value: fin(ma * (1 + positiveDiff)), color: color.gray };
      p[2][i] = { time: t, value: fin(ma * (1 + negativeDiff)), color: color.gray };
      p[3][i] = { time: t, value: fin(diff), color: gt(diff, 0) ? color.green : color.red };
      p[4][i] = { time: t, value: fin(positiveDiff * 100), color: color.gray };
      p[5][i] = { time: t, value: fin(negativeDiff * 100), color: color.gray };
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice(),
          plot5: p[5].slice()
        },
        // hline(0): Pine defaults (colour #787B86, dashed)
        hlines: [{ value: 0, options: { title: "Zero Line", color: "#787B86", linestyle: "dashed" } }]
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
var RangeChannelByAtillaYurtseven = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RangeChannelByAtillaYurtseven,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
