import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/trend-state-signals.ts
import { ta, Series, getSourceSeries, color } from "oakscriptjs";
var defaultInputs = {
  source: "close",
  length: 20,
  multiplier: 3.5,
  confirmOnClose: true,
  bullColor: "#00FFAA",
  bearColor: "#FF0000",
  showGlow: true,
  showRibbon: true,
  showLabels: true,
  labelDistance: 1,
  paintCandles: false
};
var inputConfig = [
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "length", type: "int", title: "Sensitivity Length", defval: 20, min: 1 },
  { id: "multiplier", type: "float", title: "Range Multiplier", defval: 3.5, min: 0.1, step: 0.1 },
  { id: "confirmOnClose", type: "bool", title: "Confirm Signals On Bar Close", defval: true },
  { id: "bullColor", type: "color", title: "Bullish Color", defval: "#00FFAA" },
  { id: "bearColor", type: "color", title: "Bearish Color", defval: "#FF0000" },
  { id: "showGlow", type: "bool", title: "Show Line Glow", defval: true },
  { id: "showRibbon", type: "bool", title: "Show Gradient Ribbon", defval: true },
  { id: "showLabels", type: "bool", title: "Show Bullish/Bearish Labels", defval: true },
  { id: "labelDistance", type: "float", title: "Label Vertical Distance", defval: 1, min: 0, max: 5, step: 0.1 },
  { id: "paintCandles", type: "bool", title: "Color Candles", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "Trend Line Glow", color: String(color.new("#00FFAA", 82)), lineWidth: 7 },
  { id: "plot1", title: "Trend State Line", color: "#00FFAA", lineWidth: 3 },
  { id: "plot2", title: "Price Midpoint", color: "transparent", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Trend State Signals [Market Structure Lab]",
  shortTitle: "TSS",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const src = A(getSourceSeries(bars, cfg.source));
  const movement = src.map((v, i) => i > 0 ? Math.abs(v - src[i - 1]) : NaN);
  const smoothed = A(ta.rma(Series.fromArray(bars, movement), cfg.length));
  const range = smoothed.map((v) => v * cfg.multiplier);
  const filter = new Array(n).fill(NaN);
  const trend = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    const prev = i > 0 && !isNaN(filter[i - 1]) ? filter[i - 1] : src[i];
    if (gt(src[i], prev + range[i]))
      filter[i] = src[i] - range[i];
    else if (lt(src[i], prev - range[i]))
      filter[i] = src[i] + range[i];
    else
      filter[i] = prev;
    const f1 = i > 0 ? filter[i - 1] : NaN;
    if (gt(filter[i], f1))
      trend[i] = 1;
    else if (lt(filter[i], f1))
      trend[i] = -1;
    else
      trend[i] = i > 0 ? trend[i - 1] : 0;
  }
  const trendColor = (i) => trend[i] === 1 ? cfg.bullColor : trend[i] === -1 ? cfg.bearColor : color.gray;
  const t = (i) => bars[i].time;
  const plot0 = bars.map((_b, i) => ({
    time: t(i),
    value: cfg.showGlow ? filter[i] : NaN,
    color: String(color.new(trendColor(i), 82))
  }));
  const plot1 = bars.map((_b, i) => ({ time: t(i), value: filter[i], color: trendColor(i) }));
  const hl2 = bars.map((b) => (b.high + b.low) / 2);
  const plot2 = bars.map((_b, i) => ({ time: t(i), value: hl2[i] }));
  const gradient = {
    topValue: hl2.slice(),
    bottomValue: filter.slice(),
    topColor: hl2.map(() => null),
    bottomColor: hl2.map((_v, i) => cfg.showRibbon ? String(color.new(trendColor(i), 20)) : null)
  };
  const markers = [];
  const barColors = [];
  const bullFlags = [];
  const bearFlags = [];
  for (let i = 0; i < n; i++) {
    const prevTrend = i > 0 ? trend[i - 1] : 0;
    const signalConfirmed = !cfg.confirmOnClose || barIsConfirmed(i);
    const bullishSignal = trend[i] === 1 && prevTrend !== 1 && signalConfirmed;
    const bearishSignal = trend[i] === -1 && prevTrend !== -1 && signalConfirmed;
    bullFlags.push(bullishSignal);
    bearFlags.push(bearishSignal);
    if (cfg.showLabels && bullishSignal) {
      const price = filter[i] - range[i] * cfg.labelDistance;
      if (!isNaN(price)) {
        markers.push({
          time: t(i),
          position: "atPriceBottom",
          price,
          shape: "labelUp",
          color: cfg.bullColor,
          text: "BULLISH",
          textColor: color.black,
          size: "tiny",
          forceOverlay: true
        });
      }
    }
    if (cfg.showLabels && bearishSignal) {
      const price = filter[i] + range[i] * cfg.labelDistance;
      if (!isNaN(price)) {
        markers.push({
          time: t(i),
          position: "atPriceTop",
          price,
          shape: "labelDown",
          color: cfg.bearColor,
          text: "BEARISH",
          textColor: color.white,
          size: "tiny",
          forceOverlay: true
        });
      }
    }
    if (cfg.paintCandles)
      barColors.push({ time: t(i), color: trendColor(i) });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1, plot2 },
    fills: [{ plot1: "plot1", plot2: "plot2", options: { title: "Trend State Ribbon" }, gradient }],
    markers,
    barColors,
    // alertcondition(bullishSignal, "Trend State Bullish") / alertcondition(bearishSignal, "Trend State Bearish")
    alerts: alertStates(alertConditions, bars, [bullFlags, bearFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Trend State Bullish", message: "Trend State Signals: bullish state confirmed on {{exchange}}:{{ticker}} at {{close}}" },
  { id: "alert1", title: "Trend State Bearish", message: "Trend State Signals: bearish state confirmed on {{exchange}}:{{ticker}} at {{close}}" }
];
var TrendStateSignals = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  TrendStateSignals,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
