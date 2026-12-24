import {
  AlmaStep,
  WindowSma,
  WindowVwma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fractal-strength-oscillator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  length: 20,
  fdiThreshold: 1.45,
  rsiLength: 14,
  useSmoothing: false,
  maType: "EMA",
  maLength: 14,
  sigma: 5,
  bullColor: "#00ffee",
  bearColor: "#ff0055"
};
var GROUP_FDI = "FDI Parameters \u{1F4CA} ";
var GROUP_RSI = "RSI Parameters \u{1F4CF}";
var GROUP_COLOR = "Visual Parameters \u{1F3A8}";
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "length", type: "int", title: "Length", defval: 20, group: GROUP_FDI },
  { id: "fdiThreshold", type: "float", title: "Trend Threshold", defval: 1.45, group: GROUP_FDI },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14, group: GROUP_RSI },
  { id: "useSmoothing", type: "bool", title: "Use Smoothing", defval: false, group: GROUP_RSI },
  {
    id: "maType",
    type: "string",
    title: "MA Type",
    defval: "EMA",
    group: GROUP_RSI,
    options: ["SMA", "EMA", "DEMA", "TEMA", "WMA", "VWMA", "SMMA", "HMA", "LSMA", "ALMA"]
  },
  { id: "maLength", type: "int", title: "MA Length", defval: 14, group: GROUP_RSI },
  { id: "sigma", type: "int", title: "Sigma", defval: 5, group: GROUP_RSI, tooltip: "Sigma Period for ALMA" },
  { id: "bullColor", type: "color", title: "Bull Color", defval: "#00ffee", group: GROUP_COLOR },
  { id: "bearColor", type: "color", title: "Bear Color", defval: "#ff0055", group: GROUP_COLOR }
];
var plotConfig = [
  { id: "plot0", title: "FDI", color: color.gray, lineWidth: 1 },
  { id: "plot1", title: "RSI", color: "#ff0055", lineWidth: 1 }
];
var metadata = {
  title: "Fractal Strength Oscillator",
  shortTitle: "Fractal Strength Oscillator",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var NO_COMMIT = () => {
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const N = cfg.length;
  const length = cfg.maLength;
  const value = barSource(cfg.src);
  const FDI = 1 + (Math.log(length) + Math.log(2)) / Math.log(2 * N);
  const maStep = (baseRsi) => {
    switch (cfg.maType) {
      case "SMA": {
        const m = new WindowSma(length);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "EMA": {
        const m = taStep.ema(length);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "DEMA": {
        const m1 = taStep.ema(length);
        const m2 = taStep.ema(length);
        return {
          step: (v) => {
            const e1 = m1.step(v);
            const e2 = m2.step(e1);
            return 2 * e1 - e2;
          },
          commit: () => {
            m1.commit();
            m2.commit();
          }
        };
      }
      case "TEMA": {
        const m1 = taStep.ema(length);
        const m2 = taStep.ema(length);
        const m3 = taStep.ema(length);
        return {
          step: (v) => {
            const e1 = m1.step(v);
            const e2 = m2.step(e1);
            const e3 = m3.step(e2);
            return 3 * (e1 - e2) + e3;
          },
          commit: () => {
            m1.commit();
            m2.commit();
            m3.commit();
          }
        };
      }
      case "WMA":
        return {
          step: (_v, _vol, bi) => {
            let norm = 0;
            let sum = 0;
            for (let i = 0; i <= length - 1; i++) {
              const weight = length - i;
              norm = norm + weight;
              sum = sum + (bi - i >= 0 ? baseRsi[bi - i] : NaN) * weight;
            }
            return sum / norm;
          },
          commit: NO_COMMIT
        };
      case "VWMA": {
        const m = new WindowVwma(length);
        return { step: (v, vol) => m.step(v, vol), commit: () => m.commit() };
      }
      case "SMMA": {
        const m = taStep.rma(length);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "HMA": {
        const m = taStep.hma(length);
        return {
          step: (v) => {
            if (length === 1)
              throw new Error("Invalid value of the 'length' argument (0.0) in the 'wma' function. It must be > 0.");
            return m.step(v);
          },
          commit: () => m.commit()
        };
      }
      case "LSMA": {
        const m = taStep.linreg(length, 0);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "ALMA": {
        const m = new AlmaStep(length, 0.85, cfg.sigma);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      default:
        return { step: () => NaN, commit: NO_COMMIT };
    }
  };
  const gray = color.gray;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const rsi = taStep.rsi(cfg.rsiLength);
      const baseRsi = [];
      const ma = maStep(baseRsi);
      const s = {
        rsi,
        ma,
        baseRsi,
        fdiPlot: [],
        rsiPlot: [],
        barColors: [],
        steps: [rsi, ma],
        vars: { rsiTrend: 0, fdiTrend: 0, trend: 0, col: gray },
        lists: [],
        series: []
      };
      s.series = [s.baseRsi, s.fdiPlot, s.rsiPlot, s.barColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const base = s.rsi.step(value(b));
      s.baseRsi[i] = base;
      const smoothed = s.ma.step(base, b.volume ?? NaN, i);
      const r = cfg.useSmoothing ? smoothed : base;
      if (lt(r, 45))
        v.rsiTrend = -1;
      if (gt(r, 55))
        v.rsiTrend = 1;
      if (gt(FDI, cfg.fdiThreshold))
        v.fdiTrend = -1;
      if (lt(FDI, cfg.fdiThreshold))
        v.fdiTrend = 1;
      const rsiTrend = v.rsiTrend;
      const fdiTrend = v.fdiTrend;
      if (rsiTrend === 1 && fdiTrend === 1)
        v.trend = 1;
      if (rsiTrend === 1 && fdiTrend === -1)
        v.trend = 1;
      if (rsiTrend === -1 && fdiTrend === -1)
        v.trend = -1;
      if (rsiTrend === -1 && fdiTrend === 1)
        v.trend = -1;
      const trend = v.trend;
      if (trend === 1)
        v.col = cfg.bullColor;
      if (trend === -1)
        v.col = cfg.bearColor;
      if (trend === 0)
        v.col = gray;
      const col = v.col;
      const t = b.time;
      s.fdiPlot[i] = { time: t, value: Number.isFinite(FDI) ? FDI : NaN, color: col };
      s.rsiPlot[i] = { time: t, value: r, color: rsiTrend === 1 ? cfg.bullColor : cfg.bearColor };
      s.barColors[i] = { time: t, color: col };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.fdiPlot.slice(), plot1: s.rsiPlot.slice() },
        // hline(50, color = color.gray): default dashed, width 1
        hlines: [{ value: 50, options: { title: "Level", color: gray, linestyle: "dashed", linewidth: 1 } }],
        barColors: s.barColors.slice()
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
var FractalStrengthOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  FractalStrengthOscillator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
