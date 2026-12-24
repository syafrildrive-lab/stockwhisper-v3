import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cvd-polarity-indicator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  cumulationLength: 14,
  polarityLength: 14,
  emaLength: 10
};
var inputConfig = [
  { id: "cumulationLength", type: "int", title: "CVD Cumulation Length", defval: 14, min: 1 },
  { id: "polarityLength", type: "int", title: "Polarity Rolling Length", defval: 14, min: 1 },
  { id: "emaLength", type: "int", title: "EMA Length", defval: 10, min: 1 }
];
var POLARITY_COLOR = String(color.new(color.blue, 0));
var plotConfig = [
  { id: "plot0", title: "Polarity (Rolling Smoothed)", color: POLARITY_COLOR, lineWidth: 1 },
  { id: "plot1", title: "EMA", color: color.orange, lineWidth: 1 }
];
var metadata = {
  title: "CVD Polarity Indicator (Rolling Smoothed)",
  shortTitle: "CVD Polarity Indicator (Rolling Smoothed)",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var nzBack = (a, i, len) => i - len >= 0 && !isNaN(a[i - len]) ? a[i - len] : 0;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const cvdCumStep = taStep.cum();
      const polarityCumStep = taStep.cum();
      const ema = taStep.ema(cfg.emaLength);
      const s = {
        cvdCumStep,
        polarityCumStep,
        ema,
        cvdCum: [],
        cvd: [],
        polarityCum: [],
        plot0: [],
        plot1: [],
        steps: [cvdCumStep, polarityCumStep, ema],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.cvdCum, s.cvd, s.polarityCum, s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const vol = b.volume ?? NaN;
      const volDelta = ge(b.close - b.open, 0) ? vol : -vol;
      s.cvdCum[i] = s.cvdCumStep.step(volDelta);
      const cvd = s.cvdCum[i] - nzBack(s.cvdCum, i, cfg.cumulationLength);
      s.cvd[i] = cvd;
      const cvdChange = i > 0 ? cvd - s.cvd[i - 1] : NaN;
      const barDir = b.close - b.open;
      let polarity;
      if (gt(barDir, 0) && gt(cvdChange, 0))
        polarity = vol;
      else if (lt(barDir, 0) && lt(cvdChange, 0))
        polarity = -vol;
      else if (gt(barDir, 0) && lt(cvdChange, 0))
        polarity = -vol;
      else if (lt(barDir, 0) && gt(cvdChange, 0))
        polarity = vol;
      else
        polarity = 0;
      s.polarityCum[i] = s.polarityCumStep.step(polarity);
      const smoothed = s.polarityCum[i] - nzBack(s.polarityCum, i, cfg.polarityLength);
      const emaLine = s.ema.step(smoothed);
      s.plot0[i] = { time: b.time, value: smoothed, color: POLARITY_COLOR };
      s.plot1[i] = { time: b.time, value: emaLine, color: color.orange };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plot0.slice(),
          plot1: s.plot1.slice()
        }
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
var CvdPolarityIndicator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  CvdPolarityIndicator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
