import {
  lowerTimeframe,
  upDownVolumeOfChartBars
} from "./chunk-A7RLO2VJ.js";
import {
  periodStarts
} from "./chunk-CWB3MYXU.js";

// src/standard/cumulative-volume-delta.ts
var defaultInputs = {
  anchorTimeframe: "1D",
  useCustomTimeframe: false,
  lowerTimeframe: "1"
};
var LOWER_TF_TOOLTIP = "The indicator scans lower timeframe data to approximate up and down volume used in the delta calculation. By default, the timeframe is chosen automatically. These inputs override this with a custom timeframe. \n\nHigher timeframes provide more historical data, but the data will be less precise.";
var inputConfig = [
  { id: "anchorTimeframe", type: "timeframe", title: "Anchor period", defval: "1D" },
  { id: "useCustomTimeframe", type: "bool", title: "Use custom timeframe", defval: false, tooltip: LOWER_TF_TOOLTIP, display: "none" },
  { id: "lowerTimeframe", type: "timeframe", title: "Timeframe", defval: "1", active: "useCustomTimeframe" }
];
var plotConfig = [];
var plotCandleConfig = [
  { id: "cvd", title: "CVD" }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, color: "#787B86", linestyle: "dashed", title: "Zero" }
];
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var metadata = {
  title: "Cumulative Volume Delta",
  shortTitle: "CVD",
  overlay: false
};
function calculate(bars, inputs = {}, chart) {
  const { anchorTimeframe, useCustomTimeframe, lowerTimeframe: customTimeframe } = { ...defaultInputs, ...inputs };
  const { exact } = lowerTimeframe(bars, useCustomTimeframe, customTimeframe, chart);
  const exactDelta = exact ? upDownVolumeOfChartBars(bars).delta : [];
  const starts = periodStarts(bars, anchorTimeframe, chart);
  const candles = [];
  let lastVolume = 0;
  for (let i = 0; i < bars.length; i++) {
    const bar = bars[i];
    const volume = bar.volume ?? 0;
    let delta;
    if (exact) {
      delta = exactDelta[i];
    } else if (bar.close > bar.open) {
      delta = volume;
    } else if (bar.close < bar.open) {
      delta = -volume;
    } else {
      delta = 0;
    }
    const anchorChange = i === 0 || starts[i] !== starts[i - 1];
    const openVolume = anchorChange ? 0 : lastVolume;
    const hiVolume = openVolume + Math.max(delta, 0);
    const loVolume = openVolume + Math.min(delta, 0);
    lastVolume = openVolume + delta;
    const col = ge(lastVolume, openVolume) ? "#089981" : "#F23645";
    candles.push({
      time: bar.time,
      open: openVolume,
      high: hiVolume,
      low: loVolume,
      close: lastVolume,
      color: col,
      borderColor: col,
      wickColor: col
    });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    plotCandles: { cvd: candles }
  };
}
var CumulativeVolumeDelta = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  plotCandleConfig,
  hlineConfig
};
export {
  CumulativeVolumeDelta,
  calculate,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
