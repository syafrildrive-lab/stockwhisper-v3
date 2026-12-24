import {
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/nadaraya-watson-envelope.ts
import { ta, Series, array, compare, getSourceSeries } from "oakscriptjs";
var defaultInputs = {
  h: 8,
  mult: 3,
  src: "close",
  repaint: true,
  upCss: "#00897B",
  dnCss: "#FF5252"
};
var inputConfig = [
  { id: "h", type: "float", title: "Bandwidth", defval: 8, min: 0 },
  { id: "mult", type: "float", title: "mult", defval: 3, min: 0 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  {
    id: "repaint",
    type: "bool",
    title: "Repainting Smoothing",
    defval: true,
    tooltip: "Repainting is an effect where the indicators historical output is subject to change over time. Disabling repainting will cause the indicator to output the endpoints of the calculations"
  },
  { id: "upCss", type: "color", title: "Colors", defval: "#00897B", inline: "inline1", group: "Style" },
  { id: "dnCss", type: "color", title: "", defval: "#FF5252", inline: "inline1", group: "Style" }
];
var plotConfig = [
  { id: "plot0", title: "Upper", color: "#00897B", lineWidth: 1 },
  { id: "plot1", title: "Lower", color: "#FF5252", lineWidth: 1 }
];
var metadata = {
  title: "Nadaraya-Watson Envelope [LuxAlgo]",
  shortTitle: "LuxAlgo - Nadaraya-Watson Envelope",
  overlay: true
};
var MAX_LINES = 500;
var WINDOW = 500;
function pineRange(a, b) {
  const out = [];
  if (a <= b)
    for (let i = a; i <= b; i++)
      out.push(i);
  else
    for (let i = a; i >= b; i--)
      out.push(i);
  return out;
}
function calculate(bars, inputs = {}) {
  const { h, mult, src: srcName, repaint, upCss, dnCss } = { ...defaultInputs, ...inputs };
  const count = bars.length;
  const src = getSourceSeries(bars, srcName).toArray().map((v) => v ?? NaN);
  const at = (i, k) => i - k >= 0 ? src[i - k] : NaN;
  const gauss = (x, bw) => Math.exp(-(Math.pow(x, 2) / (bw * bw * 2)));
  const markers = [];
  const upper = new Array(count).fill(NaN);
  const lower = new Array(count).fill(NaN);
  const liveLines = [];
  const newLine = (l) => {
    liveLines.push(l);
    if (liveLines.length > MAX_LINES + 5)
      liveLines.splice(0, liveLines.length - MAX_LINES);
  };
  const labels = [];
  if (count > 0 && repaint) {
    for (let i = 0; i < WINDOW; i++)
      newLine({ x1: NaN, y1: NaN, x2: NaN, y2: NaN });
  }
  if (!repaint) {
    const coefs = [];
    for (let i = 0; i < WINDOW; i++)
      coefs.push(gauss(i, h));
    const den = array.sum(coefs);
    const out = new Array(count);
    const err = new Array(count);
    for (let b = 0; b < count; b++) {
      let o = 0;
      for (let i = 0; i < WINDOW; i++)
        o += at(b, i) * coefs[i];
      out[b] = o / den;
      err[b] = Math.abs(src[b] - out[b]);
    }
    const sma = ta.sma(Series.fromArray(bars, err), WINDOW - 1).toArray();
    for (let b = 0; b < count; b++) {
      const mae = (sma[b] ?? NaN) * mult;
      upper[b] = out[b] + mae;
      lower[b] = out[b] - mae;
    }
    const closeS = new Series(bars, (b) => b.close);
    const under = ta.crossunder(closeS, Series.fromArray(bars, lower)).toArray();
    const over = ta.crossover(closeS, Series.fromArray(bars, upper)).toArray();
    for (let b = 0; b < count; b++) {
      if (under[b]) {
        markers.push({
          time: bars[b].time,
          position: "atPriceBottom",
          price: bars[b].low,
          shape: "labelUp",
          color: "transparent",
          text: "\u25B2",
          textColor: upCss,
          size: "tiny"
        });
      }
      if (over[b]) {
        markers.push({
          time: bars[b].time,
          position: "atPriceTop",
          price: bars[b].high,
          shape: "labelDown",
          color: "transparent",
          text: "\u25BC",
          textColor: dnCss,
          size: "tiny"
        });
      }
    }
  }
  if (count > 0 && repaint) {
    const n = count - 1;
    const last = Math.min(WINDOW - 1, n - 1);
    if (last < 0) {
      throw new Error("Nadaraya-Watson Envelope: the repainting mode needs at least 2 bars (negative history index).");
    }
    const nwe = [];
    let sae = 0;
    let y2 = NaN;
    let y1 = NaN;
    for (const i of pineRange(0, last)) {
      let sum = 0;
      let sumw = 0;
      for (const j of pineRange(0, last)) {
        const w = gauss(i - j, h);
        sum += at(n, j) * w;
        sumw += w;
      }
      y2 = sum / sumw;
      sae += Math.abs(at(n, i) - y2);
      nwe.push(y2);
    }
    sae = sae / last * mult;
    for (const i of pineRange(0, last)) {
      if (i % 2) {
        newLine({ x1: n - i + 1, y1: y1 + sae, x2: n - i, y2: nwe[i] + sae, color: upCss });
        newLine({ x1: n - i + 1, y1: y1 - sae, x2: n - i, y2: nwe[i] - sae, color: dnCss });
      }
      const s0 = at(n, i);
      const s1 = at(n, i + 1);
      if (compare.gt(s0, nwe[i] + sae) && compare.lt(s1, nwe[i] + sae)) {
        labels.push({
          time: bars[n - i].time,
          price: s0,
          text: "\u25BC",
          color: "transparent",
          style: "label_down",
          textColor: dnCss,
          textAlign: "center"
        });
      }
      if (compare.lt(s0, nwe[i] - sae) && compare.gt(s1, nwe[i] - sae)) {
        labels.push({
          time: bars[n - i].time,
          price: s0,
          text: "\u25B2",
          color: "transparent",
          style: "label_up",
          textColor: upCss,
          textAlign: "center"
        });
      }
      y1 = nwe[i];
    }
  }
  const lines = [];
  for (const l of liveLines) {
    if (![l.x1, l.y1, l.x2, l.y2].every(Number.isFinite))
      continue;
    const line = { time1: barTime(bars, l.x1), price1: l.y1, time2: barTime(bars, l.x2), price2: l.y2 };
    if (l.color !== void 0)
      line.color = l.color;
    lines.push(line);
  }
  const tables = count > 0 ? [{
    position: "top_right",
    columns: 1,
    rows: 1,
    cells: repaint ? [{ row: 0, column: 0, text: "Repainting Mode Enabled", textColor: "#FFFFFF", textSize: "small" }] : [],
    bgColor: "#1e222d",
    frameColor: "#373a46",
    frameWidth: 1,
    borderColor: "#373a46",
    borderWidth: 1
  }] : [];
  const point = (b, v, c) => ({ time: b.time, value: Number.isFinite(v) ? v : NaN, color: c });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      "plot0": bars.map((b, i) => point(b, upper[i], upCss)),
      "plot1": bars.map((b, i) => point(b, lower[i], dnCss))
    },
    markers,
    lines,
    labels,
    tables
  };
}
var NadarayaWatsonEnvelope = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  NadarayaWatsonEnvelope,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
