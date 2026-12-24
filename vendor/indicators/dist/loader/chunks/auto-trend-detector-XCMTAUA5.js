import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/auto-trend-detector.ts
var defaultInputs = {
  pivotLength: 10
};
var inputConfig = [
  { id: "pivotLength", type: "int", title: "Pivot Length", defval: 10, min: 1 }
];
var plotConfig = [];
var metadata = {
  title: "Auto Trend Detector",
  shortTitle: "Auto Trend",
  overlay: true
};
var RESISTANCE = "#F23645";
var SUPPORT = "#089981";
function study(inputs) {
  const { pivotLength: p } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = { highPivots: [], lowPivots: [], markers: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.highPivots, s.lowPivots, s.markers];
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
      if (isHigh) {
        s.highPivots.push({ barIndex: i, price: bars[i].high });
        s.markers.push({ time: bars[i].time, position: "aboveBar", shape: "triangleDown", color: RESISTANCE, id: "pivotHigh" });
      }
      if (isLow) {
        s.lowPivots.push({ barIndex: i, price: bars[i].low });
        s.markers.push({ time: bars[i].time, position: "belowBar", shape: "triangleUp", color: SUPPORT, id: "pivotLow" });
      }
    },
    result(s, bars) {
      const n = bars.length;
      const lastTime = n > 0 ? bars[n - 1].time : 0;
      const lines = [];
      const connectLast = (pivots, color) => {
        if (pivots.length < 2)
          return;
        const a = pivots[pivots.length - 2];
        const b = pivots[pivots.length - 1];
        const t1 = bars[a.barIndex].time;
        const t2 = bars[b.barIndex].time;
        const slope = t2 !== t1 ? (b.price - a.price) / (t2 - t1) : 0;
        const projected = b.price + slope * (lastTime - t2);
        lines.push({
          time1: t1,
          price1: a.price,
          time2: lastTime,
          price2: projected,
          color,
          width: 2,
          style: "solid",
          extend: "right"
        });
      };
      connectLast(s.highPivots, RESISTANCE);
      connectLast(s.lowPivots, SUPPORT);
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {},
        lines,
        markers: s.markers.slice()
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
var AutoTrendDetector = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AutoTrendDetector,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
