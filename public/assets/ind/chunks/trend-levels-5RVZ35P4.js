import {
  currencyOf,
  foregroundColorOf,
  symbolTypeOf,
  tickerOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/trend-levels.ts
import { ta, str, color, callsite, Series } from "oakscriptjs";
var defaultInputs = {
  length: 30,
  upColor: "#00E676",
  downColor: "#E040FB"
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 30 },
  { id: "upColor", type: "color", title: "Up Color", defval: "#00E676" },
  { id: "downColor", type: "color", title: "Down Color", defval: "#E040FB" }
];
var plotConfig = [
  { id: "plot0", title: "Low Level", color: "#E040FB", lineWidth: 1, style: "linebr" },
  { id: "plot1", title: "High Level", color: "#00E676", lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "Mid Level", color: "#787B86", lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "Trend Levels [ChartPrime]",
  shortTitle: "Trend Levels [ChartPrime]",
  overlay: true
};
var MAX_LABELS = 500;
var GRAY = "#787B86";
var LABEL_TEXT = "#363A45";
var EPS = 1e-10;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const upCol = cfg.upColor;
  const dnCol = cfg.downColor;
  const highest = ta.highest(Series.fromArray(bars, bars.map((b) => b.high)), cfg.length).toArray();
  const lowest = ta.lowest(Series.fromArray(bars, bars.map((b) => b.low)), cfg.length).toArray();
  const highestSince = callsite.highest();
  const lowestSince = callsite.lowest();
  let labels = [];
  const newLabel = (l) => {
    labels.push(l);
    if (labels.length > MAX_LABELS + 5) {
      let excess = labels.length - MAX_LABELS;
      labels = labels.filter((o) => o.held || excess-- <= 0);
    }
    return l;
  };
  const remove = (l) => {
    if (l !== null)
      labels = labels.filter((o) => o !== l);
  };
  let count = 0;
  let trend = null;
  let countUp = NaN;
  let countDn = NaN;
  let l1 = NaN;
  let h1 = NaN;
  let m1 = NaN;
  let levelLabels = [null, null, null];
  let levelLines = [];
  let delta = NaN;
  const plot0 = [];
  const plot1 = [];
  const plot2 = [];
  const candles = [];
  const h1Arr = [];
  const m1Arr = [];
  const l1Arr = [];
  let lastColor = null;
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const before = trend;
    if (eq(highest[i] ?? NaN, b.high))
      trend = true;
    if (eq(lowest[i] ?? NaN, b.low))
      trend = false;
    count += 1;
    const previous = levelLabels;
    const text = (v) => str.tostring(v, "#.#");
    const lower = newLabel({ x: i + 10, y: l1, text: text(l1), color: dnCol, style: "label_left", held: true });
    if (previous[0])
      previous[0].held = false;
    const upper = newLabel({ x: i + 10, y: h1, text: text(h1), color: upCol, style: "label_left", held: true });
    if (previous[1])
      previous[1].held = false;
    const mid = newLabel({ x: i + 10, y: m1, text: text(m1), color: GRAY, style: "label_left", held: true });
    if (previous[2])
      previous[2].held = false;
    previous.forEach(remove);
    levelLabels = [lower, upper, mid];
    levelLines = [
      { x1: i, x2: i + 10, y: h1, color: upCol, dashed: false },
      { x1: i, x2: i + 10, y: m1, color: GRAY, dashed: true },
      { x1: i, x2: i + 10, y: l1, color: dnCol, dashed: false }
    ];
    if (before !== null && trend !== before) {
      levelLabels.forEach(remove);
      levelLabels = [null, null, null];
      levelLines = [];
      count = 1;
      countUp = 0;
      countDn = 0;
    }
    h1 = highestSince(b.high, count);
    l1 = lowestSince(b.low, count);
    m1 = (h1 + l1) / 2;
    if (count === 1) {
      h1 = NaN;
      l1 = NaN;
      m1 = NaN;
    }
    if (gt(b.close, m1))
      countUp += 1;
    if (lt(b.close, m1))
      countDn += 1;
    delta = (countUp - countDn) / (countUp + countDn) * 100;
    if (trend === true && before !== true) {
      newLabel({ x: i, y: b.low, text: "\u21D7", color: upCol, style: "label_upper_right", held: false });
    }
    if (before === true && trend === false) {
      newLabel({ x: i, y: b.high, text: "\u21D8", color: dnCol, style: "label_lower_right", held: false });
    }
    const css = isNaN(delta) ? null : String(color.from_gradient(delta, -50, 50, dnCol, upCol));
    lastColor = css;
    const paint = css ?? "transparent";
    candles.push({ time: b.time, open: b.open, high: b.high, low: b.low, close: b.close, color: paint, wickColor: paint, borderColor: paint });
    plot0.push({ time: b.time, value: l1, color: dnCol });
    plot1.push({ time: b.time, value: h1, color: upCol });
    plot2.push({ time: b.time, value: m1, color: i % 3 === 0 ? GRAY : "transparent" });
    h1Arr.push(h1);
    m1Arr.push(m1);
    l1Arr.push(l1);
  }
  const interval = barInterval(bars);
  const tables = [];
  if (n > 0) {
    const fg = foregroundColorOf(chart);
    const type = symbolTypeOf(chart);
    const ticker = tickerOf(chart);
    const currency = currencyOf(chart);
    const base = (type === "crypto" || type === "forex") && ticker.endsWith(currency) ? ticker.slice(0, ticker.length - currency.length) : "";
    const valueColor = lastColor ?? "transparent";
    tables.push({
      position: "top_right",
      columns: 10,
      rows: 10,
      cells: [
        { column: 0, row: 0, text: "Symbol: ", textColor: fg, textSize: "auto" },
        { column: 1, row: 0, text: base, textColor: valueColor, textSize: "auto" },
        { column: 0, row: 1, text: "Trend: ", textColor: fg, textSize: "auto" },
        { column: 1, row: 1, text: str.tostring(delta, "percent"), textColor: valueColor, textSize: "auto" }
      ]
    });
  }
  const upFill = String(color.new(upCol, 90));
  const dnFill = String(color.new(dnCol, 90));
  const constant = (v) => new Array(n).fill(v);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1, plot2 },
    fills: [
      // fill(pm, ph, h1, m1, color.new(up_col, 90), na)
      {
        plot1: "plot2",
        plot2: "plot1",
        options: { title: "Plots Background" },
        gradient: { topValue: h1Arr, bottomValue: m1Arr, topColor: constant(upFill), bottomColor: constant(null) }
      },
      // fill(pm, pl, m1, l1, na, color.new(dn_col, 90))
      {
        plot1: "plot2",
        plot2: "plot0",
        options: { title: "Plots Background" },
        gradient: { topValue: m1Arr, bottomValue: l1Arr, topColor: constant(null), bottomColor: constant(dnFill) }
      }
    ],
    plotCandles: { candles },
    // an object with an na coordinate is not drawn
    lines: levelLines.filter((l) => !isNaN(l.y)).map((l) => ({
      time1: barTime(bars, l.x1, interval),
      price1: l.y,
      time2: barTime(bars, l.x2, interval),
      price2: l.y,
      color: l.color,
      ...l.dashed ? { style: "dashed" } : {}
    })),
    labels: labels.filter((l) => !isNaN(l.y)).map((l) => ({
      time: barTime(bars, l.x, interval),
      price: l.y,
      text: l.text,
      color: l.color,
      textColor: LABEL_TEXT,
      style: l.style
    })),
    tables
  };
}
var TrendLevels = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TrendLevels,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
