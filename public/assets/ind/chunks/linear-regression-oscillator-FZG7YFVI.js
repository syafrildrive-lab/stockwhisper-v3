import {
  foregroundColorOf,
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/linear-regression-oscillator.ts
import {
  ta,
  Series,
  color,
  str,
  array
} from "oakscriptjs";
var defaultInputs = {
  length: 20,
  upper: 1.5,
  lower: -1.5,
  candles: false
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 20 },
  { id: "upper", type: "float", title: "Upper Threshold", defval: 1.5, step: 0.1 },
  { id: "lower", type: "float", title: "Lower Threshold", defval: -1.5, step: 0.1 },
  { id: "candles", type: "bool", title: "Plot Bar Color", defval: false }
];
var COL_UP = "#10cab8";
var COL_DN = "#2962FF";
var NA_COLOR = "#00000000";
var DARK_FG = "#DBDBDB";
var plotConfig = [
  { id: "plot0", title: "Oscillator", color: COL_UP, lineWidth: 1, style: "area" },
  { id: "plot1", title: "Zero Line", color: DARK_FG, lineWidth: 2 },
  { id: "plot2", title: "Upper Threshold", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot3", title: "Lower Threshold", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot4", title: "Lower Bound", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot5", title: "Upper Bound", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot6", title: "Invalidation Level", color: COL_UP, lineWidth: 2, style: "linebr", forceOverlay: true }
];
var metadata = {
  title: "Linear Regression Oscillator [ChartPrime]",
  shortTitle: "Linear Regression Oscillator [ChartPrime]",
  overlay: false
};
var MAX_LABELS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var truthy = (x) => !Number.isNaN(x) && x !== 0;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const length = cfg.length;
  if (length < 1)
    throw new Error("Linear Regression Oscillator: Length must be 1 or more");
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const close = bars.map((b) => b.close);
  const CHART_FG = foregroundColorOf(chart);
  const source = close.slice();
  if (n > 0 && !lastBarConfirmedOf(chart))
    source[n - 1] = n > 1 ? close[n - 2] : NaN;
  const raw = new Array(n);
  for (let bar = 0; bar < n; bar++) {
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumXSquared = 0;
    for (let i = 0; i <= length - 1; i++) {
      const src = bar - i >= 0 ? source[bar - i] : NaN;
      sumX += i;
      sumY += src;
      sumXY += i * src;
      sumXSquared += i * i;
    }
    const m = (length * sumXY - sumX * sumY) / (length * sumXSquared - sumX * sumX);
    const c = (sumY - m * sumX) / length;
    raw[bar] = (m * bar + c) * -1;
  }
  const rawSeries = Series.fromArray(bars, raw);
  const mean = A(ta.sma(rawSeries, 100));
  const dev = A(ta.stdev(rawSeries, 100));
  const lr = raw.map((v, i) => (v - mean[i]) / dev[i]);
  const lrSeries = Series.fromArray(bars, lr);
  const cond1 = A(ta.crossunder(lrSeries, 0)).map((v) => v === 1);
  const cond2 = A(ta.crossover(lrSeries, 0)).map((v) => v === 1);
  const lr2 = lrSeries.offset(2);
  const turnDown = A(ta.crossunder(lrSeries, lr2)).map((v) => v === 1);
  const turnUp = A(ta.crossover(lrSeries, lr2)).map((v) => v === 1);
  const colDn = COL_DN;
  const colUp = COL_UP;
  const fgHalf = String(color.new(CHART_FG, 50));
  const lowest = array.new_float(5, NaN);
  const highest = array.new_float(5, NaN);
  let points = NaN;
  const labels = [];
  const newLabel = (l) => {
    labels.push(l);
    if (labels.length > MAX_LABELS + 5)
      labels.splice(0, labels.length - MAX_LABELS);
  };
  const markers = [];
  const candles = [];
  const barColors = [];
  const plot0 = [];
  const plot1 = [];
  const plot6 = [];
  for (let i = 0; i < n; i++) {
    const { open, high, low, time } = bars[i];
    const v = lr[i];
    const prev = i >= 1 ? lr[i - 1] : NaN;
    const reversionDown = turnDown[i] && gt(v, cfg.upper) ? prev : NaN;
    const reversionUp = turnUp[i] && lt(v, cfg.lower) ? prev : NaN;
    array.push(lowest, low);
    array.push(highest, high);
    if (array.size(lowest) > 5) {
      array.shift(lowest);
      array.shift(highest);
    }
    const prevPoints = points;
    if (cond1[i])
      points = array.max(highest);
    else if (cond2[i])
      points = array.min(lowest);
    const positive = gt(v, 0);
    const col = String(positive ? color.from_gradient(v, 0, 2, NA_COLOR, colUp) : color.from_gradient(v, -2, 0, colDn, NA_COLOR));
    const col1 = String(positive ? color.from_gradient(v, 0, 2, NA_COLOR, fgHalf) : color.from_gradient(v, -2, 0, fgHalf, NA_COLOR));
    const col2 = String(positive ? color.from_gradient(v, 0, 1, NA_COLOR, colUp) : color.from_gradient(v, -1, 0, colDn, NA_COLOR));
    plot0.push({ time, value: Number.isFinite(v) ? v : NaN, color: col });
    plot1.push({ time, value: 0, color: col1 });
    if (i === n - 1) {
      newLabel({ time, price: cfg.upper, text: str.tostring(cfg.upper), style: "diamond", size: "tiny", textColor: CHART_FG, color: colUp });
      newLabel({ time, price: cfg.lower, text: str.tostring(cfg.lower), style: "diamond", size: "tiny", textColor: CHART_FG, color: colDn });
    }
    if (i >= 1) {
      const t1 = bars[i - 1].time;
      const char = (id, price, text, css, size) => {
        markers.push({ time: t1, position: "atPriceMiddle", price, shape: "circle", color: "transparent", text, textColor: css, size, id });
      };
      if (!Number.isNaN(reversionDown))
        char("char0", reversionDown, "\u25C7", colDn, "small");
      if (!Number.isNaN(reversionUp))
        char("char1", reversionUp, "\u25C7", colUp, "small");
      if (cond1[i])
        char("char2", 0, "\u25C6", String(color.new(colDn, 0)), "tiny");
      if (cond2[i])
        char("char3", 0, "\u25C6", String(color.new(colUp, 0)), "tiny");
    }
    if (cond2[i]) {
      newLabel({ time, price: low, text: "\u25B2", style: "label_up", textColor: colUp, size: "large", color: "transparent", forceOverlay: true });
    } else if (cond1[i]) {
      newLabel({ time, price: high, text: "\u25BD", style: "label_down", textColor: colDn, size: "large", color: "transparent", forceOverlay: true });
    }
    if (truthy(reversionUp)) {
      newLabel({ time, price: low, text: "\u25C6\nReversion", style: "label_up", textColor: colUp, size: "normal", color: "transparent", forceOverlay: true });
    } else if (truthy(reversionDown)) {
      newLabel({ time, price: high, text: "Reversion\n\u25C6", style: "label_down", textColor: colDn, size: "normal", color: "transparent", forceOverlay: true });
    }
    const change = points - prevPoints;
    plot6.push({ time, value: !truthy(change) ? points : NaN, color: col2 });
    if (truthy(change)) {
      newLabel({
        time,
        price: prevPoints,
        text: "Invalidation\nLevel",
        style: "label_left",
        textColor: lt(v, 0) ? colUp : colDn,
        size: "small",
        color: "transparent",
        forceOverlay: true
      });
    }
    const candleCol = cfg.candles ? lt(v, 0) ? colDn : colUp : "transparent";
    candles.push({
      time,
      open,
      high,
      low,
      close: close[i],
      color: candleCol,
      borderColor: candleCol,
      wickColor: candleCol,
      forceOverlay: true
    });
    if (cfg.candles)
      barColors.push({ time, color: candleCol });
  }
  const constant = (value) => bars.map((b) => ({ time: b.time, value }));
  const upFill = String(color.new(colUp, 75));
  const dnFill = String(color.new(colDn, 75));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0,
      plot1,
      plot2: constant(cfg.upper),
      plot3: constant(cfg.lower),
      plot4: constant(-4),
      plot5: constant(4),
      plot6
    },
    fills: [
      // fill(p1, p2, 4, upper, na, color.new(col_up, 75))
      {
        plot1: "plot2",
        plot2: "plot5",
        gradient: {
          topValue: bars.map(() => 4),
          bottomValue: bars.map(() => cfg.upper),
          topColor: bars.map(() => null),
          bottomColor: bars.map(() => upFill)
        }
      },
      // fill(p3, p4, lower, -4, color.new(col_dn, 75), na)
      {
        plot1: "plot3",
        plot2: "plot4",
        gradient: {
          topValue: bars.map(() => cfg.lower),
          bottomValue: bars.map(() => -4),
          topColor: bars.map(() => dnFill),
          bottomColor: bars.map(() => null)
        }
      }
    ],
    markers,
    labels,
    plotCandles: { colorCandles: candles },
    barColors
  };
}
var LinearRegressionOscillator = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  LinearRegressionOscillator,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
