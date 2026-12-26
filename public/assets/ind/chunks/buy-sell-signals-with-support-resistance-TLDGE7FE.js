import {
  otherSymbolChart,
  securityOtherValues
} from "./chunk-CQA4RIRQ.js";
import {
  symbolBarsOf
} from "./chunk-H55OUSQC.js";
import "./chunk-CWB3MYXU.js";

// src/community/buy-sell-signals-with-support-resistance.ts
import {
  ta,
  callsite,
  Series
} from "oakscriptjs";
var defaultInputs = {
  ma1: 12,
  ma2: 26,
  symbol: "NA",
  lookback: 20
};
var inputConfig = [
  { id: "ma1", type: "int", title: "Short MA Period", defval: 12 },
  { id: "ma2", type: "int", title: "Long MA Period", defval: 26 },
  { id: "symbol", type: "string", title: "Ticker Symbol", defval: "NA" },
  { id: "lookback", type: "int", title: "Lookback Period for S&R", defval: 20 }
];
var BLUE = "#2962FF";
var GREEN = "#4CAF50";
var RED = "#FF5252";
var ORANGE = "#FF9800";
var PURPLE = "#9C27B0";
var GRAY = "#787B86";
var plotConfig = [
  { id: "plot0", title: "Close Price", color: BLUE, lineWidth: 1 },
  { id: "plot1", title: "MACD Oscillator", color: RED, lineWidth: 1, style: "histogram" },
  { id: "plot2", title: "Short MA", color: ORANGE, lineWidth: 1 },
  { id: "plot3", title: "Long MA", color: PURPLE, lineWidth: 1 },
  { id: "plot4", title: "Swing High", color: RED, lineWidth: 2, style: "stepline_diamond" },
  { id: "plot5", title: "Swing Low", color: GREEN, lineWidth: 2, style: "stepline_diamond" }
];
var shapeConfig = [
  { id: "shape0", kind: "shape", title: "Long Signal", style: "triangleup", location: "belowbar", color: GREEN, size: "small" },
  { id: "shape1", kind: "shape", title: "Short Signal", style: "triangledown", location: "abovebar", color: RED, size: "small" }
];
var metadata = {
  title: "buy/sell signals with Support/Resistance (InvestYourAsset)",
  shortTitle: "buy/sell signals with Support/Resistance (InvestYourAsset)",
  overlay: true
};
function requiredSymbols(inputs = {}) {
  return [{ symbol: { ...defaultInputs, ...inputs }.symbol, timeframe: "D" }];
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const [daily] = symbolBarsOf(requiredSymbols(cfg), chart);
  const data = securityOtherValues(
    bars,
    daily,
    "D",
    daily.map((b) => b.close),
    otherSymbolChart(bars, chart),
    { other: chart?.symbolInfo?.(cfg.symbol) }
  );
  const close = new Series(bars, (b) => b.close);
  const shortMa = A(ta.sma(close, cfg.ma1));
  const longMa = A(ta.sma(close, cfg.ma2));
  const swingHigh = A(ta.pivothigh(new Series(bars, (b) => b.high), cfg.lookback, cfg.lookback));
  const swingLow = A(ta.pivotlow(new Series(bars, (b) => b.low), cfg.lookback, cfg.lookback));
  const over = callsite.crossover();
  const under = callsite.crossunder();
  const markers = [];
  const val = (v) => Number.isFinite(v) ? v : NaN;
  const plot0 = [], plot1 = [], plot2 = [], plot3 = [], plot4 = [], plot5 = [];
  for (let i = 0; i < n; i++) {
    const t = bars[i].time;
    const positions = over(shortMa[i], longMa[i]);
    const signals = positions ? 1 : under(shortMa[i], longMa[i]) ? -1 : 0;
    if (signals === 1) {
      markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: GREEN, size: "small", id: "shape0" });
    } else if (signals === -1) {
      markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: RED, size: "small", id: "shape1" });
    }
    plot0.push({ time: t, value: val(data[i]) });
    plot1.push({ time: t, value: val(shortMa[i] - longMa[i]) });
    plot2.push({ time: t, value: val(shortMa[i]) });
    plot3.push({ time: t, value: val(longMa[i]) });
    plot4.push({ time: t, value: val(swingHigh[i]) });
    plot5.push({ time: t, value: val(swingLow[i]) });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1, plot2, plot3, plot4, plot5 },
    hlines: [{ value: 0, options: { title: "Zero Line", color: GRAY, linestyle: "dashed", linewidth: 1 } }],
    markers
  };
}
var BuySellSignalsWithSupportResistance = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  shapeConfig,
  requiredSymbols
};
export {
  BuySellSignalsWithSupportResistance,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols,
  shapeConfig
};
