import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/multi-oscillator-adaptive-kernel-alphaalgos.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  useRsi: true,
  useStoch: true,
  useMfi: true,
  useCci: false,
  lenRsi: 14,
  lenStoch: 14,
  lenMfi: 14,
  lenCci: 20,
  kernelType: "Exponential",
  kernelLen: 25,
  sensitivity: 1.5,
  barColoring: true
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "useRsi", type: "bool", title: "RSI", defval: true },
  { id: "useStoch", type: "bool", title: "Stochastic", defval: true },
  { id: "useMfi", type: "bool", title: "MFI", defval: true },
  { id: "useCci", type: "bool", title: "CCI", defval: false },
  { id: "lenRsi", type: "int", title: "RSI Length", defval: 14 },
  { id: "lenStoch", type: "int", title: "Stochastic Length", defval: 14 },
  { id: "lenMfi", type: "int", title: "MFI Length", defval: 14 },
  { id: "lenCci", type: "int", title: "CCI Length", defval: 20 },
  { id: "kernelType", type: "string", title: "Kernel Type", defval: "Exponential", options: ["Exponential", "Linear", "Gaussian"] },
  { id: "kernelLen", type: "int", title: "Kernel Length", defval: 25 },
  { id: "sensitivity", type: "float", title: "Sensitivity", defval: 1.5, min: 0.1, max: 5, step: 0.1 },
  { id: "barColoring", type: "bool", title: "Color Bars", defval: true }
];
var BULL = "#00F1FF";
var BEAR = "#FF019A";
var layerColor = (base, k) => k === 1 ? base : String(color.new(base, (k - 1) * 10));
var plotConfig = [
  { id: "plot0", title: "Zero Line", color: String(color.new(color.gray, 50)), lineWidth: 1 },
  { id: "plot1", title: "Signal Line", color: String(color.new(BULL, 70)), lineWidth: 1 },
  ...Array.from({ length: 10 }, (_v, j) => ({
    id: `plot${2 + j}`,
    title: `P${j + 1}`,
    color: layerColor(BULL, j + 1),
    lineWidth: j === 0 ? 2 : 1
  })),
  ...Array.from({ length: 10 }, (_v, j) => ({
    id: `plot${12 + j}`,
    title: `N${j + 1}`,
    color: layerColor(BEAR, j + 1),
    lineWidth: j === 0 ? 2 : 1
  }))
];
var metadata = {
  title: "Multi-Oscillator Adaptive Kernel | Opus",
  shortTitle: "Multi-Oscillator Adaptive Kernel | Opus",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function kernelWeight(i, len, type) {
  if (type === "Exponential")
    return Math.exp(-5 * i / len);
  if (type === "Linear")
    return 1 - i / len;
  if (type === "Gaussian")
    return Math.exp(-0.5 * Math.pow(3 * i / len, 2));
  return 0;
}
function kernel(len, type) {
  const w = [];
  const sums = [];
  let weightSum = 0;
  for (let i = 0; i <= len - 1; i++) {
    w.push(kernelWeight(i, len, type));
    weightSum += w[i];
    sums.push(weightSum);
  }
  return { w, sums };
}
function smoothAt(src, b, k) {
  const last = Math.min(k.w.length - 1, b);
  let sum = 0;
  for (let i = 0; i <= last; i++)
    sum += src[b - i] * k.w[i];
  const weightSum = last >= 0 ? k.sums[last] : 0;
  return weightSum === 0 ? NaN : sum / weightSum;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const activeCount = [cfg.useRsi, cfg.useStoch, cfg.useMfi, cfg.useCci].filter(Boolean).length;
  const k1 = kernel(cfg.kernelLen, cfg.kernelType);
  const k2 = kernel(cfg.kernelLen * 2, cfg.kernelType);
  const zeroCol = String(color.new(color.gray, 50));
  const sigUp = String(color.new(BULL, 70));
  const sigDown = String(color.new(BEAR, 70));
  const pcs = Array.from({ length: 10 }, (_, j) => layerColor(BULL, j + 1));
  const ncs = Array.from({ length: 10 }, (_, j) => layerColor(BEAR, j + 1));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        rsi: cfg.useRsi ? taStep.rsi(cfg.lenRsi) : null,
        stoch: cfg.useStoch ? taStep.stoch(cfg.lenStoch) : null,
        stochSma: cfg.useStoch ? taStep.sma() : null,
        mfi: cfg.useMfi ? taStep.mfi(cfg.lenMfi) : null,
        cci: cfg.useCci ? taStep.cci(cfg.lenCci) : null,
        rawValue: [],
        signal: [],
        signal2: [],
        plots: Array.from({ length: 22 }, () => []),
        barColors: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.rsi, s.stoch, s.stochSma, s.mfi, s.cci].filter((m) => m !== null);
      s.series = [s.rawValue, s.signal, s.signal2, ...s.plots, s.barColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const src = value(b);
      const rsiVal = s.rsi ? (s.rsi.step(src) - 50) * 2 : 0;
      const stochVal = s.stoch ? (s.stochSma.step(s.stoch.step(src, b.high, b.low), 3) - 50) * 2 : 0;
      const mfiVal = s.mfi ? (s.mfi.step((b.high + b.low + b.close) / 3, b.volume ?? NaN) - 50) * 2 : 0;
      const cciVal = s.cci ? s.cci.step(src) / 4 : 0;
      s.rawValue[i] = (rsiVal + stochVal + mfiVal + cciVal) / Math.max(activeCount, 1);
      const signal = smoothAt(s.rawValue, i, k1);
      s.signal[i] = signal;
      const signal2 = smoothAt(s.signal, i, k2);
      s.signal2[i] = signal2;
      const p = s.plots;
      p[0][i] = { time: t, value: 0, color: zeroCol };
      p[1][i] = { time: t, value: signal, color: gt(signal, 0) ? sigUp : sigDown };
      const pos = gt(signal2, 0);
      const neg = lt(signal2, 0);
      for (let j = 0; j < 10; j++) {
        const k = (10 - j) / 10;
        p[2 + j][i] = { time: t, value: pos ? j === 0 ? signal2 : signal2 * k : 0, color: pcs[j] };
        p[12 + j][i] = { time: t, value: neg ? j === 0 ? signal2 : signal2 * k : 0, color: ncs[j] };
      }
      if (cfg.barColoring)
        s.barColors[i] = { time: t, color: pos ? BULL : BEAR };
    },
    result(s) {
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      const fills = [];
      for (const [first, base, on] of [[2, BULL, gt], [12, BEAR, lt]]) {
        for (let j = 0; j < 10; j++) {
          const c = String(color.new(base, 5 + 10 * j));
          fills.push({
            plot1: `plot${first + j}`,
            plot2: j === 9 ? "plot0" : `plot${first + j + 1}`,
            colors: s.signal2.map((v) => on(v, 0) ? c : "transparent")
          });
        }
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills,
        barColors: cfg.barColoring ? s.barColors.slice() : []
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
var MultiOscillatorAdaptiveKernel = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MultiOscillatorAdaptiveKernel,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
