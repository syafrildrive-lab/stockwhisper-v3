import {
  alertStates
} from "./chunk-JJ5JHFUC.js";

// src/community/weis-wave-candle.ts
import { ta, taCore, callsite, math, Series, color } from "oakscriptjs";
var defaultInputs = {
  method: "LazyBear Style",
  trendPeriod: 4,
  useShadows: true,
  lookback: 70,
  gradientMin: 0,
  gradientMax: 100,
  upWaveBaseColor: "rgba(144, 238, 144, 0.65)",
  upWaveIntenseColor: "rgba(0, 100, 0, 0.8)",
  downWaveBaseColor: "rgba(255, 99, 71, 0.65)",
  downWaveIntenseColor: "rgba(139, 0, 0, 0.8)"
};
var inputConfig = [
  { id: "method", type: "string", title: "Trend detection method", defval: "LazyBear Style", options: ["LazyBear Style", "Impulse Trend"] },
  { id: "trendPeriod", type: "int", title: "Trend analysis period", defval: 4, min: 1 },
  { id: "useShadows", type: "bool", title: "Include candle shadows", defval: true },
  { id: "lookback", type: "int", title: "Lookback period for dynamic thresholds", defval: 70, min: 10 },
  { id: "gradientMin", type: "float", title: "Gradient minimum value", defval: 0, min: 0, max: 100 },
  { id: "gradientMax", type: "float", title: "Gradient maximum value", defval: 100, min: 0, max: 100 },
  { id: "upWaveBaseColor", type: "color", title: "Upward wave base color", defval: "rgba(144, 238, 144, 0.65)" },
  { id: "upWaveIntenseColor", type: "color", title: "Upward wave intense color", defval: "rgba(0, 100, 0, 0.8)" },
  { id: "downWaveBaseColor", type: "color", title: "Downward wave base color", defval: "rgba(255, 99, 71, 0.65)" },
  { id: "downWaveIntenseColor", type: "color", title: "Downward wave intense color", defval: "rgba(139, 0, 0, 0.8)" }
];
var plotConfig = [
  { id: "plot0", title: "Upward wave", color: "rgba(0, 100, 0, 0.8)", lineWidth: 3, style: "columns" },
  { id: "plot1", title: "Downward wave", color: "rgba(139, 0, 0, 0.8)", lineWidth: 3, style: "columns" }
];
var metadata = {
  title: "Weis Wave Candle",
  shortTitle: "WWC",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const close = bars.map((b) => b.close);
  const len = cfg.trendPeriod;
  const candleSize = bars.map((b) => cfg.useShadows ? Math.abs(b.close - b.open) + (b.high - b.low) * 0.5 : Math.abs(b.close - b.open));
  const mov = bars.map((b, i) => i > 0 && gt(b.close, close[i - 1]) ? 1 : i > 0 && lt(b.close, close[i - 1]) ? -1 : 0);
  const wave = new Array(n);
  if (cfg.method === "LazyBear Style") {
    const rising = taCore.rising(close, len);
    const falling = callsite.whenCalled(rising.map((r) => !r), (x) => taCore.falling(x, len), close);
    let trend = NaN;
    for (let i = 0; i < n; i++) {
      const prevTrend = isNaN(trend) ? 0 : trend;
      trend = mov[i] !== 0 && i > 0 && mov[i] !== mov[i - 1] ? mov[i] : prevTrend;
      const isTrending = rising[i] || falling[i] === true;
      const prevWave = i > 0 ? wave[i - 1] : 0;
      wave[i] = trend !== prevWave && isTrending ? trend : prevWave;
    }
  } else {
    const dirStrength = A(math.sum(S(mov), len));
    let trend = NaN;
    for (let i = 0; i < n; i++) {
      const prevTrend = isNaN(trend) ? 0 : trend;
      trend = gt(dirStrength[i], 0) ? 1 : lt(dirStrength[i], 0) ? -1 : prevTrend;
      const prevWave = i > 0 ? wave[i - 1] : 0;
      wave[i] = trend !== prevWave ? trend : prevWave;
    }
  }
  const waveTotal = new Array(n);
  for (let i = 0; i < n; i++) {
    const prev = i > 0 && !isNaN(waveTotal[i - 1]) ? waveTotal[i - 1] : 0;
    waveTotal[i] = i > 0 && wave[i] === wave[i - 1] ? prev + candleSize[i] : candleSize[i];
  }
  const waveUp = wave.map((w, i) => w === 1 ? waveTotal[i] : 0);
  const waveDown = wave.map((w, i) => w === -1 ? waveTotal[i] : 0);
  const maxWave = A(ta.highest(S(waveTotal), cfg.lookback));
  const minWave = A(ta.lowest(S(waveTotal), cfg.lookback));
  const plot0 = [];
  const plot1 = [];
  const bgColors = [];
  let waveColorUp = null;
  let waveColorDown = null;
  for (let i = 0; i < n; i++) {
    const rangeWave = maxWave[i] - minWave[i];
    const normWaveUp = gt(rangeWave, 0) ? (waveUp[i] - minWave[i]) / rangeWave * 100 : 0;
    const normWaveDown = gt(rangeWave, 0) ? (waveDown[i] - minWave[i]) / rangeWave * 100 : 0;
    if (gt(waveUp[i], 0)) {
      waveColorUp = color.from_gradient(normWaveUp, cfg.gradientMin, cfg.gradientMax, cfg.upWaveBaseColor, cfg.upWaveIntenseColor);
    }
    if (gt(waveDown[i], 0)) {
      waveColorDown = color.from_gradient(normWaveDown, cfg.gradientMin, cfg.gradientMax, cfg.downWaveBaseColor, cfg.downWaveIntenseColor);
    }
    const t = bars[i].time;
    plot0.push({ time: t, value: waveUp[i], color: waveColorUp ?? "transparent" });
    plot1.push({ time: t, value: waveDown[i], color: waveColorDown ?? "transparent" });
    if (gt(waveUp[i], 0.01) && waveColorUp !== null) {
      bgColors.push({ time: t, color: String(color.new(waveColorUp, 90)), id: "bgcolor0" });
    }
    if (gt(waveDown[i], 0.01) && waveColorDown !== null) {
      bgColors.push({ time: t, color: String(color.new(waveColorDown, 90)), id: "bgcolor1" });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1 },
    bgColors,
    // alertcondition(wave == 1 and wave[1] == -1, ...) / alertcondition(wave == -1 and wave[1] == 1, ...)
    alerts: alertStates(alertConditions, bars, [
      wave.map((w, i) => i > 0 && w === 1 && wave[i - 1] === -1),
      wave.map((w, i) => i > 0 && w === -1 && wave[i - 1] === 1)
    ])
  };
}
var alertConditions = [
  { id: "alert0", title: "Upward Trend Change", message: "Weis Wave: Trend changed to Upward" },
  { id: "alert1", title: "Downward Trend Change", message: "Weis Wave: Trend changed to Downward" }
];
var WeisWaveCandle = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  WeisWaveCandle,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
