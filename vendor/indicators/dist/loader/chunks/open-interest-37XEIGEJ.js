import {
  otherSymbolChart,
  securityOther
} from "./chunk-CQA4RIRQ.js";
import {
  symbolBarsOf,
  tickeridOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/standard/open-interest.ts
import { timeframe } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var RISING = "#089981";
var FALLING = "#F23645";
var plotConfig = [
  { id: "plot0", title: "Open Interest", color: "#2962FF", lineWidth: 4, style: "stepline", palette: [RISING, FALLING] }
];
var plotCandleConfig = [
  { id: "oi", title: "Open Interest" }
];
var metadata = {
  title: "Open Interest",
  shortTitle: "OI",
  overlay: false,
  format: "volume"
};
function openInterestSymbol(chart) {
  const id = tickeridOf(chart);
  return id ? `${id}_OI` : "";
}
function requiredSymbols(_inputs = {}, chart) {
  const symbol = openInterestSymbol(chart);
  return symbol ? [{ symbol, timeframe: chartTimeframe([], chart) }] : [];
}
function singleValued(bars) {
  return bars.every((b) => !b.open || b.open === b.high && b.high === b.low && b.low === b.close);
}
function calculate(bars, _inputs = {}, chart) {
  const meta = { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay };
  const symbol = openInterestSymbol(chart);
  if (bars.length === 0)
    return { metadata: meta, plots: { plot0: [] }, plotCandles: { oi: [] } };
  if (!symbol)
    throw new Error("Open Interest: the chart symbol is not known.");
  const chartTf = chartTimeframe(bars, chart);
  let tf = chartTf;
  let oi = symbolBarsOf([{ symbol, timeframe: tf }], chart)[0];
  const info = chartTf ? timeframe.info(chartTf) : null;
  if (oi.length === 0 && info && (info.isminutes || info.isseconds)) {
    tf = "1D";
    oi = symbolBarsOf([{ symbol, timeframe: tf }], chart)[0];
  }
  if (oi.length === 0)
    throw new Error(`No open interest data for ${symbol}.`);
  const index = securityOther(bars, oi, tf === chartTf ? "" : tf, otherSymbolChart(bars, chart), { other: chart?.symbolInfo?.(symbol) });
  const rising = (j) => j > 0 && oi[j].close > oi[j - 1].close;
  const line = singleValued(oi.length > 1 ? oi.slice(0, -1) : oi);
  const plot0 = bars.map((b, i) => {
    const j = index[i];
    return { time: b.time, value: line && j >= 0 ? oi[j].close : NaN, color: rising(j) ? RISING : FALLING };
  });
  const candles = [];
  if (!line) {
    bars.forEach((b, i) => {
      const j = index[i];
      if (j < 0)
        return;
      const color = rising(j) ? RISING : FALLING;
      candles.push({ time: b.time, open: oi[j].open, high: oi[j].high, low: oi[j].low, close: oi[j].close, color, borderColor: color, wickColor: color });
    });
  }
  return { metadata: meta, plots: { plot0 }, plotCandles: { oi: candles } };
}
var OpenInterest = { calculate, metadata, defaultInputs, inputConfig, plotConfig, plotCandleConfig, requiredSymbols };
export {
  OpenInterest,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  openInterestSymbol,
  plotCandleConfig,
  plotConfig,
  requiredSymbols
};
