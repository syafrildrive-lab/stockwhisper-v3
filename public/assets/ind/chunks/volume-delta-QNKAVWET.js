import {
  lowerTimeframe
} from "./chunk-A7RLO2VJ.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/volume-delta.ts
var defaultInputs = {
  useCustomTimeframe: false,
  lowerTimeframe: "1"
};
var LOWER_TF_TOOLTIP = "The indicator scans lower timeframe data to approximate up and down volume used in the delta calculation. By default, the timeframe is chosen automatically. These inputs override this with a custom timeframe. \n\nHigher timeframes provide more historical data, but the data will be less precise.";
var inputConfig = [
  { id: "useCustomTimeframe", type: "bool", title: "Use custom timeframe", defval: false, tooltip: LOWER_TF_TOOLTIP, display: "none" },
  { id: "lowerTimeframe", type: "timeframe", title: "Timeframe", defval: "1", active: "useCustomTimeframe" }
];
var plotConfig = [];
var plotCandleConfig = [
  { id: "delta", title: "Volume Delta" }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, color: "#787B86", linestyle: "dashed", title: "Zero" }
];
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var metadata = {
  title: "Volume Delta",
  shortTitle: "Vol Delta",
  overlay: false
};
function study(inputs) {
  const { useCustomTimeframe, lowerTimeframe: customTimeframe } = { ...defaultInputs, ...inputs };
  let exact = false;
  return {
    // the chart timeframe comes from the bar gaps (or the chart context)
    key: (bars, chart) => chartTimeframe(bars, chart),
    init(bars, chart) {
      exact = lowerTimeframe(bars, useCustomTimeframe, customTimeframe, chart).exact;
      const s = { candles: [], steps: [], vars: { isBuyVolume: true }, lists: [], series: [] };
      s.series = [s.candles];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const volume = bar.volume ?? 0;
      let delta;
      if (exact) {
        const prevClose = i > 0 ? bars[i - 1].close : NaN;
        const v = s.vars;
        if (gt(bar.close, bar.open))
          v.isBuyVolume = true;
        else if (gt(bar.open, bar.close))
          v.isBuyVolume = false;
        else if (gt(bar.close, prevClose))
          v.isBuyVolume = true;
        else if (gt(prevClose, bar.close))
          v.isBuyVolume = false;
        const pos = v.isBuyVolume ? volume : 0;
        const neg = v.isBuyVolume ? 0 : -volume;
        delta = pos + neg;
      } else if (bar.close > bar.open) {
        delta = volume;
      } else if (bar.close < bar.open) {
        delta = -volume;
      } else {
        delta = 0;
      }
      const col = gt(delta, 0) ? "#089981" : "#F23645";
      s.candles[i] = {
        time: bar.time,
        open: 0,
        high: Math.max(0, delta),
        low: Math.min(0, delta),
        close: delta,
        color: col,
        borderColor: col,
        wickColor: col
      };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        plotCandles: { delta: s.candles.slice() }
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var VolumeDelta = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  plotCandleConfig,
  hlineConfig
};
export {
  VolumeDelta,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
