import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/multi-kernel-regression.ts
import { ta, math, Series, getSourceSeries } from "oakscriptjs";
var KERNELS = [
  "Triangular",
  "Gaussian",
  "Epanechnikov",
  "Logistic",
  "Log Logistic",
  "Cosine",
  "Sinc",
  "Laplace",
  "Quartic",
  "Parabolic",
  "Exponential",
  "Silverman",
  "Cauchy",
  "Tent",
  "Wave",
  "Power",
  "Morters"
];
var defaultInputs = {
  repaint: true,
  kernel: "Laplace",
  bandwidth: 14,
  source: "close",
  deviations: 2,
  style: "Solid",
  enable: false,
  labelSize: "Tiny",
  labels: true,
  bullishColor: "#54C294",
  bearishColor: "#EB3939",
  textColor: "#080C14"
};
var inputConfig = [
  { id: "repaint", type: "bool", title: "Repaint", defval: true },
  { id: "kernel", type: "string", title: "Kernel Select", defval: "Laplace", options: KERNELS },
  { id: "bandwidth", type: "int", title: "Bandwidth", defval: 14, min: 1 },
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "deviations", type: "float", title: "Deviation", defval: 2, min: 0, max: 100, step: 0.25, inline: "dev" },
  { id: "style", type: "string", title: "Line Style", defval: "Solid", options: ["Solid", "Dotted", "Dashed"] },
  { id: "enable", type: "bool", title: "", defval: false, inline: "dev" },
  { id: "labelSize", type: "string", title: "Labels", defval: "Tiny", options: ["Auto", "Tiny", "Small", "Normal", "Large", "Huge"], inline: "label" },
  { id: "labels", type: "bool", title: "", defval: true, inline: "label" },
  { id: "bullishColor", type: "color", title: "Colors", defval: "#54C294", inline: "color" },
  { id: "bearishColor", type: "color", title: "", defval: "#EB3939", inline: "color" },
  { id: "textColor", type: "color", title: "", defval: "#080C14", inline: "color" }
];
var plotConfig = [
  { id: "plot0", title: "Non Repaint MA", color: "#2962FF", lineWidth: 1 },
  { id: "plot1", title: "Non Repaint STDEV", color: "#2962FF", lineWidth: 1, visible: "enable" },
  { id: "plot2", title: "Non Repaint STDEV", color: "#2962FF", lineWidth: 1, visible: "enable" }
];
var metadata = {
  title: "Multi Kernel Regression [ChartPrime]",
  shortTitle: "Multi Kernel Regression [ChartPrime]",
  overlay: true
};
var MAX_OBJECTS = 500;
var WINDOW = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(a - b > EPS);
var sq = (x) => math.pow(x, 2);
function kernelWeight(x, bw, kind) {
  const u = x / bw;
  const inside = le(Math.abs(u), 1);
  switch (kind) {
    case "Triangular":
    case "Tent":
      return inside ? 1 - Math.abs(u) : 0;
    case "Gaussian":
      return math.exp(-sq(u) / 2) / math.sqrt(2 * Math.PI);
    case "Epanechnikov":
      return inside ? 3 / 4 * (1 - sq(u)) : 0;
    case "Logistic":
      return 1 / (math.exp(u) + 2 + math.exp(-x / bw));
    case "Log Logistic":
      return 1 / math.pow(1 + Math.abs(u), 2);
    case "Cosine":
      return inside ? Math.PI / 4 * math.cos(Math.PI / 2 * u) : 0;
    case "Sinc":
      return Math.abs(x) <= EPS ? 1 : math.sin(Math.PI * x / bw) / (Math.PI * x / bw);
    case "Laplace":
      return 1 / (2 * bw) * math.exp(-Math.abs(u));
    case "Quartic":
      return inside ? 15 / 16 * math.pow(1 - sq(u), 2) : 0;
    case "Parabolic":
      return inside ? 1 - math.pow(u, 2) : 0;
    case "Exponential":
      return 1 / bw * math.exp(-Math.abs(u));
    case "Silverman":
      return le(Math.abs(u), 0.5) ? 0.5 * math.exp(-u / 2) * math.sin(u / 2 + Math.PI / 4) : 0;
    case "Cauchy":
      return 1 / (Math.PI * bw * (1 + sq(u)));
    case "Wave":
      return inside ? (1 - Math.abs(u)) * math.cos(Math.PI * x / bw) : 0;
    case "Power":
      return inside ? math.pow(1 - math.pow(Math.abs(u), 3), 3) : 0;
    case "Morters":
      return le(Math.abs(u), Math.PI) ? (1 + math.cos(u)) / (2 * Math.PI * bw) : 0;
    default:
      return NaN;
  }
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const bw = cfg.bandwidth;
  const src = getSourceSeries(bars, cfg.source).toArray().map((v) => v ?? NaN);
  const size = cfg.labelSize.toLowerCase();
  const lineStyle = cfg.style === "Dotted" ? "dotted" : cfg.style === "Dashed" ? "dashed" : "solid";
  const nrpSum = new Array(n).fill(NaN);
  const nrpStdev = new Array(n).fill(NaN);
  const nrpColor = new Array(n).fill(null);
  const lineList = [];
  const labelList = [];
  const limit = (list) => {
    if (list.length > MAX_OBJECTS + 5)
      for (const o of list.splice(0, list.length - MAX_OBJECTS))
        o.deleted = true;
  };
  const newLine = () => {
    const l = { x1: NaN, y1: NaN, x2: NaN, y2: NaN, color: "", deleted: false };
    lineList.push(l);
    limit(lineList);
    return l;
  };
  const newLabel = (x, y, up) => {
    const l = { x, y, up, deleted: false };
    labelList.push(l);
    limit(labelList);
    return l;
  };
  if (n > 0) {
    newLine();
    newLine();
    newLine();
    newLabel(NaN, NaN, true);
    newLabel(NaN, NaN, false);
  }
  if (!cfg.repaint) {
    const weights = [];
    let sumw = 0;
    for (let i = 0; i <= bw - 1; i++) {
      const weight = kernelWeight(math.pow(i, 2) / math.pow(bw, 2), 1, cfg.kernel);
      weights.push(weight);
      sumw += weight;
    }
    for (let b = 0; b < n; b++) {
      let sum = 0;
      let sumsq = 0;
      for (let i = 0; i <= bw - 1; i++) {
        const v = b - i >= 0 ? src[b - i] : NaN;
        sum += (Number.isNaN(v) ? 0 : v) * weights[i];
      }
      nrpSum[b] = sum / sumw;
      const direction = gt(nrpSum[b] - (b > 0 ? nrpSum[b - 1] : NaN), 0);
      nrpColor[b] = direction ? cfg.bullishColor : cfg.bearishColor;
      for (let i = 0; i <= bw - 1; i++) {
        sumsq += b - i >= 0 ? math.pow(src[b - i] - nrpSum[b - i], 2) : NaN;
      }
      nrpStdev[b] = math.sqrt(sumsq / (bw - 1)) * cfg.deviations;
    }
    if (cfg.labels) {
      const S = (a) => Series.fromArray(bars, a);
      const prev = nrpSum.map((_, b) => b > 0 ? nrpSum[b - 1] : NaN);
      const up = ta.crossover(S(nrpSum), S(prev)).toArray();
      const down = ta.crossunder(S(nrpSum), S(prev)).toArray();
      for (let b = 0; b < n; b++) {
        if (up[b])
          newLabel(b, nrpSum[b], true);
        if (down[b])
          newLabel(b, nrpSum[b], false);
      }
    }
  } else if (n > 0) {
    const estimateArr = new Array(WINDOW);
    const upperArr = new Array(WINDOW).fill(null);
    const lowerArr = new Array(WINDOW).fill(null);
    const upLabels = new Array(WINDOW).fill(null);
    const downLabels = new Array(WINDOW).fill(null);
    for (let i = WINDOW - 1; i >= 0; i--) {
      estimateArr[i] = newLine();
      if (cfg.enable) {
        upperArr[i] = newLine();
        lowerArr[i] = newLine();
      }
      if (cfg.labels) {
        upLabels[i] = newLabel(NaN, NaN, true);
        downLabels[i] = newLabel(NaN, NaN, false);
      }
    }
    const last = n - 1;
    const span = Math.min(last, WINDOW - 1);
    let previousPrice = NaN;
    let previousDelta = NaN;
    let upper1 = NaN;
    let lower1 = NaN;
    const setLine = (l, x1, y1, x2, y2, color) => {
      if (!l || l.deleted)
        return;
      l.x1 = x1;
      l.y1 = y1;
      l.x2 = x2;
      l.y2 = y2;
      l.color = color;
    };
    for (let i = 0; i <= span; i++) {
      const w = new Array(WINDOW);
      let sumw = 0;
      for (let j = 0; j <= WINDOW - 1; j++) {
        w[j] = kernelWeight(i - j, bw, cfg.kernel);
        sumw += w[j];
      }
      let sum = 0;
      let sumsq = 0;
      for (let j = 0; j <= span; j++) {
        sum += src[last - j] * w[j];
        sumsq += sq(src[last - j]) * w[j];
      }
      const currentPrice = sum / sumw;
      const delta = currentPrice - previousPrice;
      let upper2 = NaN;
      let lower2 = NaN;
      if (cfg.enable) {
        const stdDev = math.sqrt(Math.max(sumsq / sumw - sq(currentPrice), 0));
        upper2 = currentPrice + cfg.deviations * stdDev;
        lower2 = currentPrice - cfg.deviations * stdDev;
      }
      const lineColor = gt(currentPrice, previousPrice) ? cfg.bearishColor : cfg.bullishColor;
      setLine(estimateArr[i], last - i + 1, previousPrice, last - i, currentPrice, lineColor);
      if (cfg.enable) {
        setLine(upperArr[i], last - i + 1, upper1, last - i, upper2, lineColor);
        setLine(lowerArr[i], last - i + 1, lower1, last - i, lower2, lineColor);
      }
      if (cfg.labels) {
        const bullish = upLabels[i];
        const bearish = downLabels[i];
        if (gt(delta, 0) && lt(previousDelta, 0) && bullish && !bullish.deleted) {
          bullish.x = last - i + 1;
          bullish.y = src[last - i];
        }
        if (lt(delta, 0) && gt(previousDelta, 0) && bearish && !bearish.deleted) {
          bearish.x = last - i + 1;
          bearish.y = src[last - i];
        }
      }
      previousPrice = currentPrice;
      upper1 = upper2;
      lower1 = lower2;
      previousDelta = delta;
    }
    if (lastBarConfirmedOf(chart)) {
      for (const l of [...upLabels, ...downLabels]) {
        if (l && !l.deleted) {
          l.x = NaN;
          l.y = NaN;
        }
      }
    }
  }
  const lines = lineList.filter((l) => !Number.isNaN(l.x1) && !Number.isNaN(l.y1) && !Number.isNaN(l.x2) && !Number.isNaN(l.y2)).map((l) => ({ time1: bars[l.x1].time, price1: l.y1, time2: bars[l.x2].time, price2: l.y2, color: l.color, width: 3, style: lineStyle }));
  const labels = labelList.filter((l) => !Number.isNaN(l.x) && !Number.isNaN(l.y)).map((l) => ({
    time: bars[l.x].time,
    price: l.y,
    text: l.up ? "Up" : "Down",
    color: l.up ? cfg.bullishColor : cfg.bearishColor,
    textColor: cfg.textColor,
    style: l.up ? "label_up" : "label_down",
    size,
    yloc: l.up ? "belowbar" : "abovebar",
    textAlign: "center"
  }));
  const P = (value) => bars.map((bar, i) => ({ time: bar.time, value: value(i), ...nrpColor[i] !== null ? { color: nrpColor[i] } : {} }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: P((i) => nrpSum[i]),
      plot1: P((i) => nrpSum[i] + nrpStdev[i]),
      plot2: P((i) => nrpSum[i] - nrpStdev[i])
    },
    lines,
    labels
  };
}
var MultiKernelRegression = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MultiKernelRegression,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
