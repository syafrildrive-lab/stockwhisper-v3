// src/standard/relative-volatility-index.ts
import { Series, ta } from "oakscriptjs";
var defaultInputs = {
  length: 10,
  offset: 0,
  maType: "SMA",
  maLength: 14,
  bbMult: 2
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 10, min: 1 },
  { id: "offset", type: "int", title: "Offset", defval: 0, min: -500, max: 500 },
  { id: "maType", type: "string", title: "Type", defval: "SMA", options: ["None", "SMA", "SMA + Bollinger Bands", "EMA", "SMMA (RMA)", "WMA", "VWMA"], group: "Smoothing", display: "none" },
  { id: "maLength", type: "int", title: "Length", defval: 14, group: "Smoothing", display: "none", active: { input: "maType", ne: "None" } },
  { id: "bbMult", type: "float", title: "BB StdDev", defval: 2, min: 1e-3, max: 50, group: "Smoothing", tooltip: "Width of the bands around the SMA, in standard deviations (with 'SMA + Bollinger Bands' only).", display: "none", step: 0.5, active: { input: "maType", eq: "SMA + Bollinger Bands" } }
];
var plotConfig = [
  { id: "plot0", title: "RVI", color: "#7E57C2", lineWidth: 1 },
  { id: "plot1", title: "RVI-based MA", color: "#E2CC00", lineWidth: 1 },
  { id: "plot2", title: "Upper Bollinger Band", color: "#089981", lineWidth: 1, display: "none" },
  { id: "plot3", title: "Lower Bollinger Band", color: "#089981", lineWidth: 1, display: "none" }
];
var hlineConfig = [
  { id: "hline_upper", price: 80, color: "#787B86", linestyle: "dashed", title: "Upper Band" },
  { id: "hline_mid", price: 50, color: "#787B8680", linestyle: "dashed", title: "Middle Band" },
  { id: "hline_lower", price: 20, color: "#787B86", linestyle: "dashed", title: "Lower Band" }
];
var fillConfig = [
  { id: "fill_band", plot1: "hline_upper", plot2: "hline_lower", color: "#7E57C219", title: "Background" }
];
var metadata = {
  title: "Relative Volatility Index",
  shortTitle: "RVI",
  overlay: false
};
function calculate(bars, inputs = {}) {
  const { length, offset, maType, maLength, bbMult } = { ...defaultInputs, ...inputs };
  const close = new Series(bars, (b) => b.close);
  const len = 14;
  const stddevArr = ta.stdev(close, length).toArray();
  const changeArr = [NaN];
  for (let i = 1; i < bars.length; i++) {
    changeArr.push(bars[i].close - bars[i - 1].close);
  }
  const upperInput = new Series(bars, (_, i) => {
    const chg = changeArr[i];
    const std = stddevArr[i];
    if (isNaN(chg))
      return NaN;
    return chg <= 0 ? 0 : std ?? NaN;
  });
  const lowerInput = new Series(bars, (_, i) => {
    const chg = changeArr[i];
    const std = stddevArr[i];
    if (isNaN(chg))
      return NaN;
    return chg > 0 ? 0 : std ?? NaN;
  });
  const upperArr = ta.ema(upperInput, len).toArray();
  const lowerArr = ta.ema(lowerInput, len).toArray();
  const rviSeries = new Series(bars, (_, i) => {
    const u = upperArr[i], l = lowerArr[i];
    if (u == null || l == null || isNaN(u) || isNaN(l))
      return NaN;
    const denom = u + l;
    return denom === 0 ? 0 : u / denom * 100;
  });
  const enableMA = maType !== "None";
  const isBB = maType === "SMA + Bollinger Bands";
  let smoothingArr = bars.map(() => null);
  let bbUpperArr = bars.map(() => null);
  let bbLowerArr = bars.map(() => null);
  if (enableMA) {
    let maSeries;
    switch (maType) {
      case "EMA":
        maSeries = ta.ema(rviSeries, maLength);
        break;
      case "SMMA (RMA)":
        maSeries = ta.rma(rviSeries, maLength);
        break;
      case "WMA":
        maSeries = ta.wma(rviSeries, maLength);
        break;
      case "VWMA": {
        const vol = new Series(bars, (b) => b.volume ?? 0);
        maSeries = ta.vwma(rviSeries, maLength, vol);
        break;
      }
      default:
        maSeries = ta.sma(rviSeries, maLength);
        break;
    }
    smoothingArr = maSeries.toArray();
    if (isBB) {
      const stdevArr = ta.stdev(rviSeries, maLength).toArray();
      bbUpperArr = smoothingArr.map((v, i) => v != null && stdevArr[i] != null ? v + stdevArr[i] * bbMult : null);
      bbLowerArr = smoothingArr.map((v, i) => v != null && stdevArr[i] != null ? v - stdevArr[i] * bbMult : null);
    }
  }
  const rviArr = rviSeries.toArray();
  const applyOffset = (arr) => bars.map((bar, i) => {
    const srcIdx = i - offset;
    return { time: bar.time, value: srcIdx >= 0 && srcIdx < bars.length ? arr[srcIdx] ?? NaN : NaN };
  });
  const rviData = applyOffset(rviArr);
  const maData = applyOffset(smoothingArr);
  const bbUpperData = applyOffset(bbUpperArr);
  const bbLowerData = applyOffset(bbLowerArr);
  const fills = [];
  if (isBB) {
    fills.push({ plot1: "plot2", plot2: "plot3", options: { color: "#089981", transp: 90, title: "BB Background" } });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      "plot0": rviData,
      "plot1": maData,
      "plot2": bbUpperData,
      "plot3": bbLowerData
    },
    fills
  };
}
var RelativeVolatilityIndex = { calculate, metadata, defaultInputs, inputConfig, plotConfig, hlineConfig, fillConfig };
export {
  RelativeVolatilityIndex,
  calculate,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
