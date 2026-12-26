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

// src/community/btcusdshorts-btcusdlongs-bitfinex-btc-shorts.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var RED = String(color.new("#FF0000", 35));
var GREEN = String(color.new("#008000", 35));
var plotConfig = [
  { id: "plot0", title: "Bitfinex Shorts", color: RED, lineWidth: 1 },
  { id: "plot1", title: "Bitfinex Longs", color: GREEN, lineWidth: 1 }
];
var metadata = {
  title: "BTCUSDSHORTS BTCUSDLONGS - Bitfinex BTC Shorts & Longs",
  shortTitle: "BTCUSDSHORTS BTCUSDLONGS - Bitfinex BTC Shorts & Longs",
  overlay: false
};
var SHORTS = "BITFINEX:BTCUSDSHORTS";
var LONGS = "BITFINEX:BTCUSDLONGS";
function requiredSymbols(_inputs = {}, chart) {
  const tf = chartTimeframe([], chart);
  return [{ symbol: SHORTS, timeframe: tf }, { symbol: LONGS, timeframe: tf }];
}
function calculate(bars, _inputs = {}, chart) {
  const tf = chartTimeframe(bars, chart);
  const [shortBars, longBars] = symbolBarsOf([{ symbol: SHORTS, timeframe: tf }, { symbol: LONGS, timeframe: tf }], chart);
  const closes = (other) => other.map((b) => b.close);
  const shorts = securityOtherValues(bars, shortBars, "", closes(shortBars), otherSymbolChart(bars, chart), { other: chart?.symbolInfo?.(SHORTS) }).map((v) => Math.pow(v, 1));
  const longs = securityOtherValues(bars, longBars, "", closes(longBars), otherSymbolChart(bars, chart), { other: chart?.symbolInfo?.(LONGS) }).map((v) => Math.pow(v, 1));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: bars.map((b, i) => ({ time: b.time, value: shorts[i] })),
      plot1: bars.map((b, i) => ({ time: b.time, value: longs[i] }))
    }
  };
}
var BitfinexBtcShortsLongs = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  requiredSymbols
};
export {
  BitfinexBtcShortsLongs,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols
};
