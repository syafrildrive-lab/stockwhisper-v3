import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/prings-special-k.ts
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [
  { id: "plot0", title: "Special K", color: "#2962FF", lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, color: "#787B86", linestyle: "dashed", title: "Zero" }
];
var metadata = {
  title: "Pring's Special K",
  shortTitle: "Special K",
  overlay: false
};
var ROC_LEN = [10, 15, 20, 30, 40, 65, 75, 100, 195, 265, 390, 530];
var SMA_LEN = [10, 10, 10, 15, 50, 65, 75, 100, 130, 130, 130, 195];
var WEIGHT = [1, 2, 3, 4, 1, 2, 3, 4, 1, 2, 3, 4];
function study() {
  return {
    init() {
      const smas = SMA_LEN.map((len) => new WindowSma(len));
      const s = { smas, plotData: [], steps: [...smas], vars: {}, lists: [], series: [] };
      s.series = [s.plotData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      let sum = 0;
      const c = b.close;
      for (let k = 0; k < ROC_LEN.length; k++) {
        const len = ROC_LEN[k];
        const old = i < len ? NaN : bars[i - len].close;
        const roc = Number.isNaN(old) || Number.isNaN(c) ? NaN : 100 * (c - old) / old;
        const v = s.smas[k].step(roc);
        if (v == null || isNaN(v))
          sum = NaN;
        else
          sum += WEIGHT[k] * v;
      }
      s.plotData[i] = { time: b.time, value: sum };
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
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}) {
  return fullResult(createRun(_inputs).update(bars));
}
var PringsSpecialK = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig
};
export {
  PringsSpecialK,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
