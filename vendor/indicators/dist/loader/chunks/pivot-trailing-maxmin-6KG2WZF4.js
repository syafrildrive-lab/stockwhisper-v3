// src/community/pivot-trailing-maxmin.ts
import { ta, Series } from "oakscriptjs";
var defaultInputs = {
  length: 24,
  backpaint: false,
  maxCss: "#00897B",
  minCss: "#FF5252",
  avgCss: "#ff5d00",
  bullFill: "rgba(0,137,123,0.2)",
  bearFill: "rgba(255,82,82,0.2)"
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 24, min: 2, max: 500 },
  { id: "backpaint", type: "bool", title: "backpaint", defval: false },
  { id: "maxCss", type: "color", title: "Trailing Maximum Color", defval: "#00897B" },
  { id: "minCss", type: "color", title: "Trailing Minimum Color", defval: "#FF5252" },
  // Pine uses the title 'Trailing Maximum Color' for the average colour too
  { id: "avgCss", type: "color", title: "Trailing Maximum Color", defval: "#ff5d00" },
  { id: "bullFill", type: "color", title: "Uptrend Area", defval: "rgba(0,137,123,0.2)" },
  { id: "bearFill", type: "color", title: "Downtrend Area", defval: "rgba(255,82,82,0.2)" }
];
var plotConfig = [
  { id: "plot0", title: "Trailing Maximum", color: "#00897B", lineWidth: 1 },
  { id: "plot1", title: "Trailing Minimum", color: "#FF5252", lineWidth: 1 },
  { id: "plot2", title: "Average", color: "#ff5d00", lineWidth: 1 }
];
var metadata = {
  title: "Pivot Based Trailing Maxima & Minima",
  shortTitle: "Pivot Trail MaxMin",
  overlay: true
};
var MAX_LINES = 500;
function calculate(bars, inputs = {}) {
  const { length, backpaint, maxCss, minCss, avgCss, bullFill, bearFill } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const offset = backpaint ? length : 0;
  const highSeries = new Series(bars, (b) => b.high);
  const lowSeries = new Series(bars, (b) => b.low);
  const phArr = ta.pivothigh(highSeries, length, length).toArray();
  const plArr = ta.pivotlow(lowSeries, length, length).toArray();
  const isOn = (v) => v != null && !isNaN(v) && v !== 0;
  const maxArr = new Array(n);
  const minArr = new Array(n);
  const avgArr = new Array(n);
  const pivotBar = new Array(n);
  const fillCss = new Array(n);
  let trailMax = NaN;
  let trailMin = NaN;
  let lastFill = null;
  for (let i = 0; i < n; i++) {
    const ph = isOn(phArr[i]);
    const pl = isOn(plArr[i]);
    pivotBar[i] = ph || pl;
    if (ph || pl) {
      trailMax = bars[i - length].high;
      trailMin = bars[i - length].low;
    }
    const hOff = i - offset >= 0 ? bars[i - offset].high : NaN;
    const lOff = i - offset >= 0 ? bars[i - offset].low : NaN;
    trailMax = isNaN(trailMax) || isNaN(hOff) ? NaN : Math.max(hOff, trailMax);
    trailMin = isNaN(trailMin) || isNaN(lOff) ? NaN : Math.min(lOff, trailMin);
    maxArr[i] = trailMax;
    minArr[i] = trailMin;
    avgArr[i] = (trailMax + trailMin) / 2;
    if (ph)
      lastFill = bearFill;
    else if (pl)
      lastFill = bullFill;
    fillCss[i] = lastFill;
  }
  const plotOf = (arr, css) => bars.map((b, j) => {
    const i = j + offset;
    if (i >= n || isNaN(arr[i]))
      return { time: b.time, value: NaN };
    return { time: b.time, value: arr[i], color: pivotBar[i] ? "transparent" : css };
  });
  const plot0 = plotOf(maxArr, maxCss);
  const plot1 = plotOf(minArr, minCss);
  const plot2 = plotOf(avgArr, avgCss);
  const fillColors = bars.map((_b, j) => {
    const i = j + offset;
    if (i >= n || pivotBar[i] || fillCss[i] == null)
      return "transparent";
    return fillCss[i];
  });
  const markers = [];
  for (let i = offset; i < n; i++) {
    if (isOn(plArr[i])) {
      markers.push({
        time: bars[i - offset].time,
        position: "atPriceBottom",
        price: plArr[i],
        shape: "labelUp",
        color: maxCss,
        text: "\u25B2",
        textColor: "#FFFFFF",
        size: "tiny"
      });
    }
    if (isOn(phArr[i])) {
      markers.push({
        time: bars[i - offset].time,
        position: "atPriceTop",
        price: phArr[i],
        shape: "labelDown",
        color: minCss,
        text: "\u25BC",
        textColor: "#FFFFFF",
        size: "tiny"
      });
    }
  }
  let lines = [];
  if (backpaint && n > length) {
    const last = n - 1;
    let maxPrev = maxArr[last];
    let minPrev = minArr[last];
    let avgPrev = avgArr[last];
    for (let i = 0; i <= length - 1; i++) {
      const k = last - (length - 1 - i);
      const max2 = isNaN(maxPrev) ? NaN : Math.max(bars[k].high, maxPrev);
      const min2 = isNaN(minPrev) ? NaN : Math.min(bars[k].low, minPrev);
      const avg2 = (max2 + min2) / 2;
      const t1 = bars[last - (length - i)].time;
      const t2 = bars[last - (length - 1 - i)].time;
      lines.push({ time1: t1, price1: maxPrev, time2: t2, price2: max2, color: maxCss, width: 1, style: "solid" });
      lines.push({ time1: t1, price1: minPrev, time2: t2, price2: min2, color: minCss, width: 1, style: "solid" });
      lines.push({ time1: t1, price1: avgPrev, time2: t2, price2: avg2, color: avgCss, width: 1, style: "solid" });
      maxPrev = max2;
      minPrev = min2;
      avgPrev = avg2;
    }
    if (lines.length > MAX_LINES)
      lines = lines.slice(lines.length - MAX_LINES);
    lines = lines.filter((l) => !isNaN(l.price1) && !isNaN(l.price2));
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { "plot0": plot0, "plot1": plot1, "plot2": plot2 },
    fills: [{ plot1: "plot0", plot2: "plot1", options: { color: bullFill }, colors: fillColors }],
    markers,
    lines
  };
}
var PivotTrailingMaxMin = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  PivotTrailingMaxMin,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
