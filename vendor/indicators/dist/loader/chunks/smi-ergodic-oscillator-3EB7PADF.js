// src/standard/smi-ergodic-oscillator.ts
import { Series, ta } from "oakscriptjs";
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
  { id: "plot0", title: "SMI Ergodic Oscillator", color: "#FF5252", lineWidth: 1, style: "histogram" }
];
var metadata = {
  title: "SMI Ergodic Oscillator",
  shortTitle: "SMIO",
  overlay: false
};
function calculate(bars, inputs = {}) {
  const { longLength, shortLength, signalLength } = { ...defaultInputs, ...inputs };
  const pc = [NaN];
  for (let i = 1; i < bars.length; i++) {
    pc.push(bars[i].close - bars[i - 1].close);
  }
  const absPC = pc.map((v) => isNaN(v) ? NaN : Math.abs(v));
  const pcSeries = new Series(bars, (_, i) => pc[i]);
  const firstSmoothPC = ta.ema(pcSeries, longLength);
  const doubleSmoothPC = ta.ema(firstSmoothPC, shortLength);
  const doubleSmoothPCArr = doubleSmoothPC.toArray();
  const absPCSeries = new Series(bars, (_, i) => absPC[i]);
  const firstSmoothAbsPC = ta.ema(absPCSeries, longLength);
  const doubleSmoothAbsPC = ta.ema(firstSmoothAbsPC, shortLength);
  const doubleSmoothAbsPCArr = doubleSmoothAbsPC.toArray();
  const smiValues = [];
  for (let i = 0; i < bars.length; i++) {
    const dsPC = doubleSmoothPCArr[i];
    const dsAbsPC = doubleSmoothAbsPCArr[i];
    if (dsPC == null || dsAbsPC == null || dsAbsPC === 0) {
      smiValues.push(NaN);
    } else {
      smiValues.push(dsPC / dsAbsPC);
    }
  }
  const smiSeries = new Series(bars, (_, i) => smiValues[i]);
  const signalValues = ta.ema(smiSeries, signalLength);
  const signalArr = signalValues.toArray();
  const oscValues = smiValues.map((smi, i) => {
    const signal = signalArr[i];
    if (isNaN(smi) || signal == null || isNaN(signal)) {
      return NaN;
    }
    return smi - signal;
  });
  const oscData = oscValues.map((value, i) => ({
    time: bars[i].time,
    value: value ?? NaN
  }));
  return {
    metadata: {
      title: metadata.title,
      shorttitle: metadata.shortTitle,
      overlay: metadata.overlay
    },
    plots: {
      "plot0": oscData
    }
  };
}
var SMIErgodicOscillator = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  SMIErgodicOscillator,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
