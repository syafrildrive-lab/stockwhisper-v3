import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/ma-sabres.ts
import { ta, Series, color } from "oakscriptjs";
var defaultInputs = {
  type: "TEMA",
  len: 50,
  count: 20,
  colUp: "#2962ff",
  colDn: "#f23645",
  colMa: "#787b86"
};
var inputConfig = [
  {
    id: "type",
    type: "string",
    title: "MA Type",
    defval: "TEMA",
    group: "MA",
    options: ["SMA", "EMA", "SMMA (RMA)", "HullMA", "WMA", "VWMA", "DEMA", "TEMA", "NONE"]
  },
  { id: "len", type: "int", title: "Length", defval: 50, group: "MA" },
  {
    id: "count",
    type: "int",
    title: "Previous Trend Duration",
    defval: 20,
    group: "MA",
    tooltip: "Reversal after x bars in the same direction"
  },
  { id: "colUp", type: "color", title: "Bullish", defval: "#2962ff", group: "Colours" },
  { id: "colDn", type: "color", title: "Bearish", defval: "#f23645", group: "Colours" },
  { id: "colMa", type: "color", title: "MA", defval: "#787b86", group: "Colours" }
];
var plotConfig = [
  { id: "plot0", title: "MA", color: "#787b86", lineWidth: 1 }
];
var metadata = {
  title: "MA Sabres [LuxAlgo]",
  shortTitle: "LuxAlgo - MA Sabres",
  overlay: true
};
var MAX_POLYLINES = 100;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const close = Series.fromArray(bars, bars.map((b) => b.close));
  const len = cfg.len;
  const ema1 = ta.ema(close, len);
  const ema2 = ta.ema(ema1, len);
  const ema3 = ta.ema(ema2, len);
  const e1 = A(ema1);
  const e2 = A(ema2);
  const e3 = A(ema3);
  let ma;
  switch (cfg.type) {
    case "SMA":
      ma = A(ta.sma(close, len));
      break;
    case "EMA":
      ma = e1;
      break;
    case "SMMA (RMA)":
      ma = A(ta.rma(close, len));
      break;
    case "HullMA":
      ma = A(ta.hma(close, len));
      break;
    case "WMA":
      ma = A(ta.wma(close, len));
      break;
    case "VWMA":
      ma = A(ta.vwma(close, len, Series.fromArray(bars, bars.map((b) => b.volume ?? NaN))));
      break;
    case "DEMA":
      ma = e1.map((v, i) => 2 * v - e2[i]);
      break;
    case "TEMA":
      ma = e1.map((v, i) => 3 * v - 3 * e2[i] + e3[i]);
      break;
    default:
      ma = new Array(n).fill(NaN);
  }
  const maSeries = Series.fromArray(bars, ma);
  const fl = ta.falling(maSeries, cfg.count).toArray().map((v) => !!v);
  const rs = ta.rising(maSeries, cfg.count).toArray().map((v) => !!v);
  const atr = A(ta.atr(bars, 14));
  const interval = barInterval(bars);
  const colUp50 = String(color.new(cfg.colUp, 50));
  const colUp65 = String(color.new(cfg.colUp, 65));
  const colDn50 = String(color.new(cfg.colDn, 50));
  const colDn65 = String(color.new(cfg.colDn, 65));
  const markers = [];
  let polylines = [];
  const mid = Math.trunc(len / 2 - 1);
  const sabre = (i, base, dir, lineColor, fillColor) => {
    const a = atr[i];
    const pt = (index, price) => ({ time: barTime(bars, index, interval), price });
    polylines.push({
      points: [
        pt(i - 1, base - dir * a / 15),
        pt(i + mid, base + dir * a / 2.5),
        pt(i + len, base + dir * a * 2),
        pt(i + mid, base + dir * a / 2.5),
        pt(i - 1, base + dir * a / 15)
      ],
      curved: true,
      closed: false,
      lineColor,
      fillColor
    });
    if (polylines.length > MAX_POLYLINES + 5)
      polylines = polylines.slice(polylines.length - MAX_POLYLINES);
  };
  for (let i = 1; i < n; i++) {
    const up = fl[i - 1] && gt(ma[i], ma[i - 1]);
    const dn = rs[i - 1] && lt(ma[i], ma[i - 1]);
    const low1 = bars[i - 1].low;
    const high1 = bars[i - 1].high;
    const time = bars[i - 1].time;
    if (up) {
      if (!isNaN(atr[i]))
        sabre(i, low1, 1, cfg.colUp, colUp50);
      markers.push({ time, position: "atPriceMiddle", price: low1, shape: "circle", color: cfg.colUp, size: "tiny", id: "shape0" });
      markers.push({ time, position: "atPriceMiddle", price: low1, shape: "circle", color: colUp50, size: "small", id: "shape1" });
      markers.push({ time, position: "atPriceMiddle", price: low1, shape: "circle", color: colUp65, size: "normal", id: "shape2" });
    }
    if (dn) {
      if (!isNaN(atr[i]))
        sabre(i, high1, -1, cfg.colDn, colDn50);
      markers.push({ time, position: "atPriceMiddle", price: high1, shape: "circle", color: cfg.colDn, size: "tiny", id: "shape3" });
      markers.push({ time, position: "atPriceMiddle", price: high1, shape: "circle", color: colDn50, size: "small", id: "shape4" });
      markers.push({ time, position: "atPriceMiddle", price: high1, shape: "circle", color: colDn65, size: "normal", id: "shape5" });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: bars.map((b, i) => ({ time: b.time, value: ma[i], color: cfg.colMa })) },
    markers,
    polylines
  };
}
var MaSabres = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MaSabres,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
