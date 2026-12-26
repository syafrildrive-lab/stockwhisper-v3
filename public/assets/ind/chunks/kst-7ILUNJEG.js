import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/kst.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  roclen1: 10,
  roclen2: 15,
  roclen3: 20,
  roclen4: 30,
  smalen1: 10,
  smalen2: 10,
  smalen3: 10,
  smalen4: 15,
  siglen: 9
};
var inputConfig = [
  { id: "roclen1", type: "int", title: "ROC Length #1", defval: 10, min: 1 },
  { id: "roclen2", type: "int", title: "ROC Length #2", defval: 15, min: 1 },
  { id: "roclen3", type: "int", title: "ROC Length #3", defval: 20, min: 1 },
  { id: "roclen4", type: "int", title: "ROC Length #4", defval: 30, min: 1 },
  { id: "smalen1", type: "int", title: "SMA Length #1", defval: 10, min: 1 },
  { id: "smalen2", type: "int", title: "SMA Length #2", defval: 10, min: 1 },
  { id: "smalen3", type: "int", title: "SMA Length #3", defval: 10, min: 1 },
  { id: "smalen4", type: "int", title: "SMA Length #4", defval: 15, min: 1 },
  { id: "siglen", type: "int", title: "Signal Line Length", defval: 9, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "KST", color: "#009688", lineWidth: 1 },
  { id: "plot1", title: "Signal", color: "#F44336", lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, color: "#787B86", linestyle: "solid", title: "Zero" }
];
var metadata = {
  title: "Know Sure Thing",
  shortTitle: "KST",
  overlay: false
};
function roc(bars, i, len) {
  if (i < len)
    return NaN;
  const v = bars[i].close;
  const old = bars[i - len].close;
  if (Number.isNaN(old) || Number.isNaN(v))
    return NaN;
  return 100 * (v - old) / old;
}
function study(inputs) {
  const { roclen1, roclen2, roclen3, roclen4, smalen1, smalen2, smalen3, smalen4, siglen } = { ...defaultInputs, ...inputs };
  for (const len of [roclen1, roclen2, roclen3, roclen4])
    taStep.roc(len);
  return {
    init() {
      const smas = [smalen1, smalen2, smalen3, smalen4].map((l) => new WindowSma(l));
      const sig = new WindowSma(siglen);
      const s = { smas, sig, kstData: [], sigData: [], steps: [...smas, sig], vars: {}, lists: [], series: [] };
      s.series = [s.kstData, s.sigData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v1 = s.smas[0].step(roc(bars, i, roclen1));
      const v2 = s.smas[1].step(roc(bars, i, roclen2));
      const v3 = s.smas[2].step(roc(bars, i, roclen3));
      const v4 = s.smas[3].step(roc(bars, i, roclen4));
      const kst = v1 + 2 * v2 + 3 * v3 + 4 * v4;
      const signal = s.sig.step(kst);
      s.kstData[i] = { time: b.time, value: isNaN(kst) ? NaN : kst };
      s.sigData[i] = { time: b.time, value: signal };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.kstData.slice(), "plot1": s.sigData.slice() }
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
var KnowSureThing = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, hlineConfig };
export {
  KnowSureThing,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
