import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/wavelet-filter-with-adaptive-upsampling.ts
import { array } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  freq: 1,
  phase: 0,
  npast: 2,
  upp: 2,
  upsampleType: "Sinusoidal Upsample",
  showeq: true,
  showlr: false
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close", group: "High and Low Pass Filters" },
  { id: "freq", type: "float", title: "Frequency", defval: 1, group: "Interpolation" },
  { id: "phase", type: "int", title: "Phase Shift", defval: 0, group: "Interpolation" },
  { id: "npast", type: "int", title: "Consideration Length for Frequency estimation and Least Squares Fitting Calculation", defval: 2 },
  { id: "upp", type: "int", title: "Upsample Factor", defval: 2 },
  {
    id: "upsampleType",
    type: "string",
    title: "Type of Upsampling Process/Function to use",
    defval: "Sinusoidal Upsample",
    options: ["Sinusoidal Upsample", "Advanced Upsample", "Simple Upsample"]
  },
  { id: "showeq", type: "bool", title: "Show Reconstructed Series", defval: true, group: "Plotting" },
  { id: "showlr", type: "bool", title: "Show Reconstructed Log Returns", defval: false, group: "Plotting" }
];
var WHITE = "#FFFFFF";
var UP = "#00FF00";
var DOWN = "#FF0000";
var plotConfig = [
  { id: "plot0", title: "Cumulative Series", color: WHITE, lineWidth: 1 },
  { id: "plot1", title: "Reconstructed Log Return Histogram", color: UP, lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "Wavelet Filter with Adaptive Upsampling [BackQuant]",
  shortTitle: "Wavelet Filter [BackQuant]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ne = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) > EPS;
var isNa = (x) => !Number.isFinite(x);
function aget(arr, index) {
  const k = index < 0 ? arr.length + index : index;
  if (k < 0 || k >= arr.length) {
    throw new Error(`In 'array.get()' function. Index ${index} is out of bounds, array size is ${arr.length}.`);
  }
  return arr[k];
}
function aset(arr, index, value) {
  const k = index < 0 ? arr.length + index : index;
  if (k < 0 || k >= arr.length) {
    throw new Error(`In 'array.set()' function. Index ${index} is out of bounds, array size is ${arr.length}.`);
  }
  arr[k] = value;
}
function pineFor(from, to, step, body) {
  const s = Math.abs(step);
  if (from <= to)
    for (let i = from; i <= to; i += s)
      body(i);
  else
    for (let i = from; i >= to; i -= s)
      body(i);
}
var C = 1 / Math.sqrt(2);
var highPass = (a, b) => (a - b) * C;
var lowPass = (a, b) => (a + b) * C;
var softThreshold = (coeff, threshold) => gt(coeff, threshold) ? coeff - threshold : lt(coeff, -threshold) ? coeff + threshold : 0;
var upsampledSize = (size) => size <= 1 ? size : size * 2 - 1;
function upsampleAt(arr, k) {
  if (arr.length <= 1)
    return aget(arr, k);
  if (k % 2 === 0)
    return aget(arr, k / 2);
  const a = aget(arr, (k - 1) / 2);
  const b = aget(arr, (k + 1) / 2);
  return (a + b) / 2;
}
function sinusoidalUpsampleAt(arr, k, freq, phase) {
  if (arr.length <= 1)
    return aget(arr, k);
  if (k % 2 === 0)
    return aget(arr, k / 2);
  const a = aget(arr, (k - 1) / 2);
  const b = aget(arr, (k + 1) / 2);
  const amplitude = (b - a) / 2;
  const midPoint = (a + b) / 2;
  return amplitude * Math.sin(Math.PI * freq + phase) + midPoint;
}
var MAX_WHILE = 1e6;
function advancedUpsample(srcarr, npast, frqtol, upsampleFactor, barIndex) {
  if (!(srcarr.length > 1 && barIndex > npast))
    return [];
  let alpha = 0;
  let beta = 2;
  const srcsample = array.new_float(srcarr.length, NaN);
  aset(srcsample, 0, aget(srcarr, 0));
  let iterations = 0;
  while (gt(Math.abs(alpha - beta), frqtol)) {
    if (++iterations > MAX_WHILE)
      throw new Error("Loop takes too long to execute (> 500 ms)");
    alpha = beta;
    const last = Math.min(npast - 1, srcarr.length - 1);
    pineFor(1, last, 1, (i) => {
      const dxPrev = i > 1 ? aget(srcsample, i - 1) - aget(srcsample, i - 2) : 0;
      if (i < srcarr.length)
        aset(srcsample, i, aget(srcarr, i) + alpha * dxPrev);
    });
    let num = 0;
    let den2 = 0;
    pineFor(1, last, 1, (i) => {
      num += aget(srcsample, i - 1) * (aget(srcsample, i) + (i > 1 ? aget(srcsample, i - 2) : 0));
      den2 += aget(srcsample, i - 1) * aget(srcsample, i - 1);
    });
    beta = num / den2;
  }
  const w = Math.acos(Math.min(Math.max(beta / 2, -1), 1));
  let Sc = 0;
  let Ss = 0;
  let Scc = 0;
  let Sss = 0;
  let Scs = 0;
  let Sx = 0;
  let Sxc = 0;
  let Sxs = 0;
  const n = npast;
  pineFor(0, Math.min(npast - 1, srcarr.length - 1), 1, (i) => {
    const c = Math.cos(w * i);
    const s = Math.sin(w * i);
    const dx = aget(srcarr, i);
    Sc += c;
    Ss += s;
    Scc += c * c;
    Sss += s * s;
    Scs += c * s;
    Sx += dx;
    Sxc += dx * c;
    Sxs += dx * s;
  });
  Sc /= n;
  Ss /= n;
  Scc /= n;
  Sss /= n;
  Scs /= n;
  Sx /= n;
  Sxc /= n;
  Sxs /= n;
  const den = Math.pow(Scs - Sc * Ss, 2) - (Scc - Sc * Sc) * (Sss - Ss * Ss);
  let a = 0;
  let b = 0;
  const m = Sx;
  if (ne(den, 0)) {
    a = ((Sxs - Sx * Ss) * (Scs - Sc * Ss) - (Sxc - Sx * Sc) * (Sss - Ss * Ss)) / den;
    b = ((Sxc - Sx * Sc) * (Scs - Sc * Ss) - (Sxs - Sx * Ss) * (Scc - Sc * Sc)) / den;
  }
  const out = [];
  pineFor(0, npast * upsampleFactor - 1, 1, (i) => {
    const t = i / upsampleFactor;
    out.push(m + a * Math.cos(w * t) + b * Math.sin(w * t));
  });
  return out;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const npast = cfg.npast;
  const source = barSource(cfg.src);
  const value = (x) => Number.isFinite(x) ? x : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        src: [],
        logRoc: [],
        high1: [],
        low1: [],
        high2: [],
        low2: [],
        plot0: [],
        plot1: [],
        steps: [],
        vars: { reconstructed: NaN, series: 1 },
        lists: [],
        series: []
      };
      s.series = [s.src, s.logRoc, s.high1, s.low1, s.high2, s.low2, s.plot0, s.plot1];
      return s;
    },
    bar(s, bi, bars) {
      const v = s.vars;
      const { src, logRoc, high1, low1, high2, low2 } = s;
      src[bi] = source(bars[bi]);
      logRoc[bi] = bi > 0 ? Math.log(src[bi] / src[bi - 1]) : NaN;
      high1[bi] = highPass(logRoc[bi], bi > 0 ? logRoc[bi - 1] : NaN);
      low1[bi] = lowPass(logRoc[bi], bi > 0 ? logRoc[bi - 1] : NaN);
      high2[bi] = highPass(low1[bi], bi > 1 ? low1[bi - 2] : NaN);
      low2[bi] = lowPass(low1[bi], bi > 1 ? low1[bi - 2] : NaN);
      if (bi > 0 && bi > npast) {
        const size = Math.min(bi, 5e3);
        const downsampledHigh = [];
        for (let i = 0; i < size; i += 2)
          downsampledHigh.push(high1[bi - i]);
        const downsampledLowSize = downsampledHigh.length;
        const noiseEstimate = array.stdev(downsampledHigh);
        const n = downsampledHigh.length;
        const adaptiveThreshold = noiseEstimate * Math.sqrt(2 * Math.log(n));
        if (downsampledLowSize < 2) {
          throw new Error(`In 'array.get()' function. Index 1 is out of bounds, array size is ${downsampledLowSize}.`);
        }
        const secondDownsampledHigh = [];
        const secondDownsampledLow = [];
        for (let i = 0; i < downsampledLowSize - 1; i += 2) {
          secondDownsampledHigh.push(high2[bi - 2 * i]);
          secondDownsampledLow.push(low2[bi - 2 * i]);
        }
        const secondNoiseEstimate = array.stdev(secondDownsampledHigh);
        const secondN = secondDownsampledHigh.length;
        const secondAdaptiveThreshold = secondNoiseEstimate * Math.sqrt(2 * Math.log(secondN));
        const firstReconSize = Math.min(secondDownsampledHigh.length, secondDownsampledLow.length);
        const firstReconstruct = array.new_float(firstReconSize, NaN);
        for (let j = 0; j < firstReconSize; j++) {
          const hiVal = softThreshold(secondDownsampledHigh[j], secondAdaptiveThreshold);
          const loVal = secondDownsampledLow[j];
          if (!isNa(hiVal) && !isNa(loVal))
            firstReconstruct[j] = hiVal + loVal;
        }
        const advanced = cfg.upsampleType === "Advanced Upsample" ? advancedUpsample(firstReconstruct, npast, cfg.freq, cfg.upp, bi) : null;
        const upSampledSize = advanced ? advanced.length : upsampledSize(firstReconSize);
        if (upSampledSize > 0) {
          const finalReconSize = Math.min(upSampledSize, n);
          const k = bi % finalReconSize;
          const approxVal = advanced ? aget(advanced, k) : cfg.upsampleType === "Sinusoidal Upsample" ? sinusoidalUpsampleAt(firstReconstruct, k, cfg.freq, cfg.phase) : upsampleAt(firstReconstruct, k);
          const detailVal = softThreshold(downsampledHigh[k], adaptiveThreshold);
          v.reconstructed = !isNa(approxVal) && !isNa(detailVal) ? approxVal + detailVal : NaN;
        }
      }
      if (bi > npast && !isNa(v.reconstructed))
        v.series = v.series * (1 + v.reconstructed);
      const time = bars[bi].time;
      s.plot0[bi] = { time, value: cfg.showeq ? value(v.series) : NaN, color: WHITE };
      s.plot1[bi] = { time, value: cfg.showlr ? value(v.reconstructed) : NaN, color: gt(v.reconstructed, 0) ? UP : DOWN };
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
var WaveletFilterWithAdaptiveUpsampling = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  WaveletFilterWithAdaptiveUpsampling,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
