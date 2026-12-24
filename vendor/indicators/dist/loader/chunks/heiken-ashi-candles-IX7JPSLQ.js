// src/community/heiken-ashi-candles.ts
import { color, heikinAshi } from "oakscriptjs";
var defaultInputs = {
  isHA: true
};
var inputConfig = [
  { id: "isHA", type: "bool", title: "HA Candles", defval: true }
];
var plotConfig = [];
var plotCandleConfig = [
  { id: "candles", title: "Heiken Ashi" }
];
var metadata = {
  title: "Heiken Ashi Candles",
  shortTitle: "Heiken Ashi",
  overlay: true
};
var DEFAULT_WICK = "#363A45";
function calculate(bars, inputs = {}) {
  const { isHA } = { ...defaultInputs, ...inputs };
  const src = isHA ? heikinAshi(bars) : bars;
  const candles = src.map((b) => {
    const col = b.close - b.open > 1e-10 ? color.green : color.red;
    return {
      time: b.time,
      open: b.open,
      high: b.high,
      low: b.low,
      close: b.close,
      color: col,
      wickColor: DEFAULT_WICK,
      borderColor: color.black
    };
  });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    plotCandles: { candles }
  };
}
var HeikenAshiCandles = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  plotCandleConfig
};
export {
  HeikenAshiCandles,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
