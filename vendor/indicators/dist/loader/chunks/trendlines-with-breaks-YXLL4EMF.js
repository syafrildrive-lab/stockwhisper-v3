import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/trendlines-with-breaks.ts
import { ta, Series } from "oakscriptjs";
var defaultInputs = {
  length: 14,
  mult: 1,
  calcMethod: "Atr",
  backpaint: true
};
var inputConfig = [
  { id: "length", type: "int", title: "Swing Detection Lookback", defval: 14, min: 1 },
  { id: "mult", type: "float", title: "Slope", defval: 1, min: 0, step: 0.1 },
  { id: "calcMethod", type: "string", title: "Slope Calculation Method", defval: "Atr", options: ["Atr", "Stdev", "Linreg"] },
  {
    id: "backpaint",
    type: "bool",
    title: "backpaint",
    defval: true,
    tooltip: "Backpainting offset displayed elements in the past. Disable backpainting to see real time information returned by the indicator."
  }
];
var plotConfig = [
  { id: "plot0", title: "Upper", color: "#00897B", lineWidth: 1 },
  { id: "plot1", title: "Lower", color: "#FF5252", lineWidth: 1 }
];
var metadata = {
  title: "Trendlines with Breaks [LuxAlgo]",
  shortTitle: "TwB",
  overlay: true
};
function calculate(bars, inputs = {}) {
  const { length, mult, calcMethod, backpaint } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const offset = backpaint ? length : 0;
  const closeSeries = new Series(bars, (b) => b.close);
  const highSeries = new Series(bars, (b) => b.high);
  const lowSeries = new Series(bars, (b) => b.low);
  const num = (v) => v == null ? NaN : v;
  let slopeArr;
  if (calcMethod === "Stdev") {
    const stdevArr = ta.stdev(closeSeries, length).toArray();
    slopeArr = stdevArr.map((v) => num(v) / length * mult);
  } else if (calcMethod === "Linreg") {
    const idx = bars.map((_b, i) => i);
    const srcN = Series.fromArray(bars, bars.map((b2, i) => b2.close * i));
    const nSeries = Series.fromArray(bars, idx);
    const a = ta.sma(srcN, length).toArray();
    const b = ta.sma(closeSeries, length).toArray();
    const c = ta.sma(nSeries, length).toArray();
    const v = ta.variance(nSeries, length).toArray();
    slopeArr = bars.map((_b, i) => Math.abs(num(a[i]) - num(b[i]) * num(c[i])) / num(v[i]) / 2 * mult);
  } else {
    const atrArr = ta.atr(bars, length).toArray();
    slopeArr = atrArr.map((v) => num(v) / length * mult);
  }
  const closeArr = closeSeries.toArray();
  const phRaw = ta.pivothigh(highSeries, length, length).toArray();
  const plRaw = ta.pivotlow(lowSeries, length, length).toArray();
  const truthy = (v) => v != null && Number.isFinite(v) && v !== 0;
  const ph = phRaw.map((v) => truthy(v) ? v : null);
  const pl = plRaw.map((v) => truthy(v) ? v : null);
  const upperArr = new Array(n);
  const lowerArr = new Array(n);
  const slopePhArr = new Array(n);
  const slopePlArr = new Array(n);
  let upper = 0;
  let lower = 0;
  let slopePh = 0;
  let slopePl = 0;
  const upos = new Array(n).fill(0);
  const dnos = new Array(n).fill(0);
  let lastPhBar = -1;
  let lastPlBar = -1;
  for (let i = 0; i < n; i++) {
    const slope = slopeArr[i];
    if (ph[i] !== null) {
      slopePh = slope;
      upper = ph[i];
      lastPhBar = i;
    } else {
      upper = upper - slopePh;
    }
    if (pl[i] !== null) {
      slopePl = slope;
      lower = pl[i];
      lastPlBar = i;
    } else {
      lower = lower + slopePl;
    }
    upperArr[i] = upper;
    lowerArr[i] = lower;
    slopePhArr[i] = slopePh;
    slopePlArr[i] = slopePl;
    const prevU = i > 0 ? upos[i - 1] : 0;
    const prevD = i > 0 ? dnos[i - 1] : 0;
    if (ph[i] !== null)
      upos[i] = 0;
    else if (closeArr[i] > upper - slopePh * length)
      upos[i] = 1;
    else
      upos[i] = prevU;
    if (pl[i] !== null)
      dnos[i] = 0;
    else if (closeArr[i] < lower + slopePl * length)
      dnos[i] = 1;
    else
      dnos[i] = prevD;
  }
  const upCss = "#00897B";
  const dnCss = "#FF5252";
  const upperVal = (i) => backpaint ? upperArr[i] : upperArr[i] - slopePhArr[i] * length;
  const lowerVal = (i) => backpaint ? lowerArr[i] : lowerArr[i] + slopePlArr[i] * length;
  const plotOf = (val, piv, css) => bars.map((b, j) => {
    const i = j + offset;
    if (i >= n)
      return { time: b.time, value: NaN };
    const v = val(i);
    return { time: b.time, value: Number.isFinite(v) ? v : NaN, color: piv[i] !== null ? "transparent" : css };
  });
  const plot0 = plotOf(upperVal, ph, upCss);
  const plot1 = plotOf(lowerVal, pl, dnCss);
  const upFlags = upos.map((v, i) => i > 0 && v > upos[i - 1]);
  const downFlags = dnos.map((v, i) => i > 0 && v > dnos[i - 1]);
  const markers = [];
  for (let i = 0; i < n; i++) {
    if (upFlags[i]) {
      markers.push({ id: "shape0", time: bars[i].time, position: "atPriceBottom", price: bars[i].low, shape: "labelUp", color: upCss, text: "B", textColor: "#FFFFFF", size: "tiny" });
    }
    if (downFlags[i]) {
      markers.push({ id: "shape1", time: bars[i].time, position: "atPriceTop", price: bars[i].high, shape: "labelDown", color: dnCss, text: "B", textColor: "#FFFFFF", size: "tiny" });
    }
  }
  const interval = barInterval(bars);
  const lines = [];
  if (lastPhBar >= 0) {
    const i = lastPhBar;
    const y1 = backpaint ? upperArr[i] : upperArr[i] - slopePhArr[i] * length;
    const y2 = backpaint ? upperArr[i] - slopeArr[i] : upperArr[i] - slopePhArr[i] * (length + 1);
    lines.push({
      time1: barTime(bars, i - offset, interval),
      price1: y1,
      time2: barTime(bars, i - offset + 1, interval),
      price2: y2,
      color: upCss,
      width: 1,
      style: "dashed",
      extend: "right"
    });
  }
  if (lastPlBar >= 0) {
    const i = lastPlBar;
    const y1 = backpaint ? lowerArr[i] : lowerArr[i] + slopePlArr[i] * length;
    const y2 = backpaint ? lowerArr[i] + slopeArr[i] : lowerArr[i] + slopePlArr[i] * (length + 1);
    lines.push({
      time1: barTime(bars, i - offset, interval),
      price1: y1,
      time2: barTime(bars, i - offset + 1, interval),
      price2: y2,
      color: dnCss,
      width: 1,
      style: "dashed",
      extend: "right"
    });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { "plot0": plot0, "plot1": plot1 },
    markers,
    lines,
    alerts: alertStates(alertConditions, bars, [upFlags, downFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Upward Breakout", message: "Price broke the down-trendline upward" },
  { id: "alert1", title: "Downward Breakout", message: "Price broke the up-trendline downward" }
];
var TrendlinesWithBreaks = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  TrendlinesWithBreaks,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
