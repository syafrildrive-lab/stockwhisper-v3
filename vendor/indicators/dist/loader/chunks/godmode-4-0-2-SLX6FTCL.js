import {
  otherSymbolChart,
  securityOtherValues
} from "./chunk-CQA4RIRQ.js";
import {
  symbolBarsOf,
  tickeridOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/godmode-4-0-2.ts
import { ta, math, Series, color } from "oakscriptjs";
var defaultInputs = {
  ben0: "CRYPTOCAP:BTC",
  src0: "hlc3",
  len0: 9,
  len1: 26,
  len2: 13,
  cou0: 5,
  smo0: false
};
var inputConfig = [
  { id: "ben0", type: "string", title: "Benchmark", defval: "CRYPTOCAP:BTC" },
  { id: "src0", type: "source", title: "Source", defval: "hlc3" },
  { id: "len0", type: "int", title: "Channel Length", defval: 9 },
  { id: "len1", type: "int", title: "Average Length", defval: 26 },
  { id: "len2", type: "int", title: "Short length", defval: 13 },
  { id: "cou0", type: "int", title: "Count", defval: 5 },
  { id: "smo0", type: "bool", title: "Smoothing", defval: false }
];
var V3 = (c) => String(color.new(c, 35));
var plotConfig = [
  { id: "plot0", title: "High Support", color: V3("#00FF00"), lineWidth: 1, style: "circles" },
  { id: "plot1", title: "Low Support", color: V3("#008000"), lineWidth: 1, style: "circles" },
  { id: "plot2", title: "High Resistance", color: V3("#FF0000"), lineWidth: 1, style: "circles" },
  { id: "plot3", title: "Low Resistance", color: V3("#FF00FF"), lineWidth: 1, style: "circles" },
  { id: "plot4", title: "High Supply Above/Demand Below", color: V3("#FF7F00"), lineWidth: 1, style: "circles" },
  { id: "plot5", title: "Low Supply Above/Demand Below", color: V3("#FFFF00"), lineWidth: 1, style: "circles" }
];
var metadata = {
  title: "Godmode 4.0.2",
  shortTitle: "Godmode Supply/Demand",
  overlay: true
};
var OLIVE = String(color.new("#808000", 90));
var MAROON = String(color.new("#800000", 90));
var BLUE = String(color.new("#0000FF", 90));
function sourceValue(b, src) {
  switch (src) {
    case "open":
      return b.open;
    case "high":
      return b.high;
    case "low":
      return b.low;
    case "close":
      return b.close;
    case "hl2":
      return (b.high + b.low) / 2;
    case "ohlc4":
      return (b.open + b.high + b.low + b.close) / 4;
    case "volume":
      return b.volume ?? NaN;
    default:
      return (b.high + b.low + b.close) / 3;
  }
}
function requiredSymbols(inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  return cfg.ben0 !== tickeridOf(chart) ? [{ symbol: cfg.ben0, timeframe: chartTimeframe([], chart) }] : [];
}
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => b - a <= EPS;
var le = (a, b) => a - b <= EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const len0 = Math.trunc(cfg.len0);
  const len1 = Math.trunc(cfg.len1);
  const len2 = Math.trunc(cfg.len2);
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const other = cfg.ben0 !== tickeridOf(chart);
  let src;
  if (other) {
    const tf = chartTimeframe(bars, chart);
    const [benchBars] = symbolBarsOf([{ symbol: cfg.ben0, timeframe: tf }], chart);
    src = securityOtherValues(
      bars,
      benchBars,
      "",
      benchBars.map((x) => sourceValue(x, cfg.src0)),
      otherSymbolChart(bars, chart),
      { other: chart?.symbolInfo?.(cfg.ben0) }
    );
  } else {
    src = bars.map((b) => sourceValue(b, cfg.src0));
  }
  const prev = src.map((_, i) => i > 0 ? src[i - 1] : NaN);
  const change = src.map((v, i) => v - prev[i]);
  const tci = () => {
    const e = A(ta.ema(S(src), len0));
    const dev = A(ta.ema(S(src.map((v, i) => Math.abs(v - e[i]))), len0));
    return A(ta.ema(S(src.map((v, i) => (v - e[i]) / (0.025 * dev[i]))), len1)).map((v) => v + 50);
  };
  const mf = () => {
    const volume = bars.map((b) => b.volume ?? NaN);
    const up = math.sum(S(src.map((v, i) => volume[i] * (le(change[i], 0) ? 0 : v))), len2);
    const down = math.sum(S(src.map((v, i) => volume[i] * (ge(change[i], 0) ? 0 : v))), len2);
    return A(ta.rsi(up, down));
  };
  const rsi = () => A(ta.rsi(S(src), len2));
  let wt0;
  if (other) {
    const t = tci();
    const r = rsi();
    const pc = change.map((c, i) => c / ((src[i] + prev[i]) / 2));
    const ma1 = A(ta.ema(ta.ema(S(pc), len0), len1));
    const ma3 = A(ta.ema(ta.ema(S(change.map(Math.abs)), len0), len1));
    const csi = r.map((v, i) => (v + (100 * (ma1[i] / ma3[i]) * 50 + 50)) / 2);
    const m = mf();
    const hi = A(ta.highest(S(src), len1));
    const lo = A(ta.lowest(S(src), len1));
    const willy = src.map((v, i) => 60 * (v - hi[i]) / (hi[i] - lo[i]) + 80);
    wt0 = t.map((v, i) => (v + csi[i] + m[i] + willy[i]) / 4);
  } else {
    const t = tci();
    const m = mf();
    const r = rsi();
    wt0 = t.map((v, i) => (v + m[i] + r[i]) / 3);
  }
  const swt0 = A(ta.sma(S(wt0), len0));
  const gm = cfg.smo0 ? swt0 : wt0;
  const levels = (inZone) => {
    const hi = new Array(n);
    const lo = new Array(n);
    let count = 0;
    let h = NaN;
    let l = NaN;
    for (let i = 0; i < n; i++) {
      count = inZone(gm[i]) ? count + 1 : 0;
      if (count >= cfg.cou0) {
        h = bars[i].high;
        l = bars[i].low;
      }
      hi[i] = h;
      lo[i] = l;
    }
    return [hi, lo];
  };
  const [grh, grl] = levels((g) => gt(g, 70));
  const [gsh, gsl] = levels((g) => gt(30, g));
  const [gsdh, gsdl] = levels((g) => gt(g, 70) || gt(30, g));
  const plot = (v) => bars.map((b, i) => ({ time: b.time, value: v[i] }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: plot(gsh),
      plot1: plot(gsl),
      plot2: plot(grh),
      plot3: plot(grl),
      plot4: plot(gsdh),
      plot5: plot(gsdl)
    },
    fills: [
      { plot1: "plot0", plot2: "plot1", options: { color: OLIVE } },
      { plot1: "plot2", plot2: "plot3", options: { color: MAROON } },
      { plot1: "plot4", plot2: "plot5", options: { color: BLUE } }
    ]
  };
}
var Godmode402 = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  requiredSymbols
};
export {
  Godmode402,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols
};
