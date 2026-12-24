import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/kaufman-adaptive-ma.ts
import { getSourceSeries } from "oakscriptjs";
var defaultInputs = {
  length: 14,
  fastLength: 2,
  slowLength: 30,
  src: "close",
  highlight: true,
  awaitBarConfirmation: true
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 14, min: 1 },
  { id: "fastLength", type: "int", title: "Fast EMA Length", defval: 2, min: 1 },
  { id: "slowLength", type: "int", title: "Slow EMA Length", defval: 30, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "highlight", type: "bool", title: "Highlight ?", defval: true },
  { id: "awaitBarConfirmation", type: "bool", title: "Await Bar Confirmation ?", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "KAMA", color: "#6D1E7F", lineWidth: 2 }
];
var metadata = {
  title: "Kaufman Adaptive Moving Average",
  shortTitle: "KAMA",
  overlay: true
};
function calculate(bars, inputs = {}, chart) {
  const { length, fastLength, slowLength, src, highlight, awaitBarConfirmation } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const srcArr = getSourceSeries(bars, src).toArray();
  const fastAlpha = 2 / (fastLength + 1);
  const slowAlpha = 2 / (slowLength + 1);
  const kama = new Array(n);
  for (let i = 0; i < n; i++) {
    const s = srcArr[i] ?? 0;
    if (i < length) {
      kama[i] = s;
      continue;
    }
    const mom = Math.abs(s - (srcArr[i - length] ?? s));
    let volatility = 0;
    for (let j = 0; j < length; j++) {
      volatility += Math.abs((srcArr[i - j] ?? 0) - (srcArr[i - j - 1] ?? 0));
    }
    const er = volatility !== 0 ? mom / volatility : 0;
    const sc = Math.pow(er * (fastAlpha - slowAlpha) + slowAlpha, 2);
    kama[i] = sc * s + (1 - sc) * kama[i - 1];
  }
  const warmup = length;
  const plot = kama.map((v, i) => {
    if (i < warmup)
      return { time: bars[i].time, value: NaN };
    const prev = i > 0 ? kama[i - 1] : v;
    const color = v > prev ? "#26A69A" : v < prev ? "#EF5350" : "#6D1E7F";
    return { time: bars[i].time, value: v, color };
  });
  const maColor = kama.map((v, i) => {
    if (!highlight)
      return "default";
    const awaitOk = !awaitBarConfirmation || i < n - 1 || lastBarConfirmedOf(chart);
    return i > 0 && v > kama[i - 1] && awaitOk ? "green" : "red";
  });
  const changeFlags = maColor.map((c, i) => i > 0 && c !== maColor[i - 1]);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { "plot0": plot },
    alerts: alertStates(alertConditions, bars, [changeFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Color Change", message: "KAMA has changed its color!" }
];
var KaufmanAdaptiveMA = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  KaufmanAdaptiveMA,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
