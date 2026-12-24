import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/donalt-smart-money-toolkit.ts
import { ta, Series } from "oakscriptjs";
var defaultInputs = {
  displayLvl: true,
  length: 20,
  style1: "Solid",
  up: "rgba(35, 184, 80, 0.7)",
  dn: "rgba(255, 82, 82, 0.7)",
  displayOb: false,
  colBull: "rgba(20, 190, 147, 0.3)",
  colBear: "rgba(194, 25, 25, 0.3)",
  displayTren: false,
  period: 10,
  style2: "Solid",
  extend: 10,
  lineCol1: "#1bd663",
  lineCol2: "#d61b7f"
};
var inputConfig = [
  { id: "displayLvl", type: "bool", title: "", defval: true, group: "Levels", inline: "1" },
  { id: "length", type: "int", title: "Period", defval: 20, group: "Levels", inline: "1" },
  { id: "style1", type: "string", title: "", defval: "Solid", options: ["Solid", "Dashed"], group: "Levels", inline: "1" },
  { id: "up", type: "color", title: "", defval: "rgba(35, 184, 80, 0.7)", group: "Levels", inline: "1" },
  { id: "dn", type: "color", title: "", defval: "rgba(255, 82, 82, 0.7)", group: "Levels", inline: "1" },
  { id: "displayOb", type: "bool", title: "", defval: false, group: "OrderBlocks", inline: "2" },
  { id: "colBull", type: "color", title: "", defval: "rgba(20, 190, 147, 0.3)", group: "OrderBlocks", inline: "2" },
  { id: "colBear", type: "color", title: "", defval: "rgba(194, 25, 25, 0.3)", group: "OrderBlocks", inline: "2" },
  { id: "displayTren", type: "bool", title: "", defval: false, group: "TrendLine", inline: "3" },
  { id: "period", type: "int", title: "Period", defval: 10, group: "TrendLine", inline: "3" },
  { id: "style2", type: "string", title: "", defval: "Solid", options: ["Solid", "Dashed"], group: "TrendLine", inline: "3" },
  { id: "extend", type: "int", title: "Extend", defval: 10, group: "TrendLine", inline: "3" },
  { id: "lineCol1", type: "color", title: "", defval: "#1bd663", group: "TrendLine", inline: "4" },
  { id: "lineCol2", type: "color", title: "", defval: "#d61b7f", group: "TrendLine", inline: "4" }
];
var plotConfig = [];
var metadata = {
  title: "DonAlt Toolkit [BigBeluga]",
  shortTitle: "DonAlt Toolkit [BigBeluga]",
  overlay: true
};
var MAX_LINES = 500;
var MAX_BOXES = 100;
var LOOKBACK = 400;
var FILTER = 20;
var BOX_AMOUNT = 20;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const length = Math.trunc(cfg.length);
  const period = Math.trunc(cfg.period);
  const fg = foregroundColorOf(chart);
  const ms = n > 0 && bars[0].time >= 1e12;
  const timeMs = (i) => ms ? bars[i].time : bars[i].time * 1e3;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const range = bars.map((b) => b.high - b.low);
  const rangeSeries = Series.fromArray(bars, range);
  const ph = A(ta.pivothigh(new Series(bars, (b) => b.open), length, length));
  const pl = A(ta.pivotlow(new Series(bars, (b) => b.close), length, length));
  const lowest = A(ta.lowest(rangeSeries, 200));
  const highest = A(ta.highest(rangeSeries, 200));
  const nVolatility = range.map((r, i) => (r - lowest[i]) / (highest[i] - lowest[i]) * 100);
  const volatility = A(ta.sma(rangeSeries, 200));
  const bodyHigh = bars.map((b) => gt(b.close, b.open) ? b.close : b.open);
  const bodyLow = bars.map((b) => gt(b.close, b.open) ? b.open : b.close);
  const atr = A(ta.atr(bars, 200)).map((v) => v * 0.5);
  const PH = A(ta.pivothigh(new Series(bars, (b) => b.high), period, period));
  const PL = A(ta.pivotlow(new Series(bars, (b) => b.low), period, period));
  const lineRegistry = [];
  const boxRegistry = [];
  const limit = (list, max) => {
    if (list.length <= max + 5)
      return;
    for (const o of list.splice(0, list.length - max))
      o.deleted = true;
  };
  const newLine = (l) => {
    const o = { ...l, extendRight: false, deleted: false };
    lineRegistry.push(o);
    limit(lineRegistry, MAX_LINES);
    return o;
  };
  const deleteLine = (l) => {
    if (!l || l.deleted)
      return;
    l.deleted = true;
    lineRegistry.splice(lineRegistry.indexOf(l), 1);
  };
  const newBox = (b) => {
    const o = { ...b, deleted: false };
    boxRegistry.push(o);
    limit(boxRegistry, MAX_BOXES);
    return o;
  };
  const deleteBox = (b) => {
    if (b.deleted)
      return;
    b.deleted = true;
    boxRegistry.splice(boxRegistry.indexOf(b), 1);
  };
  const topOf = (b) => b && !b.deleted ? b.top : NaN;
  const bottomOf = (b) => b && !b.deleted ? b.bottom : NaN;
  const lines = new Array(10).fill(null);
  const trendLines = new Array(5).fill(null);
  const orderBlocks = (bullish, first2) => {
    const boxes1 = new Array(BOX_AMOUNT).fill(null);
    const candle = (i) => {
      if (i < first2)
        return false;
      const b = bars[i];
      return bullish ? lt(b.close, b.open) : gt(b.close, b.open);
    };
    const srcL = (i) => i < first2 ? NaN : bullish ? bars[i].close : bars[i].open;
    const srcH = (i) => i < first2 ? NaN : bullish ? bars[i].open : bars[i].close;
    const clear = (b) => {
      const at = boxes1.indexOf(b);
      if (boxes1.length > 0)
        boxes1[at < 0 ? boxes1.length - 1 : at] = null;
    };
    return (i, gap) => {
      const b = bars[i];
      if (gap) {
        const index = candle(i - 1) ? 1 : candle(i - 2) ? 2 : candle(i - 3) ? 3 : candle(i - 4) ? 4 : 2;
        boxes1.push(newBox({
          left: i - index,
          top: srcH(i - index),
          right: n - 1,
          bottom: srcL(i - index),
          zone: false,
          bg: bullish ? cfg.colBull : cfg.colBear
        }));
      }
      for (let a = 0; a < boxes1.length; a++) {
        const id = boxes1[a];
        if (!id)
          continue;
        if (!id.deleted)
          id.right = i + 25;
        if (bullish ? lt(b.high, bottomOf(id)) : gt(b.low, topOf(id))) {
          deleteBox(id);
          clear(id);
        }
        for (let c = 0; c < boxes1.length; c++) {
          const top1 = topOf(boxes1[c]);
          const top = topOf(id);
          const bottom = bottomOf(id);
          if (lt(top1, top) && gt(top1, bottom)) {
            deleteBox(id);
            clear(id);
          }
          if (lt(top - bottom, atr[i] * 0.5)) {
            deleteBox(id);
            clear(id);
          }
        }
      }
      if (boxes1.length >= BOX_AMOUNT) {
        const old = boxes1.shift();
        if (old)
          deleteBox(old);
      }
    };
  };
  const trendLine = (lineSlope) => {
    let src = 0;
    let TIME = 1;
    let prevSrc = NaN;
    let prevTIME = NaN;
    return (i, pivot) => {
      if (!isNaN(pivot)) {
        const barTimeGap = i > 0 ? timeMs(i) - timeMs(i - 1) : NaN;
        src = pivot;
        TIME = i >= period ? timeMs(i - period) : NaN;
        const yStart = prevSrc;
        const start = prevTIME;
        const slope = (src - yStart) / (TIME - start);
        const extend = barTimeGap * cfg.extend * 2;
        const end = TIME + extend;
        const yEnd = src + extend * slope;
        const falling = lt(slope * timeMs(i), 0);
        const css = falling ? lineSlope ? null : cfg.lineCol1 : lineSlope ? cfg.lineCol2 : null;
        if (css !== null) {
          trendLines.push(newLine({
            x1: start,
            y1: yStart,
            x2: end,
            y2: yEnd,
            byTime: true,
            color: css,
            dashed: cfg.style2 === "Dashed",
            forceOverlay: false
          }));
        }
      }
      prevSrc = src;
      prevTIME = TIME;
    };
  };
  const first = Math.max(0, n - LOOKBACK);
  const bullBlocks = orderBlocks(true, first);
  const bearBlocks = orderBlocks(false, first);
  const highTrend = trendLine(false);
  const lowTrend = trendLine(true);
  const levelDashed = cfg.style1 === "Dashed";
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const allow = n - 1 - i < LOOKBACK;
    const zones = [];
    if (allow && cfg.displayLvl) {
      const k = i - length;
      const level = (y, width, css, forceOverlay) => {
        if (!gt(nVolatility[k], FILTER))
          return;
        lines.push(newLine({ x1: k, y1: y, x2: k, y2: y, byTime: false, color: css, dashed: levelDashed, forceOverlay }));
        zones.push(newBox({ left: k, top: y + volatility[i] * width, right: k, bottom: y - volatility[i] * width, zone: true, bg: "transparent" }));
      };
      if (!isNaN(ph[i]) && k >= 0)
        level(bodyHigh[k], 2.5, cfg.up, true);
      if (!isNaN(pl[i]) && k >= 0)
        level(bodyLow[k], 1.5, cfg.dn, false);
    }
    for (const id of lines) {
      if (!id || id.deleted)
        continue;
      id.color = gt(b.close, id.y1) ? cfg.up : cfg.dn;
      if (id.x1 !== id.x2)
        id.extendRight = true;
    }
    for (const zone of zones) {
      for (const id of lines) {
        if (!id || id.deleted)
          continue;
        if (gt(id.y2, bottomOf(zone)) && lt(id.y2, topOf(zone)))
          id.x2 = i + 500;
      }
    }
    if (lines.length >= 15)
      deleteLine(lines.shift() ?? null);
    newLine({ x1: NaN, y1: NaN, x2: NaN, y2: NaN, byTime: false, color: "#2962FF", dashed: false, forceOverlay: false });
    if (cfg.displayOb && allow) {
      const h2 = i >= 2 ? bars[i - 2].high : NaN;
      const l2 = i >= 2 ? bars[i - 2].low : NaN;
      const h1 = i >= 1 ? bars[i - 1].high : NaN;
      const l1 = i >= 1 ? bars[i - 1].low : NaN;
      let bearCandles = false;
      let bullCandles = false;
      for (let k = 0; k <= 4 && i - k >= 0; k++) {
        bearCandles = bearCandles || lt(bars[i - k].close, bars[i - k].open);
        bullCandles = bullCandles || gt(bars[i - k].close, bars[i - k].open);
      }
      const isBullGap = lt(h2, b.low) && lt(h2, h1) && lt(l2, b.low) && gt(b.low - h2, atr[i] * 0.5) && bearCandles;
      const isBearGap = gt(l2, b.high) && gt(l2, l1) && gt(h2, b.high) && gt(l2 - b.high, atr[i] * 0.5) && bullCandles;
      bullBlocks(i, isBullGap);
      bearBlocks(i, isBearGap);
    }
    if (cfg.displayTren && allow) {
      highTrend(i, PH[i]);
      lowTrend(i, PL[i]);
    }
    if (trendLines.length > 1)
      deleteLine(trendLines.shift() ?? null);
  }
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const fromMs = (t) => ms ? t : t / 1e3;
  const drawn = (...v) => v.every((x) => !isNaN(x));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    // a line or a box with an na coordinate is not drawn
    lines: lineRegistry.filter((l) => drawn(l.x1, l.y1, l.x2, l.y2)).map((l) => ({
      time1: l.byTime ? fromMs(l.x1) : T(l.x1),
      price1: l.y1,
      time2: l.byTime ? fromMs(l.x2) : T(l.x2),
      price2: l.y2,
      color: l.color,
      ...l.dashed ? { style: "dashed" } : {},
      ...l.extendRight ? { extend: "right" } : {},
      ...l.forceOverlay ? { forceOverlay: true } : {}
    })),
    boxes: boxRegistry.filter((b) => drawn(b.left, b.top, b.right, b.bottom)).map((b) => b.zone ? { time1: T(b.left), price1: b.top, time2: T(b.right), price2: b.bottom, bgColor: "transparent", borderWidth: 0 } : {
      time1: T(b.left),
      price1: b.top,
      time2: T(b.right),
      price2: b.bottom,
      bgColor: b.bg,
      borderColor: fg,
      borderWidth: 1,
      textSize: "small",
      textColor: fg,
      textHAlign: "right"
    })
  };
}
var DonaltSmartMoneyToolkit = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  DonaltSmartMoneyToolkit,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
