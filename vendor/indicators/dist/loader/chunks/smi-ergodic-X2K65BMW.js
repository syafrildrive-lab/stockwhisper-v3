import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/smi-ergodic.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  longLength: 20,
  shortLength: 5,
  signalLength: 5
};
var inputConfig = [
  { id: "longLength", type: "int", title: "Long Length", defval: 20, min: 1 },
  { id: "shortLength", type: "int", title: "Short Length", defval: 5, min: 1 },
  { id: "signalLength", type: "int", title: "Signal Line Length", defval: 5, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "SMI", color: "#2962FF", lineWidth: 1 },
  { id: "plot1", title: "Signal", color: "#FF6D00", lineWidth: 1 }
];
var metadata = {
  title: "SMI Ergodic Indicator",
  shortTitle: "SMII",
  overlay: false
};
function study(inputs) {
  const { longLength, shortLength, signalLength } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const firstPC = taStep.ema(longLength);
      const doublePC = taStep.ema(shortLength);
      const firstAbsPC = taStep.ema(longLength);
      const doubleAbsPC = taStep.ema(shortLength);
      const signal = taStep.ema(signalLength);
      const s = {
        firstPC,
        doublePC,
        firstAbsPC,
        doubleAbsPC,
        signal,
        smiData: [],
        signalData: [],
        steps: [firstPC, doublePC, firstAbsPC, doubleAbsPC, signal],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.smiData, s.signalData];
      return s;
    },
    bar(s, i, bars) {
      const pc = i > 0 ? bars[i].close - bars[i - 1].close : NaN;
      const absPC = isNaN(pc) ? NaN : Math.abs(pc);
      const dsPC = s.doublePC.step(s.firstPC.step(pc));
      const dsAbsPC = s.doubleAbsPC.step(s.firstAbsPC.step(absPC));
      const smi = dsPC == null || dsAbsPC == null || dsAbsPC === 0 ? NaN : dsPC / dsAbsPC;
      const signal = s.signal.step(smi);
      s.smiData[i] = { time: bars[i].time, value: smi ?? NaN };
      s.signalData[i] = { time: bars[i].time, value: signal ?? NaN };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.smiData.slice(),
          "plot1": s.signalData.slice()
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
var SMIErgodic = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  SMIErgodic,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
