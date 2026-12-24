import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  WindowSum,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/rvi.ts
var defaultInputs = {
  length: 10,
  offset: 0
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 10, min: 1 },
  { id: "offset", type: "int", title: "Offset", defval: 0, min: -500, max: 500, display: "none" }
];
var plotConfig = [
  { id: "plot0", title: "RVGI", color: "#008000", lineWidth: 1 },
  { id: "plot1", title: "Signal", color: "#FF0000", lineWidth: 1 }
];
var metadata = {
  title: "Relative Vigor Index",
  shortTitle: "RVGI",
  overlay: false
};
var swma = (x, i) => i < 3 ? NaN : (x[i] + 2 * x[i - 1] + 2 * x[i - 2] + x[i - 3]) / 6;
function study(inputs) {
  const { length, offset } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = {
        numSum: new WindowSum(length),
        denSum: new WindowSum(length),
        co: [],
        hl: [],
        rviRaw: [],
        sigRaw: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.numSum, s.denSum];
      s.series = [s.co, s.hl, s.rviRaw, s.sigRaw];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      s.co[i] = b.close - b.open;
      s.hl[i] = b.high - b.low;
      const num = s.numSum.step(swma(s.co, i));
      const den = s.denSum.step(swma(s.hl, i));
      s.rviRaw[i] = num / den;
      s.sigRaw[i] = swma(s.rviRaw, i);
    },
    result(s, bars) {
      const finite = (v) => Number.isFinite(v) ? v : NaN;
      const interval = barInterval(bars);
      const applyOffset = (arr) => {
        const out = [];
        for (let i = 0; i < bars.length; i++) {
          if (i + offset < 0)
            continue;
          out.push({ time: barTime(bars, i + offset, interval), value: finite(arr[i]) });
        }
        return out;
      };
      const rviData = applyOffset(s.rviRaw);
      const signalData = applyOffset(s.sigRaw);
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": rviData,
          "plot1": signalData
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
var RVI = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RVI,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
