import {
  WindowExtreme,
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volumetric-tensegrity.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  zvolMaLen: 55,
  zvolStdLen: 55,
  obvxFastLen: 13,
  obvxNormLen: 55
};
var inputConfig = [
  { id: "zvolMaLen", type: "int", title: "ZVOL MA", defval: 55, min: 2 },
  { id: "zvolStdLen", type: "int", title: "ZVOL Std Deviation", defval: 55, min: 2 },
  { id: "obvxFastLen", type: "int", title: "OBVX Fast VWMA", defval: 13, min: 1 },
  { id: "obvxNormLen", type: "int", title: "OBVX Normalization", defval: 55, min: 5 }
];
var plotConfig = [
  { id: "plot0", title: "\u{1FAC1} ZVOL Respiration Histogram", color: color.teal, lineWidth: 1, style: "histogram" },
  { id: "plot1", title: "\u{1F590}\uFE0F OBVX Spread Line", color: color.green, lineWidth: 1 }
];
var metadata = {
  title: "Volumetric Tensegrity",
  shortTitle: "VTense",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var ne = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.obvxFastLen;
  return {
    init() {
      taStep.sma().step(0, cfg.zvolMaLen);
      taStep.stdev().step(0, cfg.zvolStdLen);
      taStep.highest().step(0, cfg.obvxNormLen);
      const s = {
        zvolMa: new WindowSma(cfg.zvolMaLen),
        zvolStd: new WindowStdev(cfg.zvolStdLen),
        change: taStep.change(),
        obv: taStep.cum(),
        cumSvStep: taStep.cum(),
        cumVStep: taStep.cum(),
        hi: new WindowExtreme(false, cfg.obvxNormLen),
        lo: new WindowExtreme(true, cfg.obvxNormLen),
        ema: taStep.ema(5),
        cumSv: [],
        cumV: [],
        smoothed: [],
        plot0: [],
        plot1: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.zvolMa, s.zvolStd, s.change, s.obv, s.cumSvStep, s.cumVStep, s.hi, s.lo, s.ema];
      s.series = [s.cumSv, s.cumV, s.smoothed, s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const volume = b.volume ?? NaN;
      const zvolMa = s.zvolMa.step(volume);
      const zvolStd = s.zvolStd.step(volume);
      const z = ne(zvolStd, 0) ? (volume - zvolMa) / zvolStd : 0;
      const o = s.obv.step(Math.sign(s.change.step(b.close)) * volume);
      const cumSv = s.cumSvStep.step(o * volume);
      const cumV = s.cumVStep.step(volume);
      s.cumSv[i] = cumSv;
      s.cumV[i] = cumV;
      const num = cumSv - (i >= len ? s.cumSv[i - len] : NaN);
      const den = cumV - (i >= len ? s.cumV[i - len] : NaN);
      const fast = ne(den, 0) ? num / den : o;
      const obvxSpread = o - fast;
      const obvxHigh = s.hi.step(obvxSpread);
      const obvxLow = s.lo.step(obvxSpread);
      const range = obvxHigh - obvxLow;
      const normalized = ne(range, 0) ? (obvxSpread - obvxLow) / range * 2 - 1 : 0;
      const smoothed = s.ema.step(normalized);
      s.smoothed[i] = smoothed;
      const zc = gt(z, 2.5) ? color.red : gt(z, 1) ? color.orange : gt(z, 0) ? color.yellow : gt(z, -1) ? color.teal : color.blue;
      const zr = z * 5e4;
      s.plot0[i] = { time: b.time, value: Number.isFinite(zr) ? zr : NaN, color: zc };
      const oc = i >= 2 && ge(smoothed, s.smoothed[i - 2]) ? color.green : color.red;
      const or = smoothed * 5e4;
      s.plot1[i] = { time: b.time, value: Number.isFinite(or) ? or : NaN, color: oc };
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
var VolumetricTensegrity = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolumetricTensegrity,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
