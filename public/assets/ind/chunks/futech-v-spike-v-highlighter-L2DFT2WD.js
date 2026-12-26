import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/futech-v-spike-v-highlighter.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  thresholdMultiplier: 1.5,
  lookbackSpike: 10,
  showVolumeSpikeBarColor: true,
  upVolumeSpikeColor: "rgb(246, 255, 0)",
  downVolumeSpikeColor: "rgb(0, 0, 0)",
  lookbackHighlighter: 20,
  showHighlighterColor: true,
  upHighlighterColor: "rgb(2, 36, 255)",
  downHighlighterColor: "rgb(255, 0, 0)"
};
var inputConfig = [
  { id: "thresholdMultiplier", type: "float", title: "Volume Spike - Multiplier", defval: 1.5, min: 1, group: "Volume Spike Settings" },
  { id: "lookbackSpike", type: "int", title: "Volume Spike - Lookback Candles", defval: 10, min: 1, group: "Volume Spike Settings" },
  { id: "showVolumeSpikeBarColor", type: "bool", title: "Show Volume Spike Candles ?", defval: true, group: "Volume Spike Settings" },
  { id: "upVolumeSpikeColor", type: "color", title: "Up Volume Spike Color", defval: "rgb(246, 255, 0)", group: "Volume Spike Settings" },
  { id: "downVolumeSpikeColor", type: "color", title: "Down Volume Spike Color", defval: "rgb(0, 0, 0)", group: "Volume Spike Settings" },
  { id: "lookbackHighlighter", type: "int", title: "Volume Highlighter - Lookback Candles", defval: 20, min: 1, group: "Volume Highlighter Settings" },
  { id: "showHighlighterColor", type: "bool", title: "Show Volume Highlighter in Background ?", defval: true, group: "Volume Highlighter Settings" },
  { id: "upHighlighterColor", type: "color", title: "Up Volume Highlighter Color", defval: "rgb(2, 36, 255)", group: "Volume Highlighter Settings" },
  { id: "downHighlighterColor", type: "color", title: "Down Volume Highlighter Color", defval: "rgb(255, 0, 0)", group: "Volume Highlighter Settings" }
];
var plotConfig = [];
var metadata = {
  title: "FuTech : Volume Spike & Volume Highlighter",
  shortTitle: "FuTech : Volume Spike & Volume Highlighter",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > 1e-10);
var eq = (a, b) => Math.abs(a - b) <= 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ema = taStep.ema(cfg.lookbackSpike);
      const highest = new WindowExtreme(false, cfg.lookbackHighlighter);
      const s = {
        ema,
        highest,
        markers: [],
        barColors: [],
        bgColors: [],
        flags: Array.from({ length: 6 }, () => []),
        times: Array.from({ length: 6 }, () => []),
        steps: [ema, highest],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [...s.times, s.markers, s.barColors, s.bgColors];
      s.series = [...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = b.volume ?? NaN;
      const avgVolume = s.ema.step(v) ?? NaN;
      const highestVolume = s.highest.step(v) ?? NaN;
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const volumeSpike = gt(v, avgVolume * cfg.thresholdMultiplier);
      const isPriceUp = gt(b.close, prevClose);
      const isPriceDown = lt(b.close, prevClose);
      if (cfg.showVolumeSpikeBarColor && volumeSpike && (isPriceUp || isPriceDown)) {
        s.barColors.push({ time: b.time, color: isPriceUp ? cfg.upVolumeSpikeColor : cfg.downVolumeSpikeColor });
      }
      const bigVolumeCondition = eq(v, highestVolume);
      const highlightColor = ge(b.close, b.open) ? cfg.upHighlighterColor : cfg.downHighlighterColor;
      if (cfg.showHighlighterColor && bigVolumeCondition) {
        s.bgColors.push({ time: b.time, color: String(color.new(highlightColor, 90)) });
      }
      if (bigVolumeCondition) {
        s.markers.push({ time: b.time, position: "bottom", shape: "circle", color: highlightColor, size: "small" });
      }
      const flag = (k, f) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(b.time);
      };
      flag(0, volumeSpike);
      flag(1, volumeSpike && isPriceUp);
      flag(2, volumeSpike && isPriceDown);
      flag(3, bigVolumeCondition);
      flag(4, bigVolumeCondition && ge(b.close, b.open));
      flag(5, bigVolumeCondition && lt(b.close, b.open));
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        bgColors: s.bgColors.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "Volume Spike", message: "{{ticker}} Volume Spike detected on {{interval}}" },
  { id: "alert1", title: "Bullish Volume Spike", message: "{{ticker}} Bullish Volume Spike on {{interval}}" },
  { id: "alert2", title: "Bearish Volume Spike", message: "{{ticker}} Bearish Volume Spike on {{interval}}" },
  { id: "alert3", title: "Highest Volume Candle", message: "{{ticker}} Highest Volume candle in lookback period on {{interval}}" },
  { id: "alert4", title: "Bullish Highest Volume Candle", message: "{{ticker}} Bullish Highest Volume candle on {{interval}}" },
  { id: "alert5", title: "Bearish Highest Volume Candle", message: "{{ticker}} Bearish Highest Volume candle on {{interval}}" }
];
var FuTechVSpikeVHighlighter = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  FuTechVSpikeVHighlighter,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
