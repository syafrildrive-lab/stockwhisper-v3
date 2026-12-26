// src/standard/bollinger-bars.ts
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [];
var plotCandleConfig = [
  { id: "wicks", title: "Bollinger Bars Wicks" },
  { id: "body", title: "Bollinger Bars Body" }
];
var metadata = {
  title: "Bollinger Bars",
  shortTitle: "BB Bars",
  overlay: true
};
function calculate(bars, _inputs = {}) {
  const wicks = bars.map((b) => ({
    time: b.time,
    open: b.high,
    high: b.high,
    low: b.low,
    close: b.low,
    color: "#0D349E",
    // reference: wickcolor transparent on both series (the wick candles draw the high-low range as their body)
    wickColor: "rgba(0,0,0,0)",
    borderColor: "#0D349E"
  }));
  const body = bars.map((b) => {
    const col = b.close > b.open ? "#089981" : "#F23645";
    return {
      time: b.time,
      open: b.open,
      high: b.high,
      low: b.low,
      close: b.close,
      color: col,
      wickColor: "rgba(0,0,0,0)",
      borderColor: col
    };
  });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    plotCandles: { wicks, body }
  };
}
var BollingerBars = { calculate, metadata, defaultInputs, inputConfig, plotConfig, plotCandleConfig };
export {
  BollingerBars,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
