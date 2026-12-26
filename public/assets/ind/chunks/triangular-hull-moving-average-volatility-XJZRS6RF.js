import {
  backgroundColorOf,
  foregroundColorOf
} from "./chunk-H55OUSQC.js";

// src/community/triangular-hull-moving-average-volatility.ts
import {
  ta,
  Series,
  getSourceSeries,
  color,
  str
} from "oakscriptjs";
var defaultInputs = {
  len: 40,
  source: "close",
  volat: true,
  lenVol: 15,
  colorUp: "#16e5a0",
  colorDn: "#741ddd"
};
var inputConfig = [
  { id: "len", type: "int", title: "Length", defval: 40 },
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "volat", type: "bool", title: "Volatility", defval: true, inline: "vola" },
  { id: "lenVol", type: "int", title: "", defval: 15, inline: "vola" },
  { id: "colorUp", type: "color", title: "", defval: "#16e5a0", inline: "colors" },
  { id: "colorDn", type: "color", title: "", defval: "#741ddd", inline: "colors" }
];
var plotConfig = [];
var plotCandleConfig = [{ id: "candle", title: "" }];
var shapeConfig = [
  { id: "shape0", kind: "shape", title: "Up", style: "triangleup", location: "absolute", color: "#2962ff", size: "small", forceOverlay: true },
  { id: "shape1", kind: "shape", title: "Up", style: "triangleup", location: "absolute", color: "#2962ff", size: "tiny", forceOverlay: true },
  { id: "shape2", kind: "shape", title: "Dn", style: "triangledown", location: "absolute", color: "#2962ff", size: "small", forceOverlay: true },
  { id: "shape3", kind: "shape", title: "Dn", style: "triangledown", location: "absolute", color: "#2962ff", size: "tiny", forceOverlay: true }
];
var drawingKinds = ["table"];
var metadata = {
  title: "Triangular Hull Moving Average + Volatility [BigBeluga]",
  shortTitle: "THMA + Volatility [BigBeluga]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var UP = "\u{1F881}";
var DN = "\u{1F883}";
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const fg = foregroundColorOf(chart);
  const bg = backgroundColorOf(chart);
  const volatility = A(ta.hma(new Series(bars, (b) => b.high - b.low), cfg.lenVol));
  const vv = A(ta.percentile_nearest_rank(Series.fromArray(bars, volatility), 1e3, 100));
  const src = getSourceSeries(bars, cfg.source);
  const w3 = A(ta.wma(src, cfg.len / 3));
  const w2 = A(ta.wma(src, cfg.len / 2));
  const w1 = A(ta.wma(src, cfg.len));
  const inner = w3.map((v, i) => v * 3 - w2[i] - w1[i]);
  const thma = A(ta.wma(Series.fromArray(bars, inner), cfg.len));
  const thma1 = thma.map((_, i) => i >= 2 ? thma[i - 2] : NaN);
  const thmaS = Series.fromArray(bars, thma);
  const thma1S = Series.fromArray(bars, thma1);
  const up = ta.crossover(thmaS, thma1S).toArray().map(Boolean);
  const dn = ta.crossunder(thmaS, thma1S).toArray().map(Boolean);
  const atr = A(ta.atr(bars, 200));
  const markers = [];
  const candles = [];
  let trend = "";
  for (let i = 0; i < n; i++) {
    const t = bars[i].time;
    if (up[i])
      trend = UP;
    else if (dn[i])
      trend = DN;
    const c = gt(thma[i], thma1[i]) ? cfg.colorUp : cfg.colorDn;
    const fin = (v) => Number.isFinite(v) ? v : NaN;
    candles.push({
      time: t,
      open: fin(thma[i]),
      high: fin(thma[i] + volatility[i]),
      low: fin(thma1[i] - volatility[i]),
      close: fin(thma1[i]),
      color: String(color.new(c, cfg.volat ? 40 : 0)),
      wickColor: String(color.new(c, cfg.volat ? 40 : 100)),
      borderColor: String(color.new(c, 0))
    });
    if (up[i] && Number.isFinite(thma1[i] - atr[i])) {
      const price = thma1[i] - atr[i];
      markers.push({ time: t, position: "atPriceMiddle", price, shape: "triangleUp", color: String(color.new(c, 60)), size: "small", forceOverlay: true, id: "shape0" });
      markers.push({ time: t, position: "atPriceMiddle", price, shape: "triangleUp", color: String(color.new(c, 0)), size: "tiny", forceOverlay: true, id: "shape1" });
    }
    if (dn[i] && Number.isFinite(thma1[i] + atr[i])) {
      const price = thma1[i] + atr[i];
      markers.push({ time: t, position: "atPriceMiddle", price, shape: "triangleDown", color: String(color.new(c, 60)), size: "small", forceOverlay: true, id: "shape2" });
      markers.push({ time: t, position: "atPriceMiddle", price, shape: "triangleDown", color: String(color.new(c, 0)), size: "tiny", forceOverlay: true, id: "shape3" });
    }
  }
  const tables = [];
  if (n > 0) {
    const vol = volatility[n - 1] / vv[n - 1];
    tables.push({
      position: "bottom_right",
      columns: 10,
      rows: 10,
      bgColor: String(color.new(fg, 90)),
      borderColor: bg,
      borderWidth: 5,
      cells: [
        { column: 0, row: 0, text: "Trend: " + trend, textColor: trend === DN ? cfg.colorDn : cfg.colorUp, textSize: "auto" },
        { column: 0, row: 1, text: "Volatility: " + str.tostring(vol * 100, "percent"), textColor: fg, textSize: "auto" }
      ]
    });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    plotCandles: { candle: candles },
    tables
  };
}
var TriangularHullMovingAverageVolatility = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  plotCandleConfig,
  shapeConfig,
  drawingKinds
};
export {
  TriangularHullMovingAverageVolatility,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig,
  shapeConfig
};
