import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/crossover-emmm.ts
import { ta, Series, color } from "oakscriptjs";
var defaultInputs = {
  ma1Length: 9,
  offset: 0,
  ma2Length: 33,
  offset2: 0
};
var inputConfig = [
  { id: "ma1Length", type: "int", title: "Fast EMMM Length", defval: 9 },
  { id: "offset", type: "int", title: "Offset Fast EMMM", defval: 0, min: -500, max: 500 },
  { id: "ma2Length", type: "int", title: "Slow EMMM Length", defval: 33 },
  { id: "offset2", type: "int", title: "Offset Slow EMMM", defval: 0, min: -500, max: 500 }
];
var plotConfig = [
  { id: "plot0", title: "Fast EMMM", color: color.green, lineWidth: 2 },
  { id: "plot1", title: "Slow EMMM", color: color.green, lineWidth: 2 }
];
var metadata = {
  title: "CrossoverV2025",
  shortTitle: "CrossoverV2025",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const B = (s) => s.toArray().map((v) => Boolean(v));
  const hl2 = Series.fromArray(bars, bars.map((b) => (b.high + b.low) / 2));
  const ma1S = ta.ema(hl2, cfg.ma1Length);
  const ma2S = ta.ema(hl2, cfg.ma2Length);
  const ma1 = A(ma1S);
  const ma2 = A(ma2S);
  const dirColor = (a, i) => {
    const prev = i > 0 ? a[i - 1] : NaN;
    return gt(a[i], prev) ? color.green : lt(a[i], prev) ? color.red : null;
  };
  const ma1Color = ma1.map((_v, i) => dirColor(ma1, i));
  const ma2Color = ma2.map((_v, i) => dirColor(ma2, i));
  const crossover = B(ta.crossover(ma1S, ma2S));
  const crossunder = B(ta.crossunder(ma1S, ma2S));
  const interval = barInterval(bars);
  const shifted = (values, colors, k) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      if (i + k < 0)
        continue;
      out.push({ time: barTime(bars, i + k, interval), value: values[i], color: colors[i] ?? "transparent" });
    }
    return out;
  };
  const markers = [];
  const pointSell = String(color.rgb(255, 82, 82, 46));
  const pointBuy = String(color.rgb(76, 175, 79, 49));
  const alertCalls = [];
  const lastConfirmed = lastBarConfirmedOf(chart);
  for (let i = 1; i < n; i++) {
    const redCircle = ma1Color[i - 1] === color.green && ma1Color[i] === color.red && ma2Color[i] === color.red;
    const greenCircle = ma1Color[i - 1] === color.red && ma1Color[i] === color.green && ma2Color[i] === color.green;
    const t = bars[i - 1].time;
    if (crossover[i]) {
      markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: color.green, size: "small" });
    }
    if (crossunder[i]) {
      markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: color.red, size: "small" });
    }
    if (redCircle) {
      markers.push({ time: t, position: "aboveBar", shape: "circle", color: pointSell, size: "small" });
    }
    if (greenCircle) {
      markers.push({ time: t, position: "belowBar", shape: "circle", color: pointBuy, size: "small" });
    }
    if (i < n - 1 || lastConfirmed) {
      const message = crossover[i] ? "BUY EMM" : crossunder[i] ? "SELL EMM" : greenCircle ? "Point Buy" : redCircle ? "Point Sell" : null;
      if (message)
        alertCalls.push({ time: bars[i].time, message, freq: "once_per_bar_close" });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: shifted(ma1, ma1Color, cfg.offset),
      plot1: shifted(ma2, ma2Color, cfg.offset2)
    },
    markers,
    alertCalls
  };
}
var hasAlertFunction = true;
var CrossoverEmmm = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  CrossoverEmmm,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
