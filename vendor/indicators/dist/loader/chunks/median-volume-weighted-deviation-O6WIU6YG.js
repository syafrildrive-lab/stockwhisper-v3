import {
  WindowSum,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/median-volume-weighted-deviation.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  n: 14,
  m: 2,
  k: 1.7,
  barOn: true,
  bandOn: false,
  bgOn: false
};
var inputConfig = [
  { id: "n", type: "int", title: "Lookback", defval: 14, min: 1, group: "~~~~~~ Inputs ~~~~~~" },
  { id: "m", type: "int", title: "Median StDev", defval: 2, min: 1, group: "~~~~~~ Inputs ~~~~~~" },
  { id: "k", type: "float", title: "StDev Multiplier", defval: 1.7, min: 0.1, step: 0.1, group: "~~~~~~ Inputs ~~~~~~" },
  { id: "barOn", type: "bool", title: "Bar Color", defval: true, group: "~~~~~~ Plots ~~~~~~" },
  { id: "bandOn", type: "bool", title: "Bands", defval: false, group: "~~~~~~ Plots ~~~~~~" },
  { id: "bgOn", type: "bool", title: "Background Color", defval: false, group: "~~~~~~ Plots ~~~~~~" }
];
var plotConfig = [
  { id: "plot0", title: "VWAP", color: String(color.new("#999999", 50)), lineWidth: 2, style: "linebr" },
  { id: "plot1", title: "Upper Band", color: "transparent", lineWidth: 2 },
  { id: "plot2", title: "Lower Band", color: "transparent", lineWidth: 2 }
];
var metadata = {
  title: "Median Volume Weighted Deviation",
  shortTitle: "MVWD",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const longColor = "#ddff00";
  const shortColor = "#b300ff";
  const neutral = String(color.new("#999999", 50));
  const longBand = String(color.new(longColor, 90));
  const shortBand = String(color.new(shortColor, 90));
  const longBar = String(color.new(longColor, 0));
  const shortBar = String(color.new(shortColor, 0));
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const s = {
        sumClosevol: new WindowSum(cfg.n),
        sumVol: new WindowSum(cfg.n),
        sumSqDev: new WindowSum(cfg.n),
        median: taStep.median(cfg.m),
        buy: taStep.crossover(),
        sell: taStep.crossunder(),
        plot0: [],
        plot1: [],
        plot2: [],
        fillColors: [],
        barColors: [],
        bgColors: [],
        steps: [],
        vars: { score: 0, bandColor: null, barColor: null, bgColor: null },
        lists: [],
        series: []
      };
      s.steps = [s.sumClosevol, s.sumVol, s.sumSqDev, s.median, s.buy, s.sell];
      s.lists = [s.barColors, s.bgColors];
      s.series = [s.plot0, s.plot1, s.plot2, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const close = b.close;
      const volume = b.volume ?? NaN;
      const sumVol = s.sumVol.step(volume);
      const vwapN = s.sumClosevol.step(close * volume) / sumVol;
      const variance = s.sumSqDev.step(volume * Math.pow(close - vwapN, 2)) / sumVol;
      const stdN = Math.sqrt(variance);
      const medianStd = s.median.step(stdN);
      const upper = vwapN + cfg.k * medianStd;
      const lower = vwapN - cfg.k * medianStd;
      const isBuy = s.buy.step(close, upper);
      const isSell = s.sell.step(close, lower);
      const v = s.vars;
      if (isBuy && !isSell)
        v.score = 1;
      if (isSell)
        v.score = -1;
      const col = v.score === 1 ? longColor : v.score === -1 ? shortColor : neutral;
      if (isBuy && cfg.bandOn)
        v.bandColor = longBand;
      if (isSell && cfg.bandOn)
        v.bandColor = shortBand;
      if (isBuy && cfg.barOn)
        v.barColor = longBar;
      if (isSell && cfg.barOn)
        v.barColor = shortBar;
      if (isBuy && cfg.bgOn)
        v.bgColor = longBand;
      if (isSell && cfg.bgOn)
        v.bgColor = shortBand;
      const t = b.time;
      s.plot0[i] = { time: t, value: fin(vwapN), color: col };
      s.plot1[i] = { time: t, value: cfg.bandOn ? fin(upper) : NaN, color: v.bandColor ?? "transparent" };
      s.plot2[i] = { time: t, value: cfg.bandOn ? fin(lower) : NaN, color: v.bandColor ?? "transparent" };
      s.fillColors[i] = String(color.new(col, 90));
      if (v.barColor !== null)
        s.barColors.push({ time: t, color: v.barColor });
      if (v.bgColor !== null)
        s.bgColors.push({ time: t, color: v.bgColor });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        fills: [{ plot1: "plot1", plot2: "plot2", options: { title: "Deviation Zone" }, colors: s.fillColors.slice() }],
        barColors: s.barColors.slice(),
        bgColors: s.bgColors.slice()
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
var MedianVolumeWeightedDeviation = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MedianVolumeWeightedDeviation,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
