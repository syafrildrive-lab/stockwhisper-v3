import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/chande-mo.ts
var defaultInputs = {
  length: 9,
  src: "close"
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 9, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "Chande MO", color: "#2962FF", lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, color: "#787B86", linestyle: "dashed", title: "Zero Line" }
];
var metadata = {
  title: "Chande Momentum Oscillator",
  shortTitle: "ChandeMO",
  overlay: false
};
function study(inputs) {
  const { length, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const s = { source: [], m1: [], m2: [], cmoData: [], steps: [], vars: {}, lists: [], series: [] };
      s.series = [s.source, s.m1, s.m2, s.cmoData];
      return s;
    },
    bar(s, i, bars) {
      const source = s.source;
      const m1 = s.m1;
      const m2 = s.m2;
      source[i] = value(bars[i]) ?? NaN;
      const mom = i > 0 ? source[i] - source[i - 1] : NaN;
      m1[i] = mom >= 0 ? mom : 0;
      m2[i] = mom >= 0 ? 0 : -mom;
      let chandeMO;
      if (i < length) {
        chandeMO = NaN;
      } else {
        let sm1 = 0;
        let sm2 = 0;
        for (let j = i - length + 1; j <= i; j++) {
          if (!isNaN(m1[j]))
            sm1 += m1[j];
          if (!isNaN(m2[j]))
            sm2 += m2[j];
        }
        const sum = sm1 + sm2;
        if (sum === 0) {
          chandeMO = 0;
        } else {
          chandeMO = 100 * (sm1 - sm2) / sum;
        }
      }
      s.cmoData[i] = { time: bars[i].time, value: chandeMO };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.cmoData.slice()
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
var ChandeMO = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig
};
export {
  ChandeMO,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
