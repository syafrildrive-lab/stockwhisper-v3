import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/engulfing-sweeps-milana-trades.ts
import { color } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  displayStyle: "Highlight Candle",
  bullColor: color.green,
  bearColor: color.red,
  candleOpacity: 60,
  useVolumeFilter: false,
  volumePeriod: 20,
  volumeMult: 1.5
};
var inputConfig = [
  { id: "displayStyle", type: "string", title: "Display Style", defval: "Highlight Candle", options: ["Arrow", "Highlight Candle"] },
  { id: "bullColor", type: "color", title: "Bullish Color", defval: color.green },
  { id: "bearColor", type: "color", title: "Bearish Color", defval: color.red },
  { id: "candleOpacity", type: "int", title: "Candle Highlight Opacity", defval: 60, min: 0, max: 100 },
  { id: "useVolumeFilter", type: "bool", title: "Strong Only (Volume Filter)", defval: false },
  { id: "volumePeriod", type: "int", title: "Volume MA Period", defval: 20, min: 1 },
  { id: "volumeMult", type: "float", title: "Volume Multiplier", defval: 1.5, min: 1, step: 0.1 }
];
var plotConfig = [];
var metadata = {
  title: "Engulfing Sweeps - Milana Trades",
  shortTitle: "Engulfing Sweeps - Milana Trades",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const showArrow = cfg.displayStyle === "Arrow";
  const showCandle = cfg.displayStyle === "Highlight Candle";
  const bullHighlight = String(color.new(cfg.bullColor, cfg.candleOpacity));
  const bearHighlight = String(color.new(cfg.bearColor, cfg.candleOpacity));
  return {
    init() {
      const avgVolume = new WindowSma(cfg.volumePeriod);
      const s = {
        avgVolume,
        markers: [],
        barColors: [],
        alertCalls: [],
        flags: [[], []],
        times: [[], []],
        steps: [avgVolume],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.barColors, s.alertCalls, ...s.times];
      s.series = s.flags;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const avgVolume = s.avgVolume.step(b.volume ?? NaN);
      const prevHigh = i >= 1 ? bars[i - 1].high : NaN;
      const prevLow = i >= 1 ? bars[i - 1].low : NaN;
      const prevOpen = i >= 1 ? bars[i - 1].open : NaN;
      const isHugeVolume = gt(b.volume ?? NaN, avgVolume * cfg.volumeMult);
      const bullishEngulfing = lt(b.low, prevLow) && gt(b.close, prevOpen);
      const bearishEngulfing = gt(b.high, prevHigh) && lt(b.close, prevOpen);
      const bullishConfirmed = cfg.useVolumeFilter ? bullishEngulfing && isHugeVolume : bullishEngulfing;
      const bearishConfirmed = cfg.useVolumeFilter ? bearishEngulfing && isHugeVolume : bearishEngulfing;
      s.flags[0][i] = bullishConfirmed;
      s.flags[1][i] = bearishConfirmed;
      if (bullishConfirmed)
        s.times[0].push(b.time);
      if (bearishConfirmed)
        s.times[1].push(b.time);
      if (bullishConfirmed)
        s.alertCalls.push({ time: b.time, message: "Bullish Engulfing pattern detected!", freq: "once_per_bar_close" });
      if (bearishConfirmed)
        s.alertCalls.push({ time: b.time, message: "Bearish Engulfing pattern detected!", freq: "once_per_bar_close" });
      if (showArrow && bullishConfirmed) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "arrowUp", color: cfg.bullColor, size: "tiny" });
      }
      if (showArrow && bearishConfirmed) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "arrowDown", color: cfg.bearColor, size: "tiny" });
      }
      if (showCandle && bullishConfirmed)
        s.barColors.push({ time: b.time, color: bullHighlight });
      else if (showCandle && bearishConfirmed)
        s.barColors.push({ time: b.time, color: bearHighlight });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        // alertcondition(bullishConfirmed, ...) / alertcondition(bearishConfirmed, ...)
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1])),
        alertCalls: s.alertCalls.slice()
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
  { id: "alert0", title: "Bullish Engulfing Alert", message: "Bullish Engulfing pattern detected!" },
  { id: "alert1", title: "Bearish Engulfing Alert", message: "Bearish Engulfing pattern detected!" }
];
var EngulfingSweepsMilanaTrades = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  hasAlertFunction
};
export {
  EngulfingSweepsMilanaTrades,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
