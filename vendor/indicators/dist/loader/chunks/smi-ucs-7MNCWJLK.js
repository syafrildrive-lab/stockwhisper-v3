import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/smi-ucs.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  kLen: 5,
  dLen: 3
};
var inputConfig = [
  { id: "kLen", type: "int", title: "Percent K Length", defval: 5 },
  { id: "dLen", type: "int", title: "Percent D Length", defval: 3 }
];
var DRAWING_BLUE = "#2962FF";
var RED = "#FF0000";
var GREEN = "#008000";
var BLUE = "#0000FF";
var plotConfig = [
  { id: "plot0", title: "Stochastic Momentum Index", color: DRAWING_BLUE, lineWidth: 1 },
  { id: "plot1", title: "SMI Signal Line", color: RED, lineWidth: 1 },
  { id: "plot2", title: "Over Bought", color: RED, lineWidth: 1 },
  { id: "plot3", title: "Over Sold", color: GREEN, lineWidth: 1 },
  { id: "plot4", title: "Zero Line", color: BLUE, lineWidth: 1 }
];
var metadata = {
  title: "UCS_Stochastic Momentum Index",
  shortTitle: "UCS_SMI",
  overlay: false
};
var EPS = 1e-10;
var ne0 = (a) => !isNaN(a) && Math.abs(a) > EPS;
function study(inputs) {
  const { kLen: a, dLen: b } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ll = new WindowExtreme(true, a);
      const hh = new WindowExtreme(false, a);
      const rel1 = taStep.ema(b);
      const rel2 = taStep.ema(b);
      const diff1 = taStep.ema(b);
      const diff2 = taStep.ema(b);
      const sig = taStep.ema(b);
      const s = {
        ll,
        hh,
        rel1,
        rel2,
        diff1,
        diff2,
        sig,
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        plot4: [],
        steps: [ll, hh, rel1, rel2, diff1, diff2, sig],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1, s.plot2, s.plot3, s.plot4];
      return s;
    },
    bar(s, i, bars) {
      const x = bars[i];
      const time = x.time;
      const ll = s.ll.step(x.low);
      const hh = s.hh.step(x.high);
      const diff = hh - ll;
      const rdiff = x.close - (hh + ll) / 2;
      const avgrel = s.rel2.step(s.rel1.step(rdiff));
      const avgdiff = s.diff2.step(s.diff1.step(diff));
      const smi = ne0(avgdiff) ? avgrel / (avgdiff / 2) * 100 : 0;
      const signal = s.sig.step(smi);
      s.plot0[i] = { time, value: smi };
      s.plot1[i] = { time, value: signal };
      s.plot2[i] = { time, value: 40 };
      s.plot3[i] = { time, value: -40 };
      s.plot4[i] = { time, value: 0 };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice(), plot4: s.plot4.slice() }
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
var SMIUCS = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  SMIUCS,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
