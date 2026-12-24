import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/bar-replay-fix.ts
var defaultInputs = {
  bullishColor: "#43465100",
  bearishColor: "#434651",
  dojiColor: "#434651",
  bullishWickColor: "#434651",
  bearishWickColor: "#434651",
  dojiWickColor: "#434651",
  bullishBorderColor: "#434651",
  bearishBorderColor: "#434651",
  dojiBorderColor: "#434651"
};
var inputConfig = [
  { id: "bullishColor", type: "color", title: "Candle Body Color", defval: "#43465100", inline: "color" },
  { id: "bearishColor", type: "color", title: "", defval: "#434651", inline: "color" },
  {
    id: "dojiColor",
    type: "color",
    title: "",
    defval: "#434651",
    inline: "color",
    tooltip: "Bullish / Bearish / Doji Candle Body Color"
  },
  { id: "bullishWickColor", type: "color", title: "Candle Wick Color", defval: "#434651", inline: "wickcolor" },
  { id: "bearishWickColor", type: "color", title: "", defval: "#434651", inline: "wickcolor" },
  {
    id: "dojiWickColor",
    type: "color",
    title: "",
    defval: "#434651",
    inline: "wickcolor",
    tooltip: "Bullish / Bearish / Doji Candle Wick Color"
  },
  { id: "bullishBorderColor", type: "color", title: "Candle Border Color", defval: "#434651", inline: "bordercolor" },
  { id: "bearishBorderColor", type: "color", title: "", defval: "#434651", inline: "bordercolor" },
  {
    id: "dojiBorderColor",
    type: "color",
    title: "",
    defval: "#434651",
    inline: "bordercolor",
    tooltip: "Bullish / Bearish / Doji Candle Border Color"
  }
];
var plotConfig = [];
var plotCandleConfig = [
  { id: "candles", title: "Previous Bar Candles" }
];
var metadata = {
  title: "Bar Replay Fix",
  shortTitle: "Bar Replay Fix",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = { candles: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.candles];
      return s;
    },
    bar(s, i, bars) {
      if (i < 1)
        return;
      const p = bars[i - 1];
      const bull = gt(p.close, p.open);
      const bear = lt(p.close, p.open);
      s.candles.push({
        time: bars[i].time,
        open: p.open,
        high: p.high,
        low: p.low,
        close: p.close,
        color: bull ? cfg.bullishColor : bear ? cfg.bearishColor : cfg.dojiColor,
        wickColor: bull ? cfg.bullishWickColor : bear ? cfg.bearishWickColor : cfg.dojiWickColor,
        borderColor: bull ? cfg.bullishBorderColor : bear ? cfg.bearishBorderColor : cfg.dojiBorderColor
      });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        plotCandles: { candles: s.candles.slice() }
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var BarReplayFix = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, plotCandleConfig };
export {
  BarReplayFix,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
