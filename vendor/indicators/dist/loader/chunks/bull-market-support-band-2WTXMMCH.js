import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/community/bull-market-support-band.ts
import {
  ta,
  Series,
  timeframe,
  mapToChart
} from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var SMA_COLOR = "#FF5252";
var EMA_COLOR = "#4CAF50";
var FILL_COLOR = "rgba(255, 152, 0, 0.25)";
var plotConfig = [
  { id: "plot0", title: "20w SMA", color: SMA_COLOR, lineWidth: 1 },
  { id: "plot1", title: "21w EMA", color: EMA_COLOR, lineWidth: 1 }
];
var fillConfig = [
  { id: "fill0", plot1: "plot0", plot2: "plot1", title: "Plots Background", palette: [FILL_COLOR] }
];
var metadata = {
  title: "Bull Market Support Band",
  shortTitle: "Bull Market Support Band",
  overlay: true
};
var TF = "W";
function calculate(bars, _inputs = {}, chart) {
  const n = bars.length;
  const smaLength = 20;
  const emaLength = 21;
  const chartTf = chartTimeframe(bars, chart);
  let sma = [];
  let ema = [];
  if (n > 0) {
    if (chartTf === "" || timeframe.in_seconds(TF) === timeframe.in_seconds(chartTf)) {
      const close = Series.fromArray(bars, bars.map((b) => b.close));
      sma = ta.sma(close, smaLength).toArray().map((v) => v ?? NaN);
      ema = ta.ema(close, emaLength).toArray().map((v) => v ?? NaN);
    } else if (timeframe.in_seconds(TF) < timeframe.in_seconds(chartTf)) {
      throw new Error(`Bull Market Support Band: the chart timeframe "${chartTf}" is above the script timeframe "W"`);
    } else {
      const { htf, group, latest } = higherTimeframeBars(bars, TF, chart);
      const close = Series.fromArray(htf, htf.map((b) => b.close));
      const smaW = ta.sma(close, smaLength).toArray().map((v) => v ?? NaN);
      const emaW = ta.ema(close, emaLength).toArray().map((v) => v ?? NaN);
      sma = mapToChart(smaW, group, latest, false, true);
      ema = mapToChart(emaW, group, latest, false, true);
    }
  }
  const points = (values, col) => values.map((value, i) => ({ time: bars[i].time, value, color: col }));
  const fills = [
    {
      id: "fill0",
      plot1: "plot0",
      plot2: "plot1",
      options: { title: "Plots Background", color: FILL_COLOR, fillgaps: true }
    }
  ];
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: points(sma, SMA_COLOR), plot1: points(ema, EMA_COLOR) },
    fills
  };
}
var BullMarketSupportBand = { calculate, metadata, defaultInputs, inputConfig, plotConfig, fillConfig };
export {
  BullMarketSupportBand,
  calculate,
  defaultInputs,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig
};
