import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/volumatic-variable-index-dynamic-average.ts
import { ta, math, str, color, callsite, Series } from "oakscriptjs";
var defaultInputs = {
  vidyaLength: 10,
  vidyaMomentum: 20,
  bandDistance: 2,
  source: "close",
  upTrendColor: "#17dfad",
  downTrendColor: "#dd326b",
  shadow: true
};
var inputConfig = [
  { id: "vidyaLength", type: "int", title: "VIDYA Length", defval: 10 },
  { id: "vidyaMomentum", type: "int", title: "VIDYA Momentum", defval: 20 },
  { id: "bandDistance", type: "float", title: "Distance factor for upper/lower bands", defval: 2, step: 0.1 },
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "upTrendColor", type: "color", title: "+", defval: "#17dfad", group: "Color", inline: "c" },
  { id: "downTrendColor", type: "color", title: "-", defval: "#dd326b", group: "Color", inline: "c" },
  { id: "shadow", type: "bool", title: "Shadow", defval: true, group: "Color", inline: "c" }
];
var plotConfig = [
  { id: "plot0", title: "Trend Line", color: "#2962FF", lineWidth: 2, style: "linebr" },
  { id: "plot1", title: "Bar Middle", color: "#2962FF", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Volumatic Variable Index Dynamic Average [BigBeluga]",
  shortTitle: "Volumatic VIDYA [BigBeluga]",
  overlay: true
};
var MAX_OBJECTS = 500;
var PIVOT_BARS = 3;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const CHART_FG = foregroundColorOf(chart);
  const n = bars.length;
  const vidyaLength = cfg.vidyaLength;
  const momentumLength = Math.trunc(cfg.vidyaMomentum);
  const upColor = cfg.upTrendColor;
  const downColor = cfg.downTrendColor;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const src = bars.map((b) => {
    switch (cfg.source) {
      case "open":
        return b.open;
      case "high":
        return b.high;
      case "low":
        return b.low;
      case "hl2":
        return (b.high + b.low) / 2;
      case "hlc3":
        return (b.high + b.low + b.close) / 3;
      case "ohlc4":
        return (b.open + b.high + b.low + b.close) / 4;
      case "hlcc4":
        return (b.high + b.low + b.close + b.close) / 4;
      default:
        return b.close;
    }
  });
  const momentum = src.map((v, i) => i > 0 ? v - src[i - 1] : NaN);
  const sumPos = A(math.sum(S(momentum.map((m) => ge(m, 0) ? m : 0)), momentumLength));
  const sumNeg = A(math.sum(S(momentum.map((m) => ge(m, 0) ? 0 : -m)), momentumLength));
  const alpha = 2 / (vidyaLength + 1);
  const vidyaRaw = new Array(n).fill(NaN);
  for (let i = 0; i < n; i++) {
    const absCmo = Math.abs(100 * (sumPos[i] - sumNeg[i]) / (sumPos[i] + sumNeg[i]));
    const prev = i > 0 && !isNaN(vidyaRaw[i - 1]) ? vidyaRaw[i - 1] : 0;
    const v = alpha * absCmo / 100 * src[i] + (1 - alpha * absCmo / 100) * prev;
    vidyaRaw[i] = Number.isFinite(v) ? v : NaN;
  }
  const vidya = A(ta.sma(S(vidyaRaw), 15));
  const atr = A(ta.atr(bars, 200));
  const upper = vidya.map((v, i) => v + atr[i] * cfg.bandDistance);
  const lower = vidya.map((v, i) => v - atr[i] * cfg.bandDistance);
  const crossUp = callsite.crossover();
  const crossDown = callsite.crossunder();
  const pivotHigh = A(ta.pivothigh(new Series(bars, (b) => b.high), PIVOT_BARS, PIVOT_BARS));
  const pivotLow = A(ta.pivotlow(new Series(bars, (b) => b.close), PIVOT_BARS, PIVOT_BARS));
  const lines = [];
  const labels = [];
  const newLine = (l) => {
    const o = { ...l, deleted: false };
    lines.push(o);
    if (lines.length > MAX_OBJECTS + 5)
      for (const d of lines.splice(0, lines.length - MAX_OBJECTS))
        d.deleted = true;
    return o;
  };
  const newLabel = (l) => {
    labels.push(l);
    if (labels.length > MAX_OBJECTS + 5)
      labels.splice(0, labels.length - MAX_OBJECTS);
  };
  const lowLines = [];
  const highLines = [];
  const start = { low: 0, high: 0 };
  const lowVolume = callsite.sum();
  const highVolume = callsite.sum();
  let volumeValue = NaN;
  const smoothed = new Array(n).fill(NaN);
  const trendColor = new Array(n);
  const markers = [];
  let trendUp = false;
  let upVolume = NaN;
  let downVolume = NaN;
  let prevCrossUpFlag = false;
  let prevCrossDownSeen = false;
  const extend = (list, side, i) => {
    if (n - 1 - i >= 5e3)
      return;
    const isCross = side === "high";
    const level = smoothed[i];
    const before = i > 0 ? smoothed[i - 1] : NaN;
    while (start[side] < list.length && (list[start[side]].deleted || i - list[start[side]].x1 >= 50))
      start[side]++;
    for (let k = start[side]; k < list.length; k++) {
      const l = list[k];
      if (l.deleted)
        continue;
      const y = l.y;
      const cross = isCross ? lt(level, y) && ge(before, y) : gt(level, y) && le(before, y);
      if (cross && i - l.x1 < 50) {
        l.x2 = i;
        list.splice(k, 1);
        newLabel({
          x: i - 1,
          y: before,
          text: str.tostring(volumeValue, "volume"),
          color: String(color.rgb(0, 0, 0, 99)),
          textColor: CHART_FG,
          style: isCross ? "label_lower_left" : "label_upper_left",
          size: "small"
        });
        newLabel({
          x: i - 1,
          y: before,
          text: "\u25C9",
          color: "#00000003",
          textColor: isCross ? downColor : upColor,
          style: "label_center",
          size: "normal"
        });
      }
    }
  };
  const upMarkerColor = String(color.new(upColor, 50));
  const downMarkerColor = String(color.new(downColor, 50));
  let prevTrendUp = false;
  let prevCrossUp = false;
  let prevCrossDown = false;
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    if (crossUp(src[i], upper[i]))
      trendUp = true;
    if (crossDown(src[i], lower[i]))
      trendUp = false;
    const changed = i > 0 && trendUp !== prevTrendUp;
    smoothed[i] = changed ? NaN : trendUp ? lower[i] : upper[i];
    trendColor[i] = trendUp ? upColor : downColor;
    if (i >= PIVOT_BARS) {
      const p = bars[i - PIVOT_BARS];
      if (gt(p.low, smoothed[i]) && !isNaN(pivotLow[i])) {
        lowLines.push(newLine({ x1: i - PIVOT_BARS, x2: i - PIVOT_BARS + 5, y: p.low, color: String(color.new(upColor, 50)) }));
        volumeValue = lowVolume(i, b.volume ?? NaN, 2 * PIVOT_BARS) / (2 * PIVOT_BARS);
      }
      if (lt(p.high, smoothed[i]) && !isNaN(pivotHigh[i])) {
        highLines.push(newLine({ x1: i - PIVOT_BARS, x2: i - PIVOT_BARS + 5, y: p.high, color: String(color.new(downColor, 50)) }));
        volumeValue = highVolume(i, -(b.volume ?? NaN), 2 * PIVOT_BARS) / (2 * PIVOT_BARS);
      }
    }
    extend(highLines, "high", i);
    extend(lowLines, "low", i);
    const trendCrossUp = !prevTrendUp && trendUp;
    const trendCrossDown = !trendUp && prevTrendUp;
    const changeUp = trendCrossUp !== prevCrossUpFlag;
    prevCrossUpFlag = trendCrossUp;
    let reset = changeUp;
    if (!changeUp) {
      reset = trendCrossDown !== prevCrossDownSeen;
      prevCrossDownSeen = trendCrossDown;
    }
    if (reset) {
      upVolume = 0;
      downVolume = 0;
    } else {
      upVolume += gt(b.close, b.open) ? b.volume ?? NaN : 0;
      downVolume += lt(b.close, b.open) ? b.volume ?? NaN : 0;
    }
    if (prevCrossUp && !isNaN(smoothed[i])) {
      markers.push({ time: b.time, position: "atPriceBottom", price: smoothed[i], shape: "labelUp", color: upMarkerColor, text: "\u25B2", textColor: CHART_FG });
    }
    if (prevCrossDown && !isNaN(smoothed[i])) {
      markers.push({ time: b.time, position: "atPriceTop", price: smoothed[i], shape: "labelDown", color: downMarkerColor, text: "\u25BC", textColor: CHART_FG });
    }
    prevCrossUp = trendCrossUp;
    prevCrossDown = trendCrossDown;
    prevTrendUp = trendUp;
    if (i === n - 1) {
      const pct = str.tostring((upVolume - downVolume) / ((upVolume + downVolume) / 2) * 100, "percent");
      newLabel({
        x: i,
        y: smoothed[i],
        text: "Buy: " + str.tostring(upVolume, "volume") + "\n Sell: " + str.tostring(downVolume, "volume") + "\nDelta Volume: " + (pct === "NaN%" ? "0%" : pct),
        color: String(color.new(trendColor[i], 90)),
        textColor: CHART_FG,
        style: trendUp ? "label_upper_left" : "label_lower_left"
      });
      newLabel({ x: i, y: smoothed[i], text: "\u272A", color: "#00000003", textColor: trendColor[i], style: "label_center", size: "large" });
    }
  }
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const hl2 = bars.map((b) => (b.high + b.low) / 2);
  const fillColor = trendColor.map((c) => String(color.new(c, cfg.shadow ? 80 : 100)));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: bars.map((b, i) => ({ time: b.time, value: smoothed[i], color: trendColor[i] })),
      plot1: bars.map((b, i) => ({ time: b.time, value: hl2[i] }))
    },
    // fill(p1, p2, smoothed_value, hl2, color.new(trend_color, 80), na)
    fills: [{
      plot1: "plot0",
      plot2: "plot1",
      gradient: { topValue: smoothed.slice(), bottomValue: hl2, topColor: fillColor, bottomColor: fillColor.map(() => null) }
    }],
    markers,
    lines: lines.map((l) => ({ time1: T(l.x1), price1: l.y, time2: T(l.x2), price2: l.y, color: l.color })),
    // a label with an na price is not drawn
    labels: labels.filter((l) => !isNaN(l.y)).map((l) => ({
      time: T(l.x),
      price: l.y,
      text: l.text,
      color: l.color,
      textColor: l.textColor,
      style: l.style,
      ...l.size ? { size: l.size } : {}
    }))
  };
}
var VolumaticVariableIndexDynamicAverage = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolumaticVariableIndexDynamicAverage,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
