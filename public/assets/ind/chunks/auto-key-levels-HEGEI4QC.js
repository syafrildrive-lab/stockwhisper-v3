import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/auto-key-levels.ts
var defaultInputs = {
  pivotLength: 20,
  maxLevels: 6
};
var inputConfig = [
  { id: "pivotLength", type: "int", title: "Pivot Length", defval: 20, min: 1 },
  { id: "maxLevels", type: "int", title: "Max Levels", defval: 6, min: 1, max: 50 }
];
var plotConfig = [];
var metadata = {
  title: "Auto Key Levels",
  shortTitle: "Key Levels",
  overlay: true
};
var RESISTANCE = "#F23645";
var SUPPORT = "#089981";
function study(inputs) {
  const { pivotLength: p, maxLevels } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = { pivots: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.pivots];
      return s;
    },
    bar(s, k, bars) {
      const i = k - p;
      if (i < p)
        return;
      let isHigh = true;
      let isLow = true;
      for (let j = 1; j <= p; j++) {
        if (bars[i].high <= bars[i - j].high || bars[i].high <= bars[i + j].high)
          isHigh = false;
        if (bars[i].low >= bars[i - j].low || bars[i].low >= bars[i + j].low)
          isLow = false;
        if (!isHigh && !isLow)
          break;
      }
      if (isHigh)
        s.pivots.push({ barIndex: i, price: bars[i].high, kind: "high" });
      if (isLow)
        s.pivots.push({ barIndex: i, price: bars[i].low, kind: "low" });
    },
    result(s, bars) {
      const n = bars.length;
      const kept = s.pivots.slice(-maxLevels);
      const lastTime = n > 0 ? bars[n - 1].time : 0;
      const lines = kept.map((pv) => ({
        time1: bars[pv.barIndex].time,
        price1: pv.price,
        time2: lastTime,
        price2: pv.price,
        color: pv.kind === "high" ? RESISTANCE : SUPPORT,
        width: 1,
        style: "dashed",
        extend: "right"
      }));
      const labels = kept.map((pv) => ({
        time: lastTime,
        price: pv.price,
        text: pv.price.toFixed(2),
        textColor: pv.kind === "high" ? RESISTANCE : SUPPORT,
        color: "transparent",
        style: "label_left",
        size: "small"
      }));
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {},
        lines,
        labels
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
var AutoKeyLevels = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AutoKeyLevels,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
