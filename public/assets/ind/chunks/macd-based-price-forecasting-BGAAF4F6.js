import {
  backgroundColorOf
} from "./chunk-H55OUSQC.js";

// src/community/macd-based-price-forecasting.ts
import { ta, Series, array, color, barTime } from "oakscriptjs";
var defaultInputs = {
  fast: 12,
  slow: 26,
  sigLen: 9,
  trend: "MACD - Signal",
  maxMemory: 50,
  fcast: 100,
  upPer: 80,
  midPer: 50,
  dnPer: 20,
  upLine: "#3179f5",
  dnLine: "#ff5d00",
  upArea: "rgba(49, 121, 245, 0.2)",
  dnArea: "rgba(255, 93, 0, 0.2)",
  signalArea: true,
  signalBull: "rgba(8, 153, 129, 0.5)",
  signalBear: "rgba(242, 54, 69, 0.5)"
};
var inputConfig = [
  { id: "fast", type: "int", title: "Fast Length", defval: 12, min: 2, group: "MACD" },
  { id: "slow", type: "int", title: "Slow Length", defval: 26, min: 2, group: "MACD" },
  { id: "sigLen", type: "int", title: "Signal Length", defval: 9, min: 2, group: "MACD" },
  { id: "trend", type: "string", title: "Trend Determination", defval: "MACD - Signal", options: ["MACD", "MACD - Signal"], group: "MACD" },
  { id: "maxMemory", type: "int", title: "Maximum Memory", defval: 50, min: 2, group: "Forecast" },
  { id: "fcast", type: "int", title: "Forecasting Length", defval: 100, min: 1, group: "Forecast" },
  { id: "upPer", type: "int", title: "Top Percentile", defval: 80, group: "Forecast" },
  { id: "midPer", type: "int", title: "Average Percentage", defval: 50, group: "Forecast" },
  { id: "dnPer", type: "int", title: "Bottom Percentile", defval: 20, group: "Forecast" },
  { id: "upLine", type: "color", title: "Line Color", defval: "#3179f5", inline: "css", group: "Style" },
  { id: "dnLine", type: "color", title: "", defval: "#ff5d00", inline: "css", group: "Style" },
  { id: "upArea", type: "color", title: "Areas", defval: "rgba(49, 121, 245, 0.2)", inline: "areas", group: "Style" },
  { id: "dnArea", type: "color", title: "", defval: "rgba(255, 93, 0, 0.2)", inline: "areas", group: "Style" },
  { id: "signalArea", type: "bool", title: "Signal Area", defval: true, inline: "signal", group: "Style" },
  { id: "signalBull", type: "color", title: "", defval: "rgba(8, 153, 129, 0.5)", inline: "signal", group: "Style" },
  { id: "signalBear", type: "color", title: "", defval: "rgba(242, 54, 69, 0.5)", inline: "signal", group: "Style" }
];
var GRAY = "#787B86";
var plotConfig = [
  { id: "plot0", title: "Reference Price", color: GRAY, lineWidth: 1 },
  { id: "plot1", title: "Plot", color: "#2962FF", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "MACD Based Price Forecasting [LuxAlgo]",
  shortTitle: "LuxAlgo - MACD Based Price Forecasting",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { maxMemory, fcast } = cfg;
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const close = Series.fromArray(bars, bars.map((b) => b.close));
  const [macdS, signalS] = ta.macd(close, cfg.fast, cfg.slow, cfg.sigLen);
  const macd = A(macdS);
  const signal = A(signalS);
  const base = cfg.trend === "MACD" ? new Array(n).fill(0) : signal;
  const trigger = ta.cross(macdS, Series.fromArray(bars, base)).toArray().map((v) => Boolean(v));
  const clear = String(color.new(backgroundColorOf(chart), 100));
  const upHolder = [];
  const dnHolder = [];
  let upIdx = 0;
  let dnIdx = 0;
  let upInit = NaN;
  let dnInit = NaN;
  let prevUp = false;
  let prevDn = false;
  let polylines = [];
  const populate = (holder, idx, value) => {
    if (holder.length < idx + 1)
      holder.push([]);
    holder[idx].unshift(value);
    if (holder[idx].length > maxMemory)
      holder[idx].pop();
  };
  const refPlot = [];
  const pricePlot = [];
  const topValue = [];
  const bottomValue = [];
  const topColor = [];
  const bottomColor = [];
  let prevInit = NaN;
  for (let i = 0; i < n; i++) {
    const c = bars[i].close;
    if (i === 0) {
      upInit = c;
      dnInit = c;
    }
    const uptrend = gt(macd[i], base[i]);
    const downtrend = gt(base[i], macd[i]);
    if (uptrend && !prevUp)
      upInit = c;
    if (downtrend && !prevDn)
      dnInit = c;
    const initValue = uptrend ? upInit : dnInit;
    if (uptrend)
      populate(upHolder, upIdx, c - upInit);
    if (downtrend)
      populate(dnHolder, dnIdx, c - dnInit);
    upIdx = !uptrend ? 0 : upIdx + 1;
    dnIdx = !downtrend ? 0 : dnIdx + 1;
    if (trigger[i]) {
      const holder = uptrend ? upHolder : dnHolder;
      const idx = uptrend ? upIdx : dnIdx;
      const init = uptrend ? upInit : dnInit;
      const upper = [];
      const mid = [];
      const lower = [];
      const last = Math.min(idx + fcast, holder.length - 1);
      let x = 0;
      const step = last >= idx - 1 ? 1 : -1;
      for (let k = idx - 1; step > 0 ? k <= last : k >= last; k += step) {
        if (k < 0 || k >= holder.length) {
          throw new Error(`Index ${k} is out of bounds, array size is ${holder.length}`);
        }
        const vector = holder[k];
        const time = barTime(bars, i + x);
        upper.push({ time, price: init + array.percentile_linear_interpolation(vector, cfg.upPer) });
        mid.push({ time, price: init + array.percentile_linear_interpolation(vector, cfg.midPer) });
        lower.unshift({ time, price: init + array.percentile_linear_interpolation(vector, cfg.dnPer) });
        x += 1;
      }
      polylines = [
        { points: mid, lineColor: uptrend ? cfg.upLine : cfg.dnLine },
        { points: upper.concat(lower), lineColor: "transparent", fillColor: uptrend ? cfg.upArea : cfg.dnArea }
      ];
    }
    refPlot.push(ne(initValue, prevInit) ? { time: bars[i].time, value: initValue, color: "transparent" } : { time: bars[i].time, value: initValue, color: GRAY });
    pricePlot.push({ time: bars[i].time, value: c });
    topValue.push(Math.max(c, initValue));
    bottomValue.push(Math.min(c, initValue));
    topColor.push(!cfg.signalArea ? null : uptrend ? cfg.signalBull : clear);
    bottomColor.push(!cfg.signalArea ? null : uptrend ? clear : cfg.signalBear);
    prevInit = initValue;
    prevUp = uptrend;
    prevDn = downtrend;
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: refPlot, plot1: pricePlot },
    fills: [{ plot1: "plot0", plot2: "plot1", gradient: { topValue, bottomValue, topColor, bottomColor } }],
    polylines
  };
}
var MacdBasedPriceForecasting = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MacdBasedPriceForecasting,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
