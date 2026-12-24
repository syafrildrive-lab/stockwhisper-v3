import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/weighted-ma-function.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  source: "close",
  length: 50,
  beta: 3,
  alpha: 3
};
var inputConfig = [
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "length", type: "int", title: "Length", defval: 50, min: 2 },
  { id: "beta", type: "float", title: "-Lag (Beta)", defval: 3, min: 1, max: 10, step: 0.1 },
  { id: "alpha", type: "float", title: "+Lag (Alpha)", defval: 3, min: 1, max: 10, step: 0.1 }
];
var plotConfig = [
  { id: "plot0", title: "BWMA", color: "#FFAB00", lineWidth: 2 }
];
var metadata = {
  title: "Beta-Weighted Moving Average",
  shortTitle: "BWMA",
  overlay: true
};
function gradientColor(ratio) {
  const t = Math.max(0, Math.min(1, ratio));
  let r, g, b;
  if (t < 0.5) {
    const u = t / 0.5;
    r = 255;
    g = Math.round(17 + u * (171 - 17));
    b = 0;
  } else {
    const u = (t - 0.5) / 0.5;
    r = Math.round(253 - u * (253 - 48));
    g = Math.round(172 + u * (255 - 172));
    b = Math.round(u * 133);
  }
  return "#" + (1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1).toUpperCase();
}
function study(inputs) {
  const { source, length, beta, alpha } = { ...defaultInputs, ...inputs };
  const value = barSource(source);
  const weights = new Array(length);
  let weightSum = 0;
  for (let i = 0; i < length; i++) {
    const x = i / (length - 1);
    const w = Math.pow(x, alpha - 1) * Math.pow(1 - x, beta - 1);
    weights[i] = w;
    weightSum += w;
  }
  const warmup = length;
  return {
    fullRunReason: () => isBarSource(source) ? null : "source of another study",
    init() {
      const rsi = taStep.rsi(length);
      const s = { rsi, srcArr: [], plot0: [], steps: [rsi], vars: {}, lists: [], series: [] };
      s.series = [s.srcArr, s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const srcArr = s.srcArr;
      srcArr[i] = value(bars[i]);
      let filt;
      if (i < length - 1) {
        filt = NaN;
      } else {
        let sum = 0;
        for (let j = 0; j < length; j++) {
          const val = srcArr[i - j];
          if (isNaN(val)) {
            sum = NaN;
            break;
          }
          sum += val * weights[j];
        }
        filt = isNaN(sum) ? NaN : sum / weightSum;
      }
      const rsiVal = s.rsi.step(filt);
      const t = bars[i].time;
      if (i < warmup || isNaN(filt)) {
        s.plot0[i] = { time: t, value: NaN };
      } else {
        const ratio = !isNaN(rsiVal) ? rsiVal / 100 : 0.5;
        s.plot0[i] = { time: t, value: filt, color: gradientColor(ratio) };
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice() }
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
var WeightedMAFunction = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  WeightedMAFunction,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
