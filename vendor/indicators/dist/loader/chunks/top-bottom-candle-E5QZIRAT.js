import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/top-bottom-candle.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  percentKLength: 5,
  percentDLength: 3
};
var inputConfig = [
  { id: "percentKLength", type: "int", title: "Percent K Length", defval: 5, min: 1 },
  { id: "percentDLength", type: "int", title: "Percent D Length", defval: 3, min: 1 }
];
var plotConfig = [
  { id: "momentum", title: "Momentum", color: "#FFEB3B", lineWidth: 1, style: "histogram" },
  { id: "smi", title: "Stochastic Momentum Index", color: "#2196F3", lineWidth: 1 },
  { id: "smiSignal", title: "SMI Signal Line", color: "#EF5350", lineWidth: 1 }
];
var metadata = {
  title: "Top & Bottom Candle",
  shortTitle: "UCS_T&B",
  overlay: false
};
function study(inputs) {
  const { percentKLength: a, percentDLength: b } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ll = new WindowExtreme(true, a);
      const hh = new WindowExtreme(false, a);
      const emas = [taStep.ema(b), taStep.ema(b), taStep.ema(b), taStep.ema(b), taStep.ema(b)];
      const s = {
        ll,
        hh,
        emas,
        mom: [],
        momentumPlot: [],
        smiPlot: [],
        smiSignalPlot: [],
        barColors: [],
        steps: [ll, hh, ...emas],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = [s.mom, s.momentumPlot, s.smiPlot, s.smiSignalPlot];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const time = bar.time;
      const close = bar.close;
      const ll = s.ll.step(bar.low);
      const hh = s.hh.step(bar.high);
      const diff = (hh ?? 0) - (ll ?? 0);
      const rdiff = (close ?? 0) - ((hh ?? 0) + (ll ?? 0)) / 2;
      const e = s.emas;
      const avgrel = e[1].step(e[0].step(rdiff));
      const avgdiff = e[3].step(e[2].step(diff));
      let mom = NaN;
      if (i >= b) {
        const back = bars[i - b].close;
        if (back !== 0 && back != null)
          mom = (close - back) / back * 1e3;
      }
      s.mom[i] = mom;
      const ad = avgdiff ?? 0;
      const smi = ad !== 0 ? (avgrel ?? 0) / (ad / 2) * 100 : 0;
      const smiSignal = e[4].step(smi);
      s.momentumPlot[i] = { time, value: isNaN(mom) ? NaN : mom, color: "#FFEB3B" };
      s.smiPlot[i] = { time, value: isNaN(smi) ? NaN : smi };
      s.smiSignalPlot[i] = { time, value: smiSignal == null || isNaN(smiSignal) ? NaN : smiSignal };
      if (i >= 1) {
        const prevMom = s.mom[i - 1];
        if (smi < -35 && mom > 0 && prevMom < 0) {
          s.barColors.push({ time, color: "#00E676", id: "barcolor0" });
        }
        if (smi > 35 && mom < 0 && prevMom > 0) {
          s.barColors.push({ time, color: "#EF5350", id: "barcolor1" });
        }
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          "momentum": s.momentumPlot.slice(),
          "smi": s.smiPlot.slice(),
          "smiSignal": s.smiSignalPlot.slice()
        },
        hlines: [
          { value: 40, options: { color: "#EF5350", linestyle: "solid", title: "Over Bought" } },
          { value: -40, options: { color: "#26A69A", linestyle: "solid", title: "Over Sold" } },
          { value: 0, options: { color: "#2196F3", linestyle: "solid", title: "Zero Line" } }
        ],
        fills: [
          { plot1: "hline_2", plot2: "hline_1", options: { color: "rgba(38, 166, 154, 0.15)", title: "Oversold" } },
          { plot1: "hline_2", plot2: "hline_0", options: { color: "rgba(239, 83, 80, 0.15)", title: "Overbought" } }
        ],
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
var TopBottomCandle = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TopBottomCandle,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
