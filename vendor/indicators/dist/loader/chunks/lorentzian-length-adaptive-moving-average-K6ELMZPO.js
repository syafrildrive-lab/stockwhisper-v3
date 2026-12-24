// src/community/lorentzian-length-adaptive-moving-average.ts
import { ta, Series, math, color, callsite } from "oakscriptjs";
var defaultInputs = {
  llamaMinLen: 9,
  llamaMaxLen: 600,
  showLong: true,
  showShort: true,
  useFeatureADX: true,
  useFeatureKernel: true,
  useFeatureVolume: true,
  useKernelSmoothing: true
};
var GROUP = "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501 \uFF2C\uFF2C\uFF21\uFF2D\uFF21 \u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501";
var inputConfig = [
  { id: "llamaMinLen", type: "int", title: "Min Length", defval: 9, min: 2, max: 1e3, step: 1, group: GROUP, tooltip: "2 - 1000" },
  { id: "llamaMaxLen", type: "int", title: "Max Length", defval: 600, min: 2, max: 1e3, step: 1, group: GROUP, tooltip: "2 - 1000" },
  { id: "showLong", type: "bool", title: "Show Long Line ?", defval: true, group: GROUP },
  { id: "showShort", type: "bool", title: "Show Short Line ?", defval: true, group: GROUP },
  { id: "useFeatureADX", type: "bool", title: "Use Feature ADX ? ", defval: true, group: GROUP },
  { id: "useFeatureKernel", type: "bool", title: "Use Feature Kernel ? ", defval: true, group: GROUP },
  { id: "useFeatureVolume", type: "bool", title: "Use Feature Volume ? ", defval: true, group: GROUP },
  { id: "useKernelSmoothing", type: "bool", title: "Use Kernel Smoothing ? ", defval: true, group: GROUP }
];
var plotConfig = [
  { id: "plot0", title: "Long Adaptive Average", color: "#7FA532", lineWidth: 2 },
  { id: "plot1", title: "Short Adaptive Average", color: "#C98504", lineWidth: 2 }
];
var metadata = {
  title: "Lorentzian Length Adaptive Moving Average[LLAMA]",
  shortTitle: "LLAMA",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nz = (x) => Number.isFinite(x) ? x : 0;
function rationalQuadratic(src, lookback, relativeWeight, startAtBar) {
  const last = 1 + startAtBar;
  const weights = [];
  for (let i = 0; i <= last; i++) {
    weights.push(math.pow(1 + math.pow(i, 2) / (math.pow(lookback, 2) * 2 * relativeWeight), -relativeWeight));
  }
  return src.map((_v, b) => {
    let currentWeight = 0;
    let cumulativeWeight = 0;
    for (let i = 0; i <= last; i++) {
      const y = b - i >= 0 ? src[b - i] : NaN;
      currentWeight += y * weights[i];
      cumulativeWeight += weights[i];
    }
    return currentWeight / cumulativeWeight;
  });
}
var rescale = (src, oldMin, oldMax, newMin, newMax) => newMin + (newMax - newMin) * (src - oldMin) / Math.max(oldMax - oldMin, 1e-9);
function dynamicMA() {
  let ma = NaN;
  return (src, len) => {
    const alpha = 2 / (len + 1);
    ma = isNaN(ma) ? src : ma + alpha * (src - ma);
    return ma;
  };
}
function guardian(isLong) {
  const low1 = callsite.lowestByBar();
  const high = callsite.highestByBar();
  const low2 = callsite.lowestByBar();
  return (bar, ma, src, isGreen, isRed, nl, len) => {
    const away = isLong ? gt(ma, src) : lt(ma, src);
    const cond1 = away && isGreen;
    const cond3 = away && isRed;
    if (isLong ? lt(ma, src) : gt(ma, src))
      return low1(bar, nl, len);
    return cond1 || cond3 ? high(bar, nl, len) : low2(bar, nl, len);
  };
}
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const close = bars.map((b) => b.close);
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const volume = bars.map((b) => b.volume ?? NaN);
  const volSma = A(ta.sma(S(volume), 20));
  const featureVolume = volume.map((v, i) => rescale(v / volSma[i], 0, 5, 0, 1));
  const adxLen = 18;
  const dx = new Array(n);
  let trSmooth = 0;
  let smoothPlus = 0;
  let smoothMinus = 0;
  for (let i = 0; i < n; i++) {
    const pc = i > 0 ? nz(close[i - 1]) : 0;
    const ph = i > 0 ? nz(high[i - 1]) : 0;
    const pl = i > 0 ? nz(low[i - 1]) : 0;
    const tr = Math.max(Math.max(high[i] - low[i], Math.abs(high[i] - pc)), Math.abs(low[i] - pc));
    const plus = gt(high[i] - ph, pl - low[i]) ? Math.max(high[i] - ph, 0) : 0;
    const minus = gt(pl - low[i], high[i] - ph) ? Math.max(pl - low[i], 0) : 0;
    trSmooth = nz(trSmooth) - nz(trSmooth) / adxLen + tr;
    smoothPlus = nz(smoothPlus) - nz(smoothPlus) / adxLen + plus;
    smoothMinus = nz(smoothMinus) - nz(smoothMinus) / adxLen + minus;
    const diPositive = smoothPlus / trSmooth * 100;
    const diNegative = smoothMinus / trSmooth * 100;
    dx[i] = Math.abs(diPositive - diNegative) / (diPositive + diNegative) * 100;
  }
  const featureADX = A(ta.rma(S(dx), adxLen)).map((x) => rescale(x, 0, 100, 0, 1));
  const fast = rationalQuadratic(close, 11, 4, 19);
  const slow = rationalQuadratic(close, 26, 4, 19);
  const cd = fast.map((f, i) => f - slow[i]);
  const signal = A(ta.ema(S(cd), 9));
  const atr = A(ta.atr(bars, 14));
  const featureKernel = cd.map((c, i) => {
    const kcd = nz((c - signal[i]) / atr[i]);
    return math.round(kcd / 0.25) * 0.25;
  });
  const enabledCount = (cfg.useFeatureADX ? 1 : 0) + (cfg.useFeatureKernel ? 1 : 0) + (cfg.useFeatureVolume ? 1 : 0);
  const feature = bars.map((_b, i) => {
    const featureSum = (cfg.useFeatureADX ? featureADX[i] : 0) + (cfg.useFeatureKernel ? featureKernel[i] : 0) + (cfg.useFeatureVolume ? featureVolume[i] : 0);
    return enabledCount > 0 ? featureSum / enabledCount : 0;
  });
  const yLong = close.map((c, i) => {
    const c4 = i >= 4 ? close[i - 4] : NaN;
    return lt(c4, c) ? -1 : gt(c4, c) ? 1 : 0;
  });
  const yShort = close.map((c, i) => {
    const c4 = i >= 4 ? close[i - 4] : NaN;
    return gt(c4, c) ? -1 : lt(c4, c) ? 1 : 0;
  });
  const neighbourLength = (b, step, labels) => {
    const loopSize = Math.min(500 - 1, b);
    const dist = [1e10, 1e10, 1e10, 1e10, 1e10, 1e10];
    const lbls = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i <= loopSize; i += step) {
      const d = math.log(1 + Math.abs(feature[b] - feature[b - i]));
      const lbl = labels[b - i];
      let worstIndex = 0;
      let worstVal = dist[0];
      for (let k = 1; k <= 5; k++) {
        if (gt(dist[k], worstVal)) {
          worstVal = dist[k];
          worstIndex = k;
        }
      }
      if (lt(d, worstVal)) {
        dist[worstIndex] = d;
        lbls[worstIndex] = lbl;
      }
    }
    let prediction = 0;
    for (let j = 0; j < 6; j++)
      prediction += lbls[j];
    const nPrediction = prediction / 6;
    const w = (nPrediction + 1) / 2;
    return math.round(cfg.llamaMinLen * (1 - w) + cfg.llamaMaxLen * w);
  };
  const dmaLongA = dynamicMA();
  const dmaLongB = dynamicMA();
  const dmaShortA = dynamicMA();
  const dmaShortB = dynamicMA();
  const longGuardian = guardian(true);
  const shortGuardian = guardian(false);
  const longMa = new Array(n);
  const shortMa = new Array(n);
  for (let b = 0; b < n; b++) {
    const nLongLen = neighbourLength(b, 2, yLong);
    const nShortLen = neighbourLength(b, 4, yShort);
    const isGreen = gt(close[b], bars[b].open);
    const isRed = lt(close[b], bars[b].open);
    const longLock = longGuardian(b, dmaLongA(close[b], nLongLen), close[b], isGreen, isRed, nLongLen, 6);
    longMa[b] = dmaLongB(close[b], longLock);
    const shortLock = shortGuardian(b, dmaShortA(close[b], nShortLen), close[b], isGreen, isRed, nShortLen, 6);
    shortMa[b] = dmaShortB(close[b], shortLock);
  }
  const dmaLong = cfg.useKernelSmoothing ? rationalQuadratic(longMa, 2, 14, 2) : longMa;
  const dmaShort = cfg.useKernelSmoothing ? rationalQuadratic(shortMa, 2, 14, 2) : shortMa;
  const line = (dma, show, lowColors, highColors) => {
    const lo = A(ta.lowest(S(dma), 3));
    const hi = A(ta.highest(S(dma), 3));
    return bars.map((bar, i) => {
      const mid = (lo[i] + hi[i]) / 2;
      const grad = lt(dma[i], mid) ? color.from_gradient(dma[i], lo[i], mid, lowColors[0], lowColors[1]) : color.from_gradient(dma[i], mid, hi[i], highColors[0], highColors[1]);
      return { time: bar.time, value: show ? dma[i] : NaN, color: String(color.new(grad, 0)) };
    });
  };
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: line(dmaLong, cfg.showLong, ["#FF1100", "#C98504"], ["#7FA532", "#2DFF85"]),
      plot1: line(dmaShort, cfg.showShort, ["#2DFF85", "#7FA532"], ["#C98504", "#FF1100"])
    }
  };
}
var LorentzianLengthAdaptiveMovingAverage = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  LorentzianLengthAdaptiveMovingAverage,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
