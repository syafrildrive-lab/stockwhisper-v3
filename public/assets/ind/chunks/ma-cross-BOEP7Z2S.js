import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/ma-cross.ts
var defaultInputs = {
  shortLength: 9,
  longLength: 21
};
var inputConfig = [
  { id: "shortLength", type: "int", title: "Short MA Length", defval: 9, min: 1 },
  { id: "longLength", type: "int", title: "Long MA Length", defval: 21, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Short MA", color: "#FF6D00", lineWidth: 1 },
  { id: "plot1", title: "Long MA", color: "#43A047", lineWidth: 1 },
  { id: "plot2", title: "Cross", color: "#2962FF", lineWidth: 4, style: "cross" }
];
var metadata = {
  title: "MA Cross",
  shortTitle: "MA Cross",
  overlay: true
};
function study(inputs) {
  const { shortLength, longLength } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const short = new WindowSma(shortLength);
      const long = new WindowSma(longLength);
      const s = {
        short,
        long,
        shortArr: [],
        longArr: [],
        shortData: [],
        longData: [],
        crossData: [],
        steps: [short, long],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.shortArr, s.longArr, s.shortData, s.longData, s.crossData];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const close = bars[i].close;
      const sv = s.short.step(close);
      const l = s.long.step(close);
      s.shortArr[i] = sv;
      s.longArr[i] = l;
      s.shortData[i] = { time, value: sv };
      s.longData[i] = { time, value: l };
      if (i === 0) {
        s.crossData[i] = { time, value: NaN };
        return;
      }
      const sP = s.shortArr[i - 1], lP = s.longArr[i - 1];
      const isCross = sP <= lP && sv > l || sP >= lP && sv < l;
      s.crossData[i] = { time, value: isCross ? sv : NaN };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.shortData.slice(),
          "plot1": s.longData.slice(),
          "plot2": s.crossData.slice()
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
var MACross = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MACross,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
