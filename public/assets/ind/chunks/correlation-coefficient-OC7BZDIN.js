import {
  otherSymbolChart,
  securityOtherValues
} from "./chunk-CQA4RIRQ.js";
import {
  symbolBarsOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/standard/correlation-coefficient.ts
import { ta, Series, getSource } from "oakscriptjs";
var defaultInputs = {
  symbol: "GOOG",
  source: "close",
  length: 20
};
var inputConfig = [
  { id: "symbol", type: "symbol", title: "Symbol", defval: "GOOG", confirm: true },
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "length", type: "int", title: "Length", defval: 20 }
];
var plotConfig = [
  { id: "plot0", title: "Correlation", color: "#2962FF", lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_1", price: 1, color: "#787B86", linestyle: "dashed", linewidth: 1 },
  { id: "hline_0", price: 0, color: "#787B8680", linestyle: "dashed", linewidth: 1 },
  { id: "hline_minus1", price: -1, color: "#787B86", linestyle: "dashed", linewidth: 1 }
];
var metadata = {
  title: "Correlation Coefficient",
  shortTitle: "CC",
  overlay: false
};
function requiredSymbols(inputs = {}, chart) {
  const { symbol } = { ...defaultInputs, ...inputs };
  return [{ symbol, timeframe: chartTimeframe([], chart) }];
}
function sourceOf(bars, source) {
  return bars.map((b) => {
    switch (source) {
      case "open":
        return b.open;
      case "high":
        return b.high;
      case "low":
        return b.low;
      case "hl2":
        return (b.high + b.low) / 2;
      case "hlc3":
        return (b.high + b.low + b.close) / 3;
      case "ohlc4":
        return (b.open + b.high + b.low + b.close) / 4;
      case "hlcc4":
        return (b.high + b.low + b.close + b.close) / 4;
      case "volume":
        return b.volume ?? NaN;
      default:
        return b.close;
    }
  });
}
function calculate(bars, inputs = {}, chart) {
  const { symbol, source, length } = { ...defaultInputs, ...inputs };
  const tf = chartTimeframe(bars, chart);
  const [other] = symbolBarsOf([{ symbol, timeframe: tf }], chart);
  const requested = securityOtherValues(
    bars,
    other,
    "",
    sourceOf(other, source),
    otherSymbolChart(bars, chart),
    { other: chart?.symbolInfo?.(symbol) }
  );
  const correlation = ta.correlation(Series.fromArray(bars, getSource(bars, source)), Series.fromArray(bars, requested), length).toArray();
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: bars.map((b, i) => {
        const v = correlation[i];
        return { time: b.time, value: v === null || v === void 0 || !Number.isFinite(v) ? NaN : v };
      })
    }
  };
}
var CorrelationCoefficient = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig
};
export {
  CorrelationCoefficient,
  calculate,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols
};
