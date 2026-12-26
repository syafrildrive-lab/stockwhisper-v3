import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/chaikin-mf.ts
var defaultInputs = {
  length: 20
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 20, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "CMF", color: "#43A047", lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, color: "#787B86", linestyle: "dashed", title: "Zero" }
];
var metadata = {
  title: "Chaikin Money Flow",
  shortTitle: "CMF",
  overlay: false
};
function study(inputs) {
  const { length } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = { ad: [], vol: [], plotData: [], steps: [], vars: {}, lists: [], series: [] };
      s.series = [s.ad, s.vol, s.plotData];
      return s;
    },
    bar(s, i, bars) {
      const ad = s.ad;
      const vol = s.vol;
      const bar = bars[i];
      const high = bar.high;
      const low = bar.low;
      const close = bar.close;
      const v = bar.volume ?? 0;
      vol[i] = v;
      ad[i] = close === high && close === low || high === low ? 0 : (2 * close - low - high) / (high - low) * v;
      let value;
      if (i < length - 1) {
        value = NaN;
      } else {
        let sumAD = 0;
        let sumVol = 0;
        for (let j = i - length + 1; j <= i; j++) {
          sumAD += ad[j];
          sumVol += vol[j];
        }
        value = sumVol === 0 ? 0 : sumAD / sumVol;
      }
      s.plotData[i] = { time: bar.time, value };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.plotData.slice()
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
var ChaikinMF = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig
};
export {
  ChaikinMF,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
