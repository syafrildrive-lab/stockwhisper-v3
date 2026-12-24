import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/murreys-math-osc.ts
var defaultInputs = {
  length: 100
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 100, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Oscillator", color: "#2962FF", lineWidth: 2 },
  { id: "negLo", title: "-8 Quadrant", color: "transparent", lineWidth: 0 },
  { id: "negHi", title: "-6 Quadrant", color: "transparent", lineWidth: 0 },
  { id: "posLo", title: "+6 Quadrant", color: "transparent", lineWidth: 0 },
  { id: "posHi", title: "+8 Quadrant", color: "transparent", lineWidth: 0 }
];
var metadata = {
  title: "Murrey's Math Oscillator",
  shortTitle: "MMO",
  overlay: false
};
var getOscColor = (osc) => {
  if (osc > 50) {
    if (osc < 62.5)
      return "#ADFF2F";
    if (osc < 75)
      return "#32CD32";
    if (osc < 87.5)
      return "#3CB371";
    return "#008000";
  } else {
    if (osc > 37.5)
      return "#CD5C5C";
    if (osc > 25)
      return "#FA8072";
    if (osc > 12.5)
      return "#FFA07A";
    return "#FF0000";
  }
};
function study(inputs) {
  const { length } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const hh = new WindowExtreme(false, length);
      const ll = new WindowExtreme(true, length);
      const s = {
        hh,
        ll,
        plot0: [],
        negLo: [],
        negHi: [],
        posLo: [],
        posHi: [],
        barColors: [],
        steps: [hh, ll],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = [s.plot0, s.negLo, s.negHi, s.posLo, s.posHi];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const top = s.hh.step(b.high);
      const bottom = s.ll.step(b.low);
      s.negLo[i] = { time, value: 0 };
      s.negHi[i] = { time, value: 12.5 };
      s.posLo[i] = { time, value: 87.5 };
      s.posHi[i] = { time, value: 100 };
      if (i < length || isNaN(top) || isNaN(bottom)) {
        s.plot0[i] = { time, value: NaN };
        return;
      }
      const range = top - bottom;
      const osc = range === 0 ? 50 : (b.close - bottom) / range * 100;
      const color = getOscColor(osc);
      s.plot0[i] = { time, value: osc, color };
      s.barColors.push({ time, color });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "negLo": s.negLo.slice(), "negHi": s.negHi.slice(), "posLo": s.posLo.slice(), "posHi": s.posHi.slice() },
        fills: [
          { plot1: "negLo", plot2: "negHi", options: { color: "rgba(255,165,0,0.4)" } },
          // orange fill
          { plot1: "posLo", plot2: "posHi", options: { color: "rgba(0,255,0,0.4)" } }
          // lime fill
        ],
        hlines: [
          { value: 100, options: { color: "#787B86", linestyle: "dashed", title: "8/8" } },
          { value: 87.5, options: { color: "#787B86", linestyle: "dashed", title: "7/8" } },
          { value: 75, options: { color: "#787B86", linestyle: "dashed", title: "6/8" } },
          { value: 62.5, options: { color: "#787B86", linestyle: "dashed", title: "5/8" } },
          { value: 50, options: { color: "#787B86", linestyle: "solid", title: "4/8 Zero" } },
          { value: 37.5, options: { color: "#787B86", linestyle: "dashed", title: "3/8" } },
          { value: 25, options: { color: "#787B86", linestyle: "dashed", title: "2/8" } },
          { value: 12.5, options: { color: "#787B86", linestyle: "dashed", title: "1/8" } },
          { value: 0, options: { color: "#787B86", linestyle: "dashed", title: "0/8" } }
        ],
        barColors: s.barColors.slice()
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
var MurreysOscillator = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MurreysOscillator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
