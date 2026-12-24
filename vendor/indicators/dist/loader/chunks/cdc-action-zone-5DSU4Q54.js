import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cdc-action-zone.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  source: "ohlc4",
  shortPeriod: 12,
  longPeriod: 26
};
var inputConfig = [
  { id: "source", type: "source", title: "Source", defval: "ohlc4" },
  { id: "shortPeriod", type: "int", title: "Short MA Period", defval: 12, min: 1 },
  { id: "longPeriod", type: "int", title: "Long MA Period", defval: 26, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Fast", color: "#EF5350", lineWidth: 1 },
  { id: "plot1", title: "Slow", color: "#2962FF", lineWidth: 2 }
];
var metadata = {
  title: "CDC Action Zone",
  shortTitle: "CDC",
  overlay: true
};
function study(inputs) {
  const { source, shortPeriod, longPeriod } = { ...defaultInputs, ...inputs };
  const value = barSource(source);
  return {
    fullRunReason: () => isBarSource(source) ? null : "source of another study",
    init() {
      const ap = taStep.ema(2);
      const fast = taStep.ema(shortPeriod);
      const slow = taStep.ema(longPeriod);
      const s = {
        ap,
        fast,
        slow,
        fastData: [],
        slowData: [],
        fillColors: [],
        barColors: [],
        steps: [ap, fast, slow],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = [s.fastData, s.slowData, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const apv = s.ap.step(value(bars[i]));
      const fv = s.fast.step(apv);
      const sv = s.slow.step(apv);
      s.fastData[i] = { time, value: i < longPeriod ? NaN : fv ?? NaN };
      s.slowData[i] = { time, value: i < longPeriod ? NaN : sv ?? NaN };
      if (i < longPeriod) {
        s.fillColors[i] = "transparent";
        return;
      }
      const f = fv ?? 0;
      const s2 = sv ?? 0;
      const a = apv ?? 0;
      const bullish = f > s2;
      let color;
      if (bullish && a > f)
        color = "#00FF00";
      else if (bullish && a <= f)
        color = "#FFFF00";
      else if (!bullish && a < f)
        color = "#FF0000";
      else
        color = "#0000FF";
      s.barColors.push({ time, color });
      s.fillColors[i] = color + "40";
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.fastData.slice(), "plot1": s.slowData.slice() },
        fills: [{ plot1: "plot0", plot2: "plot1", colors: s.fillColors.slice() }],
        barColors: s.barColors.slice()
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
var CDCActionZone = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CDCActionZone,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
