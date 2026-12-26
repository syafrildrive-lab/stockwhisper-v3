import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/prometheus-topological-persistent-entropy.ts
import { ta, Series, color } from "oakscriptjs";
var defaultInputs = {
  windowSize: 15,
  bins: 20,
  lgrLkb: 50,
  smaLkb: 50,
  plotBullBear: true,
  indicColor: color.white,
  bullColor: color.teal,
  bearColor: color.red,
  ct: 10
};
var inputConfig = [
  { id: "windowSize", type: "int", title: "Window Size", defval: 15 },
  { id: "bins", type: "int", title: "Bins", defval: 20 },
  { id: "lgrLkb", type: "int", title: "How long do you want the log returns to be?", defval: 50 },
  { id: "smaLkb", type: "int", title: "SMA Look Back", defval: 50 },
  { id: "plotBullBear", type: "bool", title: "Would you like the Bull and Bear labels to be plotted?", defval: true },
  { id: "indicColor", type: "color", title: "Persistent Entropy Color ", defval: color.white },
  { id: "bullColor", type: "color", title: "Bullish Color", defval: color.teal },
  { id: "bearColor", type: "color", title: "Bearish Color", defval: color.red },
  { id: "ct", type: "int", title: "Color Transparency", defval: 10 }
];
var plotConfig = [
  { id: "plot0", title: "Persistent Entropy", color: color.white, lineWidth: 2 },
  { id: "plot1", title: "Persistent Entropy SMA", color: color.teal, lineWidth: 1 }
];
var metadata = {
  title: "SCE Topological Persistent Entropy",
  shortTitle: "SCE PE",
  overlay: false
};
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
var eq = (a, b) => !isNaN(a) && !isNaN(b) && !(Math.abs(a - b) > EPS);
function pineFor(a, b, body) {
  if (a <= b)
    for (let i = a; i <= b; i++)
      body(i);
  else
    for (let i = a; i >= b; i--)
      body(i);
}
function get(arr, index) {
  return arr[pos(arr, index)];
}
function pos(arr, index) {
  const size = arr.length;
  if (!(index >= -size && index < size))
    throw new Error(`Index ${index} is out of bounds, array size is ${size}`);
  return index < 0 ? size + index : index;
}
function arrMin(arr) {
  let m = NaN;
  for (const v of arr)
    if (!isNaN(v) && (isNaN(m) || v < m))
      m = v;
  return m;
}
function arrMax(arr) {
  let m = NaN;
  for (const v of arr)
    if (!isNaN(v) && (isNaN(m) || v > m))
      m = v;
  return m;
}
function persistenceDiagram(segment) {
  const n = segment.length;
  const lifetimes = [];
  pineFor(0, n - 1, (i) => {
    pineFor(i + 1, n - 1, (j) => {
      const birth = get(segment, i);
      const death = get(segment, j - 1);
      if (ne(birth, death))
        lifetimes.push(Math.abs(death - birth));
    });
  });
  return lifetimes;
}
function entropyOf(values, bins) {
  const n = values.length;
  if (n === 0)
    return 0;
  const minVal = arrMin(values);
  const maxVal = arrMax(values);
  if (eq(minVal, maxVal))
    return 0;
  const binWidth = (maxVal - minVal) / bins;
  const freq = new Array(Math.max(bins, 0)).fill(0);
  let totalCount = 0;
  pineFor(0, n - 1, (i) => {
    const val = get(values, i);
    if (!isNaN(val)) {
      const binIdx = Math.min(bins - 1, Math.max(0, Math.floor((val - minVal) / binWidth)));
      freq[pos(freq, binIdx)] = get(freq, binIdx) + 1;
      totalCount += 1;
    }
  });
  let entropy = 0;
  pineFor(0, bins - 1, (i) => {
    const count = get(freq, i);
    if (count > 0) {
      const p = count / totalCount;
      entropy = entropy - p * Math.log(p);
    }
  });
  return entropy;
}
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const nBars = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const close = bars.map((b) => b.close);
  const hist = (b, k) => b - k >= 0 ? close[b - k] : NaN;
  const { windowSize, bins, lgrLkb } = cfg;
  const pairEntropy = (logReturns, i) => {
    const segment1 = [];
    const segment2 = [];
    pineFor(0, windowSize - 1, (j) => {
      segment1.push(get(logReturns, i + j));
      segment2.push(get(logReturns, i + windowSize + j));
    });
    const combined = persistenceDiagram(segment1).concat(persistenceDiagram(segment2));
    return entropyOf(combined, bins);
  };
  const n = lgrLkb - 2 * windowSize + 1;
  const forward = windowSize >= 1 && n >= 1;
  const pairEntropies = /* @__PURE__ */ new Map();
  const smoothPe = new Array(nBars);
  for (let b = 0; b < nBars; b++) {
    const logReturns = [];
    pineFor(1, lgrLkb, (i) => {
      logReturns.push(Math.log(hist(b, i) / hist(b, i + 1)));
    });
    const entropies = [];
    pineFor(0, n - 1, (i) => {
      if (!forward) {
        entropies.push(pairEntropy(logReturns, i));
        return;
      }
      let entropy = pairEntropies.get(b - i);
      if (entropy === void 0) {
        entropy = pairEntropy(logReturns, i);
        pairEntropies.set(b - i, entropy);
      }
      entropies.push(entropy);
    });
    let sum = 0;
    for (const e of entropies)
      sum += e;
    smoothPe[b] = sum / entropies.length;
  }
  const smaVal = A(ta.sma(S(smoothPe), cfg.smaLkb));
  const peColor = smaVal.map((s, i) => lt(s, smoothPe[i]) ? cfg.bearColor : cfg.bullColor);
  const t = (i) => bars[i].time;
  const plot0 = bars.map((_b, i) => ({ time: t(i), value: Number.isFinite(smoothPe[i]) ? smoothPe[i] : NaN, color: cfg.indicColor }));
  const plot1 = bars.map((_b, i) => ({ time: t(i), value: Number.isFinite(smaVal[i]) ? smaVal[i] : NaN, color: peColor[i] }));
  const markers = [];
  if (cfg.plotBullBear) {
    const up = ta.crossover(S(smaVal), S(smoothPe)).toArray();
    const down = ta.crossunder(S(smaVal), S(smoothPe)).toArray();
    const white = String(color.rgb(255, 255, 255));
    for (let i = 0; i < nBars; i++) {
      if (up[i] && barIsConfirmed(i)) {
        markers.push({
          time: t(i),
          position: "belowBar",
          shape: "labelUp",
          color: color.teal,
          text: "BULL",
          textColor: white,
          forceOverlay: true
        });
      }
      if (down[i] && barIsConfirmed(i)) {
        markers.push({
          time: t(i),
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "BEAR",
          textColor: white,
          forceOverlay: true
        });
      }
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1 },
    fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "Color Fill" }, colors: peColor }],
    markers
  };
}
var PrometheusTopologicalPersistentEntropy = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PrometheusTopologicalPersistentEntropy,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
