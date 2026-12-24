import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";

// src/community/swing-anchored-vwap.ts
import {
  ta,
  Series,
  color,
  str,
  label,
  line,
  polyline,
  chartPoint,
  resetDrawings,
  setDrawingBar,
  drawingOutputs,
  varDrawing
} from "oakscriptjs";
var defaultInputs = {
  length: 50,
  lVwapCol: "#00E676",
  hVwapCol: "#2962FF",
  width1: 1
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 50 },
  { id: "lVwapCol", type: "color", title: "", defval: "#00E676", inline: "col" },
  { id: "hVwapCol", type: "color", title: "", defval: "#2962FF", inline: "col" },
  { id: "width1", type: "int", title: "Vwap Line Width", defval: 1 }
];
var plotConfig = [];
var drawingKinds = ["line", "label", "polyline"];
var metadata = {
  title: "Swing Anchored Vwap [BigBeluga]",
  shortTitle: "Swing Anchored Vwap [BigBeluga]",
  overlay: true
};
var EPS = 1e-10;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const fg = foregroundColorOf(chart);
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const num = (v) => v === null || v === void 0 ? NaN : v;
  const h = ta.highest(Series.fromBars(bars, "high"), cfg.length).toArray().map(num);
  const l = ta.lowest(Series.fromBars(bars, "low"), cfg.length).toArray().map(num);
  const anchorH = bars.map((_, i) => i > 0 && eq(high[i - 1], h[i - 1]) && lt(high[i], h[i]));
  const anchorL = bars.map((_, i) => i > 0 && eq(low[i - 1], l[i - 1]) && lt(l[i], low[i]));
  const vol = Series.fromBars(bars, "volume");
  const hVwap = ta.vwap(Series.fromBars(bars, "high"), vol, Series.fromArray(bars, anchorH.map(Number))).toArray().map(num);
  const lVwap = ta.vwap(Series.fromBars(bars, "low"), vol, Series.fromArray(bars, anchorL.map(Number))).toArray().map(num);
  resetDrawings({ polyline: 100 });
  const poly = varDrawing();
  const lbl = varDrawing();
  const lbl1 = varDrawing();
  const lineVar = varDrawing();
  let trend = false;
  let prevTrend = false;
  let highIndex = NaN;
  let lowIndex = NaN;
  const src = new Array(n).fill(NaN);
  const lineColH = String(color.new(cfg.hVwapCol, 30));
  const lineColL = String(color.new(cfg.lVwapCol, 40));
  const labColH = String(color.new(cfg.hVwapCol, 40));
  const labColL = String(color.new(cfg.lVwapCol, 40));
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    if (anchorH[i])
      highIndex = i - 1;
    if (anchorL[i])
      lowIndex = i - 1;
    if (eq(high[i], h[i]))
      trend = true;
    if (eq(low[i], l[i]))
      trend = false;
    src[i] = trend ? high[i] : low[i];
    const index = trend ? lowIndex : highIndex;
    const vwapColor = trend ? cfg.lVwapCol : cfg.hVwapCol;
    const stl = trend ? "label_up" : "label_down";
    const vwapArr = trend ? lVwap : hVwap;
    if (poly.value)
      polyline.delete(poly.value);
    if (lbl.value)
      label.delete(lbl.value);
    if (lbl1.value)
      label.delete(lbl1.value);
    if (lineVar.value)
      line.delete(lineVar.value);
    const cp = [];
    const last = i - index;
    for (let k = 0; k <= last; k++) {
      const v = vwapArr[i - k];
      if (k === 0) {
        lineVar.value = line.new(i, v, i + 5, v, "bar_index", "none", vwapColor, "arrow_right", 2);
        lbl1.value = label.new(i + 5, v, str.tostring(v, "###,###,###.##"), "bar_index", "price", "#00000000", "label_left", fg);
      }
      if (k === last)
        lbl.value = label.new(i - k, src[i - k], "", "bar_index", "price", vwapColor, stl);
      cp.push(chartPoint.from_index(i - k, v));
    }
    poly.value = polyline.new(cp, false, false, "bar_index", vwapColor, void 0, void 0, 2);
    if (trend && trend !== prevTrend) {
      const pts = [];
      const end = i - highIndex;
      for (let k = 0; k <= end; k++) {
        if (k === end)
          label.new(i - k, high[i - k], "", "bar_index", "price", labColH, "label_down");
        pts.push(chartPoint.from_index(i - k, hVwap[i - k]));
      }
      polyline.new(pts, false, false, "bar_index", lineColH, void 0, void 0, cfg.width1);
    }
    if (!trend && trend !== prevTrend) {
      const pts = [];
      const end = i - lowIndex;
      for (let k = 0; k <= end; k++) {
        if (k === end)
          label.new(i - k, low[i - k], "", "bar_index", "price", labColL, "label_up");
        pts.push(chartPoint.from_index(i - k, lVwap[i - k]));
      }
      polyline.new(pts, false, false, "bar_index", lineColL, void 0, void 0, cfg.width1);
    }
    prevTrend = trend;
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars)
  };
}
var SwingAnchoredVwap = { calculate, metadata, defaultInputs, inputConfig, plotConfig, drawingKinds };
export {
  SwingAnchoredVwap,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
