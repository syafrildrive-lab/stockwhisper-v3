import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/redk-vol-weighted-rsi.ts
import { ta, math, Series, color } from "oakscriptjs";
var defaultInputs = {
  len: 10,
  sentiment: 3,
  smooth: 3,
  vw: true,
  step: 5,
  rtOpt: true
};
var inputConfig = [
  { id: "len", type: "int", title: "Length", defval: 10, min: 1 },
  { id: "sentiment", type: "int", title: "Sentiment Factor", defval: 3, min: 1 },
  { id: "smooth", type: "int", title: "Smoothing", defval: 3, min: 1 },
  { id: "vw", type: "bool", title: "Volume Weighted ?", defval: true },
  { id: "step", type: "int", title: "Step", defval: 5, min: 0, max: 50, step: 5 },
  { id: "rtOpt", type: "bool", title: "Real-time Signal Update?", defval: true }
];
var SENT_UP = String(color.new("#33aa00", 70));
var SENT_DN = String(color.new("#d5180b", 70));
var RAW_COL = String(color.new(color.purple, 50));
var RSI_UP = String(color.new(color.aqua, 20));
var RSI_DN = String(color.new(color.orange, 20));
var plotConfig = [
  { id: "plot0", title: "Sentiment", color: SENT_UP, lineWidth: 2, style: "area" },
  { id: "plot1", title: "Raw RSI", color: RAW_COL, lineWidth: 1 },
  { id: "plot2", title: "K_RSI", color: RSI_UP, lineWidth: 3 }
];
var metadata = {
  title: "RedK Relative Strength Index",
  shortTitle: "RedK_RSI",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v2) => v2 ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const v = bars.map((b) => b.volume === void 0 || b.volume === null || isNaN(b.volume) || !cfg.vw ? 1 : b.volume);
  const chg = bars.map((b, i) => i > 0 ? (b.close - bars[i - 1].close) * v[i] : NaN);
  const upMove = S(chg.map((x) => isNaN(x) ? NaN : Math.max(x, 0)));
  const downMove = S(chg.map((x) => isNaN(x) ? NaN : -Math.min(x, 0)));
  const rsiOf = (length) => {
    const up = A(ta.wma(upMove, length));
    const down = A(ta.wma(downMove, length));
    const raw100 = up.map((u, i) => {
      const d = down[i];
      const raw = eq(d, 0) ? 100 : eq(u, 0) ? 0 : 100 - 100 / (1 + u / d);
      return raw * 2 - 100;
    });
    return { raw100, smoothed: A(ta.wma(S(raw100), cfg.smooth)) };
  };
  const { raw100: rsiraw100, smoothed: rsi } = rsiOf(cfg.len);
  const { smoothed: longrsi } = rsiOf(cfg.sentiment * cfg.len);
  const longrsis = longrsi.map((x) => cfg.step > 0 ? math.round(x / cfg.step) * cfg.step : x);
  const markers = [];
  const sigDn = String(color.new(color.red, 20));
  const sigUp = String(color.new(color.green, 20));
  for (let i = 1; i < n; i++) {
    const rtUpdate = cfg.rtOpt ? barIsConfirmed(i) : true;
    const signalUp = rtUpdate && gt(longrsi[i], 0) && ge(rsi[i], 0) && lt(rsi[i - 1], 0);
    const signalDn = rtUpdate && lt(longrsi[i], 0) && lt(rsi[i], 0) && ge(rsi[i - 1], 0);
    if (signalDn)
      markers.push({ time: bars[i].time, position: "top", shape: "triangleDown", color: sigDn, size: "small" });
    if (signalUp)
      markers.push({ time: bars[i].time, position: "bottom", shape: "triangleUp", color: sigUp, size: "small" });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      // plot(longrsis, 'Sentiment', style = plot.style_area, color = longrsis >= 0 ? ... : ..., linewidth = 2)
      plot0: bars.map((b, i) => ({ time: b.time, value: longrsis[i], color: ge(longrsis[i], 0) ? SENT_UP : SENT_DN })),
      plot1: bars.map((b, i) => ({ time: b.time, value: rsiraw100[i], color: RAW_COL })),
      plot2: bars.map((b, i) => ({ time: b.time, value: rsi[i], color: ge(rsi[i], 0) ? RSI_UP : RSI_DN }))
    },
    hlines: [
      { value: 0, options: { title: "Zero Line", color: String(color.new(color.yellow, 30)), linestyle: "dotted" } },
      { value: 40, options: { title: "Strong Up Level", color: String(color.new(color.green, 50)), linestyle: "dotted" } },
      { value: -40, options: { title: "Strong Down Level", color: String(color.new(color.red, 50)), linestyle: "dotted" } }
    ],
    markers
  };
}
var RedKVolWeightedRsi = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RedKVolWeightedRsi,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
