import {
  lastBarConfirmedOf,
  mintickOf
} from "./chunk-H55OUSQC.js";

// src/community/trend-channels-with-liquidity-breaks.ts
import { ta, math, color, Series } from "oakscriptjs";
var defaultInputs = {
  length: 8,
  show: true,
  wait: true,
  extend: false,
  enableLiquid: false,
  topColor: "rgb(51, 124, 79)",
  centerColor: "#787B86",
  bottomColor: "rgb(165, 45, 45)"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 8 },
  { id: "show", type: "bool", title: "Show Last Channel", defval: true },
  { id: "wait", type: "bool", title: "Wait for Break", defval: true },
  { id: "extend", type: "bool", title: "Extend Line", defval: false },
  { id: "enableLiquid", type: "bool", title: "Volume BG", defval: false },
  { id: "topColor", type: "color", title: "Colors", defval: "rgb(51, 124, 79)", inline: "Colors" },
  { id: "centerColor", type: "color", title: "", defval: "#787B86", inline: "Colors" },
  { id: "bottomColor", type: "color", title: "", defval: "rgb(165, 45, 45)", inline: "Colors" }
];
var plotConfig = [];
var metadata = {
  title: "Trend Channels With Liquidity Breaks [ChartPrime]",
  shortTitle: "Trend Channels [ChartPrime]",
  overlay: true
};
var NO_COLOR = "rgba(54, 58, 69, 0)";
var SILVER = "#B2B5BE";
var BLUE = "#2962FF";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
var nz = (x) => Number.isFinite(x) ? x : 0;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const length = Math.trunc(cfg.length);
  const mintick = mintickOf(chart);
  const lastConfirmed = lastBarConfirmedOf(chart);
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const round = (x) => isNaN(x) ? NaN : math.round_to_mintick(x, mintick);
  const ph = A(ta.pivothigh(new Series(bars, (b) => b.high), length, length));
  const pl = A(ta.pivotlow(new Series(bars, (b) => b.low), length, length));
  const atr10 = A(ta.atr(bars, 10));
  const atr20 = A(ta.atr(bars, 20));
  const wma = ta.wma(new Series(bars, (b) => b.volume ?? NaN), 21);
  const wmaArr = A(wma);
  const lowest = A(ta.lowest(wma, 100));
  const highest = A(ta.highest(wma, 100));
  const vol = wmaArr.map((v, i) => Math.max(Math.min(100, (v - lowest[i]) / (highest[i] - lowest[i]) * 100), 0));
  const rank = A(ta.percentile_nearest_rank(Series.fromArray(bars, vol), 75, 100));
  const average = () => {
    let sum = NaN;
    let count = NaN;
    return (source) => {
      count = nz(count) + 1;
      sum = nz(sum) + source;
      return sum / count;
    };
  };
  const avgOf = average();
  const avgRankOf = average();
  const newLine = (dashed = false) => ({ x1: NaN, y1: NaN, x2: NaN, y2: NaN, color: dashed ? null : NO_COLOR, dashed });
  const newChannel = () => {
    const c = {
      top: newLine(),
      bottom: newLine(),
      topZone: newLine(),
      bottomZone: newLine(),
      topZoneMid: newLine(),
      bottomZoneMid: newLine(),
      center: newLine(true)
    };
    c.top.color = null;
    c.bottom.color = null;
    return c;
  };
  const all = (c) => [c.top, c.bottom, c.topZone, c.bottomZone, c.topZoneMid, c.bottomZoneMid, c.center];
  const down = newChannel();
  const up = newChannel();
  const downLabel = { x: NaN, y: NaN, text: "", color: BLUE, style: "label_down" };
  const upLabel = { x: NaN, y: NaN, text: "", color: BLUE, style: "label_up" };
  const topFill = String(color.new(cfg.topColor, 20));
  const bottomFill = String(color.new(cfg.bottomColor, 20));
  const topZoneFill = String(color.new(cfg.topColor, 80));
  const bottomZoneFill = String(color.new(cfg.bottomColor, 80));
  const fillsOf = (c) => [
    { line1: c.top, line2: c.topZoneMid, color: topFill },
    { line1: c.bottom, line2: c.bottomZoneMid, color: bottomFill },
    { line1: c.topZoneMid, line2: c.topZone, color: topZoneFill },
    { line1: c.bottomZoneMid, line2: c.bottomZone, color: bottomZoneFill }
  ];
  const downFills = fillsOf(down);
  const upFills = fillsOf(up);
  const setXy1 = (l, x, y) => {
    l.x1 = x;
    l.y1 = y;
  };
  const setXy2 = (l, x, y) => {
    l.x2 = x;
    l.y2 = y;
  };
  const priceAt = (l, x) => l.y1 + (l.y2 - l.y1) * (x - l.x1) / (l.x2 - l.x1);
  const blank = (c, label) => {
    for (const l of all(c)) {
      setXy1(l, NaN, NaN);
      setXy2(l, NaN, NaN);
    }
    label.text = "";
    label.color = NO_COLOR;
  };
  let prevPivotHigh = NaN;
  let prevPivotHighIndex = NaN;
  let lastPivotHigh = NaN;
  let lastPivotHighIndex = NaN;
  let prevPivotLow = NaN;
  let prevPivotLowIndex = NaN;
  let lastPivotLow = NaN;
  let lastPivotLowIndex = NaN;
  let downDydx = 0;
  let upDydx = 0;
  let downCount = 0;
  let upCount = 0;
  let downAngle = 0;
  let upAngle = 0;
  const atan2 = (angle, y, x) => {
    if (gt(x, 0))
      return Math.atan(y / x);
    if (lt(x, 0) && ge(y, 0))
      return Math.atan(y / x) + Math.PI;
    if (lt(x, 0) && lt(y, 0))
      return Math.atan(y / x) - Math.PI;
    if (eq(x, 0) && gt(y, 0))
      return Math.PI / 2;
    if (eq(x, 0) && lt(y, 0))
      return -Math.PI / 2;
    return angle;
  };
  for (let i = 0; i < n; i++) {
    const { high, low } = bars[i];
    const confirmed = i < n - 1 || lastConfirmed;
    const prevPivotHighBefore = prevPivotHigh;
    const prevPivotLowBefore = prevPivotLow;
    if (!isNaN(ph[i])) {
      prevPivotHigh = lastPivotHigh;
      prevPivotHighIndex = lastPivotHighIndex;
      lastPivotHigh = ph[i];
      lastPivotHighIndex = i;
    }
    if (!isNaN(pl[i])) {
      prevPivotLow = lastPivotLow;
      prevPivotLowIndex = lastPivotLowIndex;
      lastPivotLow = pl[i];
      lastPivotLowIndex = i;
    }
    const volumeScore = vol[i];
    downFills[0].color = topFill;
    downFills[1].color = bottomFill;
    downFills[2].color = topZoneFill;
    downFills[3].color = bottomZoneFill;
    upFills[0].color = topFill;
    upFills[1].color = bottomFill;
    upFills[2].color = topZoneFill;
    upFills[3].color = bottomZoneFill;
    const offset = atr10[i] * 6;
    downAngle = atan2(downAngle, lastPivotHigh - prevPivotHigh, lastPivotHighIndex - prevPivotHighIndex);
    if (!isNaN(prevPivotHigh) && !isNaN(lastPivotHigh) && ne(prevPivotHigh, prevPivotHighBefore) && le(downAngle, 0) && downCount === 0 && (cfg.wait ? upCount !== 1 : true) && confirmed) {
      downCount = 1;
      const x1 = prevPivotHighIndex - length;
      const x2 = lastPivotHighIndex - length;
      const p = prevPivotHigh;
      const l = lastPivotHigh;
      setXy1(down.top, x1, round(p + offset / 7));
      setXy2(down.top, x2, round(l + offset / 7));
      down.top.color = cfg.topColor;
      setXy1(down.topZone, x1, round(p - offset / 7));
      setXy2(down.topZone, x2, round(l - offset / 7));
      setXy1(down.topZoneMid, x1, p);
      setXy2(down.topZoneMid, x2, l);
      downDydx = (l - p) / (lastPivotHighIndex - prevPivotHighIndex);
      setXy1(down.bottom, x1, round(p - offset - offset / 7));
      setXy2(down.bottom, x2, round(l - offset - offset / 7));
      down.bottom.color = cfg.bottomColor;
      setXy1(down.bottomZone, x1, round(p - offset + offset / 7));
      setXy2(down.bottomZone, x2, round(l - offset + offset / 7));
      setXy1(down.bottomZoneMid, x1, round(p - offset));
      setXy2(down.bottomZoneMid, x2, round(l - offset));
      setXy1(down.center, x1, round((p + p - offset) / 2));
      setXy2(down.center, x2, round((l + l - offset) / 2));
      down.center.color = cfg.centerColor;
      downLabel.text = "";
      downLabel.color = NO_COLOR;
      if (!cfg.show)
        blank(up, upLabel);
    }
    upAngle = atan2(upAngle, lastPivotLow - prevPivotLow, lastPivotLowIndex - prevPivotLowIndex);
    if (!isNaN(prevPivotLow) && !isNaN(lastPivotLow) && ne(prevPivotLow, prevPivotLowBefore) && ge(upAngle, 0) && upCount === 0 && (cfg.wait ? downCount !== 1 : true) && confirmed) {
      upCount = 1;
      const x1 = prevPivotLowIndex - length;
      const x2 = lastPivotLowIndex - length;
      const p = prevPivotLow;
      const l = lastPivotLow;
      setXy1(up.top, x1, round(p + offset + offset / 7));
      setXy2(up.top, x2, round(l + offset + offset / 7));
      up.top.color = cfg.topColor;
      setXy1(up.topZone, x1, round(p + offset - offset / 7));
      setXy2(up.topZone, x2, round(l + offset - offset / 7));
      setXy1(up.topZoneMid, x1, round(p + offset));
      setXy2(up.topZoneMid, x2, round(l + offset));
      setXy1(up.bottom, x1, round(p - offset / 7));
      setXy2(up.bottom, x2, round(l - offset / 7));
      up.bottom.color = cfg.bottomColor;
      setXy1(up.bottomZone, x1, round(p + offset / 7));
      setXy2(up.bottomZone, x2, round(l + offset / 7));
      setXy1(up.bottomZoneMid, x1, round(p));
      setXy2(up.bottomZoneMid, x2, round(l));
      upDydx = (l - p) / (lastPivotLowIndex - prevPivotLowIndex);
      setXy1(up.center, x1, round((p + p + offset) / 2));
      setXy2(up.center, x2, round((l + l + offset) / 2));
      up.center.color = cfg.centerColor;
      upLabel.text = "";
      upLabel.color = NO_COLOR;
      if (!cfg.show)
        blank(down, downLabel);
    }
    const avg = avgOf(vol[i]);
    const avgRank = avgRankOf(rank[i]);
    const liquidityScore = lt(vol[i], avg) ? "LV" : gt(vol[i], avg) && lt(vol[i], avgRank) ? "MV" : "HV";
    const volumeColorHigh = String(color.new(cfg.topColor, 60 + (100 - volumeScore) / 5));
    const volumeColorLow = String(color.new(cfg.bottomColor, 60 + (100 - volumeScore) / 5));
    const atr = atr20[i] / 1.5;
    const follow = (c, fills, dydx, label, needsClosedBar) => {
      if (cfg.enableLiquid) {
        fills[2].color = volumeColorHigh;
        fills[3].color = volumeColorLow;
      }
      if (!cfg.extend) {
        for (const l of all(c))
          l.y2 += dydx;
        for (const l of all(c))
          l.x2 = i;
      }
      let broken = false;
      if (gt(low, priceAt(c.top, i)) && (!needsClosedBar || confirmed)) {
        broken = true;
        label.text = liquidityScore;
        label.color = cfg.topColor;
        label.style = "label_up";
        label.x = i;
        label.y = c.top.y2 - atr;
      }
      if (lt(high, priceAt(c.bottom, i)) && (!needsClosedBar || confirmed)) {
        broken = true;
        label.text = liquidityScore;
        label.color = cfg.bottomColor;
        label.style = "label_down";
        label.x = i;
        label.y = c.bottom.y2 + atr;
      }
      return broken;
    };
    if (downCount === 1 && follow(down, downFills, downDydx, downLabel, false))
      downCount = 0;
    if (upCount === 1 && follow(up, upFills, upDydx, upLabel, true))
      upCount = 0;
  }
  const drawn = (l) => ![l.x1, l.y1, l.x2, l.y2].some((v) => isNaN(v));
  const toLine = (l) => ({
    time1: bars[l.x1].time,
    price1: l.y1,
    time2: bars[l.x2].time,
    price2: l.y2,
    color: l.color ?? "transparent",
    width: 2,
    ...l.dashed ? { style: "dashed" } : {},
    ...cfg.extend ? { extend: "right" } : {}
  });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: [...all(down), ...all(up)].filter(drawn).map(toLine),
    linefills: [...downFills, ...upFills].filter((f) => drawn(f.line1) && drawn(f.line2)).map((f) => ({ line1: toLine(f.line1), line2: toLine(f.line2), color: f.color })),
    labels: [downLabel, upLabel].filter((l) => !isNaN(l.x) && !isNaN(l.y)).map((l) => ({
      time: bars[l.x].time,
      price: l.y,
      text: l.text,
      color: l.color,
      textColor: SILVER,
      style: l.style
    }))
  };
}
var TrendChannelsWithLiquidityBreaks = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TrendChannelsWithLiquidityBreaks,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
