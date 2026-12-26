import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/weis-wave-volume-lazybear.ts
import { taCore, color } from "oakscriptjs";
var defaultInputs = {
  trendDetectionLength: 2,
  showDistributionBelowZero: false
};
var inputConfig = [
  { id: "trendDetectionLength", type: "int", title: "trendDetectionLength", defval: 2 },
  { id: "showDistributionBelowZero", type: "bool", title: "showDistributionBelowZero", defval: false }
];
var V1 = (hex) => String(color.new(hex, 35));
var plotConfig = [
  { id: "plot0", title: "Up", color: V1("#008000"), lineWidth: 3, style: "histogram" },
  { id: "plot1", title: "Down", color: V1("#FF0000"), lineWidth: 3, style: "histogram" }
];
var metadata = {
  title: "Weis Wave Volume [LazyBear]",
  shortTitle: "WWV_LB",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.trendDetectionLength;
  return {
    init() {
      taCore.rising([], len);
      taCore.falling([], len);
      const s = {
        plot0: [],
        plot1: [],
        steps: [],
        lists: [],
        series: [],
        vars: { upCount: 0, dnCount: 0, prevMov: NaN, trend: 0, prevWave: NaN, prevVol: NaN }
      };
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const c = bars[i].close;
      const c1 = i > 0 ? bars[i - 1].close : NaN;
      if (Number.isFinite(c) && Number.isFinite(c1)) {
        v.upCount = gt(c, c1) ? v.upCount + 1 : 0;
        v.dnCount = lt(c, c1) ? v.dnCount + 1 : 0;
      }
      const mov = gt(c, c1) ? 1 : lt(c, c1) ? -1 : 0;
      if (mov !== 0 && !isNaN(v.prevMov) && mov !== v.prevMov)
        v.trend = mov;
      const trend = v.trend;
      const isTrending = v.upCount >= len || v.dnCount >= len;
      const wave1 = isNaN(v.prevWave) ? 0 : v.prevWave;
      const wave = trend !== wave1 && isTrending ? trend : wave1;
      const volume = bars[i].volume ?? NaN;
      const vol = wave === v.prevWave ? (isNaN(v.prevVol) ? 0 : v.prevVol) + volume : volume;
      const up = wave === 1 ? vol : 0;
      const dn = cfg.showDistributionBelowZero ? wave === 1 ? 0 : wave === -1 ? -vol : vol : wave === 1 ? 0 : vol;
      s.plot0[i] = { time: bars[i].time, value: up };
      s.plot1[i] = { time: bars[i].time, value: dn };
      v.prevMov = mov;
      v.prevWave = wave;
      v.prevVol = vol;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() }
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
var WeisWaveVolumeLazybear = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  WeisWaveVolumeLazybear,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
