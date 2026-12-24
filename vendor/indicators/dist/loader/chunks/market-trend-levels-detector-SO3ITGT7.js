import {
  foregroundColorOf,
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/market-trend-levels-detector.ts
import {
  ta,
  color,
  Series,
  line,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  length1: 12,
  length2: 25,
  extend: false,
  qty: 50,
  col1: "#26ba9f",
  col2: "#6626ba"
};
var inputConfig = [
  { id: "length1", type: "int", title: "Fast", defval: 12, group: "Trend" },
  { id: "length2", type: "int", title: "Slow", defval: 25, group: "Trend" },
  { id: "extend", type: "bool", title: "Extend Lines", defval: false, group: "Levels" },
  { id: "qty", type: "int", title: "Display Last", defval: 50, group: "Levels" },
  { id: "col1", type: "color", title: "", defval: "#26ba9f", inline: "col", group: "Color" },
  { id: "col2", type: "color", title: "", defval: "#6626ba", inline: "col", group: "Color" }
];
var plotConfig = [
  { id: "plot0", title: "Fast EMA", color: "#26ba9f", lineWidth: 1, display: "none" },
  { id: "plot1", title: "Slow EMA", color: "#6626ba", lineWidth: 1, display: "none" }
];
var fillConfig = [{ id: "fill0", plot1: "plot0", plot2: "plot1", title: "Plots Background" }];
var shapeConfig = [
  { id: "shape0", kind: "shape", title: "Signal", style: "xcross", location: "absolute", color: "#DBDBDB", offset: -1 }
];
var drawingKinds = ["line", "label"];
var metadata = {
  title: "Market Trend Levels Detector [BigBeluga]",
  shortTitle: "Market Trend Levels Detector [BigBeluga]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length1, length2, extend, qty, col1, col2 } = cfg;
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const close = Series.fromArray(bars, bars.map((b) => b.close));
  const low = bars.map((b) => b.low);
  const high = bars.map((b) => b.high);
  const ema1 = A(ta.ema(close, length1));
  const ema2 = A(ta.ema(close, length2));
  const diff = ema1.map((v, i) => v - ema2[i]);
  const crossUp = A(ta.crossover(Series.fromArray(bars, ema1), Series.fromArray(bars, ema2))).map((v) => v === 1);
  const crossDn = A(ta.crossunder(Series.fromArray(bars, ema1), Series.fromArray(bars, ema2))).map((v) => v === 1);
  const lowest = A(ta.lowest(Series.fromArray(bars, low), length2));
  const highest = A(ta.highest(Series.fromArray(bars, high), length2));
  const diffS = Series.fromArray(bars, diff);
  const diffHigh = A(ta.highest(diffS, 100));
  const diffLow = A(ta.lowest(diffS, 100));
  const lastConfirmed = lastBarConfirmedOf(chart);
  resetDrawings({ line: 500, label: 50 });
  const linesUp = [];
  const linesDn = [];
  const up = new Array(n).fill(false);
  const dn = new Array(n).fill(false);
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const confirmed = i < n - 1 || lastConfirmed;
    up[i] = crossUp[i] && confirmed;
    dn[i] = crossDn[i] && confirmed;
    if (up[i]) {
      for (let k = 0; k <= length2; k++) {
        if (i - k >= 0 && eq(low[i - k], lowest[i])) {
          const index = i - k;
          linesDn.push(line.new(index, lowest[i], index + 25, lowest[i], "bar_index", "none", col1));
          label.new(index, lowest[i], "\u25CF", "bar_index", "price", col1, "label_up", "#FFFFFF", "tiny");
        }
      }
    }
    if (dn[i]) {
      for (let k = 0; k <= length2; k++) {
        if (i - k >= 0 && eq(high[i - k], highest[i])) {
          const index = i - k;
          linesUp.push(line.new(index, highest[i], index + 25, highest[i], "bar_index", "none", col2));
          label.new(index, highest[i], "\u25CF", "bar_index", "price", col2, "label_down", "#FFFFFF", "tiny");
        }
      }
    }
    if (extend) {
      for (let k = linesUp.length - 1; k >= 0; k--) {
        const l = linesUp[k];
        if (!l)
          continue;
        line.set_x2(l, i);
        if (gt(high[i], line.get_y2(l))) {
          line.set_style(l, "dotted");
          linesUp[k] = null;
        }
      }
      for (let k = linesDn.length - 1; k >= 0; k--) {
        const l = linesDn[k];
        if (!l)
          continue;
        line.set_x2(l, i);
        if (lt(low[i], line.get_y2(l))) {
          line.set_style(l, "dotted");
          linesDn[k] = null;
        }
      }
    }
    const all = line.all();
    if (all.length > qty)
      line.delete(all[0]);
  }
  setDrawingBar(null);
  const c1Faded = String(color.new(col1, 70));
  const c2Faded = String(color.new(col2, 70));
  const fillColors = bars.map((_, i) => {
    const c = gt(ema1[i], ema2[i]) ? color.from_gradient(diff[i], 0, diffHigh[i], c1Faded, col1) : color.from_gradient(diff[i], diffLow[i], 0, col2, c2Faded);
    return c == null ? "transparent" : String(c);
  });
  const fills = [
    { id: "fill0", plot1: "plot0", plot2: "plot1", options: { title: "Plots Background" }, colors: fillColors }
  ];
  const fg = foregroundColorOf(chart);
  const markers = [];
  for (let i = 1; i < n; i++) {
    if ((up[i] || dn[i]) && !isNaN(ema1[i - 1])) {
      markers.push({ id: "shape0", time: bars[i - 1].time, position: "atPriceMiddle", price: ema1[i - 1], shape: "xcross", color: fg });
    }
  }
  const pts = (values, c) => values.map((v, i) => ({ time: bars[i].time, value: v, color: c }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: pts(ema1, col1), plot1: pts(ema2, col2) },
    fills,
    markers,
    ...drawingOutputs(bars)
  };
}
var MarketTrendLevelsDetector = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig,
  shapeConfig,
  drawingKinds
};
export {
  MarketTrendLevelsDetector,
  calculate,
  defaultInputs,
  drawingKinds,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};
