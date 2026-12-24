import {
  otherSymbolChart,
  securityOtherValues
} from "./chunk-CQA4RIRQ.js";
import {
  currencyOf,
  tickeridOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/standard/24-hour-volume.ts
import {
  array,
  mapToChart,
  timeframe
} from "oakscriptjs";
var defaultInputs = {
  price: "close",
  currency: "Default"
};
var inputConfig = [
  {
    id: "price",
    type: "source",
    title: "Price Source",
    defval: "close",
    tooltip: "Multiplier that turns a volume counted in base units into a value in price units."
  },
  {
    id: "currency",
    type: "string",
    title: "Target Currency",
    defval: "Default",
    options: ["Default", "USD", "EUR", "CAD", "JPY", "GBP", "HKD", "CNY", "NZD", "RUB"],
    display: "data_window"
  }
];
var plotConfig = [
  { id: "plot0", title: "24H Volume", color: "#2962FF", lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "24-hour Volume",
  shortTitle: "24H Vol",
  overlay: false
};
var NO_VOLUME_ERROR = "This symbol has no volume data.";
var MS_IN_24H = 24 * 60 * 60 * 1e3;
function sumVolTimeframe(chartTf) {
  if (chartTf === "")
    return "";
  const info = timeframe.info(chartTf);
  return info.isminutes || info.isseconds ? "1" : info.isdaily ? "5" : "60";
}
function requestKind(chartTf, tf) {
  if (tf === "")
    return "chart";
  const a = timeframe.in_seconds(tf);
  const b = timeframe.in_seconds(chartTf);
  return a === b ? "chart" : a < b ? "lower" : "higher";
}
function requiredSymbols(_inputs = {}, chart) {
  const chartTf = chartTimeframe([], chart);
  const tf = sumVolTimeframe(chartTf);
  return requestKind(chartTf, tf) === "lower" ? [{ symbol: tickeridOf(chart), timeframe: tf }] : [];
}
function sourceOf(b, source) {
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
}
function sum24hVol(bars, values, unitMs) {
  const out = [];
  let first = 0;
  for (let i = 0; i < bars.length; i++) {
    while (i - first + 1 > 1 && (bars[i].time - bars[first].time) * unitMs >= MS_IN_24H)
      first++;
    out.push(array.sum(values.slice(first, i + 1)));
  }
  return out;
}
function calculate(bars, inputs = {}, chart) {
  const { price, currency: currencyInput } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const cumVol = bars.reduce((s, b) => s + (Number.isNaN(b.volume ?? NaN) ? 0 : b.volume), 0);
  if (n > 0 && Math.abs(cumVol) <= 1e-10)
    throw new Error(NO_VOLUME_ERROR);
  if (currencyInput !== "Default" && currencyInput !== currencyOf(chart)) {
    throw new Error(`24-hour Volume: the conversion to the target currency ${currencyInput} needs daily exchange rates that are not available; use "Default".`);
  }
  const exprOf = (series) => series.map((b) => sourceOf(b, price) * (b.volume ?? NaN));
  const unitMs = (chart?.timeUnit ?? (n > 0 && bars[0].time >= 1e12 ? "ms" : "s")) === "ms" ? 1 : 1e3;
  const chartTf = chartTimeframe(bars, chart);
  const tf = sumVolTimeframe(chartTf);
  const kind = requestKind(chartTf, tf);
  let vol24h;
  const symbol = tickeridOf(chart);
  const lower = kind === "lower" ? chart?.bars?.(symbol, tf) : void 0;
  if (lower) {
    vol24h = securityOtherValues(
      bars,
      lower,
      tf,
      sum24hVol(lower, exprOf(lower), unitMs),
      otherSymbolChart(bars, chart),
      { other: chart?.symbolInfo?.(symbol) }
    );
  } else if (kind === "higher") {
    const htf = higherTimeframeBars(bars, tf, chart);
    vol24h = mapToChart(sum24hVol(htf.htf, exprOf(htf.htf), unitMs), htf.group, htf.latest, false, false);
  } else {
    vol24h = sum24hVol(bars, exprOf(bars), unitMs);
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      // plot(vol24h, title = "24H Volume", style = plot.style_columns)
      plot0: bars.map((b, i) => ({ time: b.time, value: Number.isFinite(vol24h[i]) ? vol24h[i] : NaN }))
    }
  };
}
var TwentyFourHourVolume = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TwentyFourHourVolume,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols
};
