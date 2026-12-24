import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/madrid-ma-ribbon.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  maType: "ema",
  src: "close"
};
var inputConfig = [
  { id: "maType", type: "string", title: "MA Type", defval: "ema", options: ["sma", "ema"] },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var lengths = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100];
var colors = [
  "#64DD17",
  "#76FF03",
  "#AEEA00",
  "#C6FF00",
  "#FFD600",
  "#FFAB00",
  "#FF6D00",
  "#FF3D00",
  "#DD2C00",
  "#B71C1C",
  "#880E4F",
  "#AD1457",
  "#C62828",
  "#D32F2F",
  "#E53935",
  "#F44336",
  "#EF5350",
  "#E57373",
  "#D50000",
  "#B71C1C"
];
var plotConfig = lengths.map((len, idx) => ({
  id: `plot${idx}`,
  title: `MA ${len}`,
  color: colors[idx],
  lineWidth: idx === 0 || idx === 19 ? 3 : 1
}));
var metadata = {
  title: "Madrid MA Ribbon",
  shortTitle: "MAR",
  overlay: true
};
function maColor(maVal, prevMaVal, ma100Val) {
  const diff = maVal - prevMaVal;
  if (diff >= 0 && maVal > ma100Val)
    return "#00FF00";
  if (diff < 0 && maVal > ma100Val)
    return "#800000";
  if (diff <= 0 && maVal < ma100Val)
    return "#FF0000";
  if (diff >= 0 && maVal < ma100Val)
    return "#008000";
  return "#808080";
}
function study(inputs) {
  const { maType, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const warmup = lengths[lengths.length - 1];
  const last = lengths.length - 1;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const mas = lengths.map((len) => maType === "ema" ? taStep.ema(len) : new WindowSma(len));
      const s = {
        mas,
        values: lengths.map(() => []),
        plots: lengths.map(() => []),
        steps: mas,
        vars: {},
        lists: [],
        series: []
      };
      s.series = [...s.values, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const x = value(bars[i]);
      for (let idx = 0; idx < lengths.length; idx++)
        s.values[idx][i] = s.mas[idx].step(x);
      const ref = s.values[last][i];
      for (let idx = 0; idx < lengths.length; idx++) {
        const arr = s.values[idx];
        const v = arr[i];
        if (i < warmup) {
          s.plots[idx][i] = { time, value: NaN };
          continue;
        }
        const prev = i > 0 ? arr[i - 1] : v;
        s.plots[idx][i] = { time, value: v, color: maColor(v, prev, ref) };
      }
    },
    result(s) {
      const plots = {};
      for (let idx = 0; idx < lengths.length; idx++)
        plots[`plot${idx}`] = s.plots[idx].slice();
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots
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
var MadridMaRibbon = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MadridMaRibbon,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
