import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/klinger.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [
  { id: "plot0", title: "Klinger Oscillator", color: "#2962FF", lineWidth: 1 },
  { id: "plot1", title: "Signal", color: "#43A047", lineWidth: 1 }
];
var metadata = {
  title: "Klinger Oscillator",
  shortTitle: "KVO",
  overlay: false
};
function study() {
  const fastLength = 34;
  const slowLength = 55;
  const signalLength = 13;
  return {
    init() {
      const change = taStep.change(1);
      const fast = taStep.ema(fastLength);
      const slow = taStep.ema(slowLength);
      const sig = taStep.ema(signalLength);
      const s = {
        change,
        fast,
        slow,
        sig,
        plotData0: [],
        plotData1: [],
        steps: [change, fast, slow, sig],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.plotData0, s.plotData1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const change = s.change.step((b.high + b.low + b.close) / 3);
      const volume = b.volume ?? NaN;
      const up = change != null && !isNaN(change) && !(0 - change > 1e-10);
      const sv = up ? volume : -volume;
      const kvo = s.fast.step(sv) - s.slow.step(sv);
      const signal = s.sig.step(kvo);
      s.plotData0[i] = { time: b.time, value: kvo };
      s.plotData1[i] = { time: b.time, value: signal };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.plotData0.slice(),
          "plot1": s.plotData1.slice()
        }
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}) {
  return fullResult(createRun(_inputs).update(bars));
}
var KlingerOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  KlingerOscillator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
