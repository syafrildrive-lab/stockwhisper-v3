import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/ema-cloud-trend.ts
import { ta, Series, color } from "oakscriptjs";
var defaultInputs = {
  fastLen: 8,
  midLen: 18,
  slowLen: 36
};
var inputConfig = [
  { id: "fastLen", type: "int", title: "Fast EMA", defval: 8 },
  { id: "midLen", type: "int", title: "Medium EMA", defval: 18 },
  { id: "slowLen", type: "int", title: "Slow EMA", defval: 36 }
];
var plotConfig = [
  { id: "plot0", title: "EMA 8", color: "#089981", lineWidth: 2 },
  { id: "plot1", title: "EMA 18", color: "#ffb74d", lineWidth: 2 },
  { id: "plot2", title: "EMA 36", color: "#e91e63", lineWidth: 2 }
];
var metadata = {
  title: "EMA Cloud Trend \u2500 Clean BUY/SELL",
  shortTitle: "EMA Cloud Trend \u2500 Clean BUY/SELL",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const close = Series.fromArray(bars, bars.map((b) => b.close));
  const ema8 = A(ta.ema(close, cfg.fastLen));
  const ema18 = A(ta.ema(close, cfg.midLen));
  const ema36 = A(ta.ema(close, cfg.slowLen));
  const inner = String(color.new("#f3ec21", 80));
  const outerUp = String(color.new("#00e676", 70));
  const outerDn = String(color.new("#ff5252", 70));
  const markers = [];
  let prevA = NaN;
  let prevB = NaN;
  for (let i = 0; i < n; i++) {
    const a = ema8[i];
    const b = ema36[i];
    if (isNaN(a) || isNaN(b))
      continue;
    if (!isNaN(prevA)) {
      const t = bars[i].time;
      if (a > b && prevA <= prevB) {
        markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: "#07914e", size: "small" });
        markers.push({
          time: t,
          position: "belowBar",
          shape: "labelUp",
          color: String(color.new("#07914e", 0)),
          size: "tiny",
          text: "BUY",
          textColor: color.white
        });
      }
      if (a < b && prevA >= prevB) {
        markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: "#9e0a0a", size: "small" });
        markers.push({
          time: t,
          position: "aboveBar",
          shape: "labelDown",
          color: String(color.new("#9e0a0a", 0)),
          size: "tiny",
          text: "SELL",
          textColor: color.white
        });
      }
    }
    prevA = a;
    prevB = b;
  }
  const lastConfirmed = lastBarConfirmedOf(chart);
  const buyFlags = [];
  const sellFlags = [];
  const changeFlags = [];
  let lastTrend = NaN;
  for (let i = 0; i < n; i++) {
    const trendUp = gt(ema8[i], ema36[i]);
    const trendDown = lt(ema8[i], ema36[i]);
    const trendChanged = !isNaN(lastTrend) && (lastTrend === -1 && trendUp || lastTrend === 1 && trendDown);
    const confirmed = i < n - 1 || lastConfirmed;
    if (confirmed)
      lastTrend = trendUp ? 1 : -1;
    buyFlags.push(trendChanged && trendUp && confirmed);
    sellFlags.push(trendChanged && trendDown && confirmed);
    changeFlags.push(trendChanged && confirmed);
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: bars.map((bar, i) => ({ time: bar.time, value: ema8[i], color: "#089981" })),
      plot1: bars.map((bar, i) => ({ time: bar.time, value: ema18[i], color: "#ffb74d" })),
      plot2: bars.map((bar, i) => ({ time: bar.time, value: ema36[i], color: "#e91e63" }))
    },
    fills: [
      // fill(p8, p18, color = color.new(#f3ec21, 80), title = "İç Bulut")
      { plot1: "plot0", plot2: "plot1", options: { title: "\u0130\xE7 Bulut" }, colors: new Array(n).fill(inner) },
      // fill(p18, p36, color = ema8 > ema36 ? color.new(#00e676, 70) : color.new(#ff5252, 70), title = "Dış Bulut")
      {
        plot1: "plot1",
        plot2: "plot2",
        options: { title: "D\u0131\u015F Bulut" },
        colors: ema8.map((e, i) => gt(e, ema36[i]) ? outerUp : outerDn)
      }
    ],
    markers,
    // alertcondition(trendChanged and trendUp / trendDown and barstate.isconfirmed) / (trendChanged and confirmed)
    alerts: alertStates(alertConditions, bars, [buyFlags, sellFlags, changeFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "BUY Signal", message: "EMA Cloud \u2192 Strong BUY!" },
  { id: "alert1", title: "SELL Signal", message: "EMA Cloud \u2192 Strong SELL!" },
  { id: "alert2", title: "Trend Change", message: "EMA Cloud Trend Changed \u2192 {{ema8 > ema36 ? 'BUY' : 'SELL'}}" }
];
var EmaCloudTrend = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  EmaCloudTrend,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
