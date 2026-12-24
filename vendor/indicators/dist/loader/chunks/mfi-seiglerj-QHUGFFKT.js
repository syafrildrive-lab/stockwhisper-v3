import {
  WindowSum,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/mfi-seiglerj.ts
import {
  color
} from "oakscriptjs";
var defaultInputs = {
  length: 14,
  lower: 20,
  upper: 80,
  highlightBreaches: true
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 14, min: 1 },
  { id: "lower", type: "int", title: "lower", defval: 20, min: 0, max: 50 },
  { id: "upper", type: "int", title: "upper", defval: 80, min: 50, max: 100 },
  { id: "highlightBreaches", type: "bool", title: "Highlight Oversold/Overbought?", defval: true }
];
var GRAY = "#808080";
var LINE = String(color.new(GRAY, 0));
var LEVEL = String(color.new(GRAY, 100));
var EDGE = String(color.new("#000000", 100));
var OVERBOUGHT = String(color.new("#FF0000", 70));
var OVERSOLD = String(color.new("#008000", 60));
var BACKGROUND = String(color.new(GRAY, 75));
var plotConfig = [
  { id: "plot0", title: "Plot", color: LINE, lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_0", price: 80, title: "Level", color: LEVEL, linestyle: "dashed" },
  { id: "hline_1", price: 20, title: "Level", color: LEVEL, linestyle: "dashed" },
  { id: "hline_2", price: 0, title: "Level", color: EDGE, linestyle: "dashed" },
  { id: "hline_3", price: 100, title: "Level", color: EDGE, linestyle: "dashed" }
];
var fillConfig = [
  { id: "fill_0", plot1: "hline_0", plot2: "hline_1", color: BACKGROUND, title: "Hlines Background" }
];
var metadata = {
  title: "MFI [seiglerj]",
  shortTitle: "MFI",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const length = Math.trunc(cfg.length);
  return {
    init() {
      const upperSum = new WindowSum(length);
      const lowerSum = new WindowSum(length);
      const s = { upperSum, lowerSum, plot0: [], bgColors: [], steps: [upperSum, lowerSum], vars: {}, lists: [], series: [] };
      s.lists = [s.bgColors];
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const source = (bars[i].high + bars[i].low + bars[i].close) / 3;
      const change = i > 0 ? source - (bars[i - 1].high + bars[i - 1].low + bars[i - 1].close) / 3 : NaN;
      const volume = bars[i].volume ?? NaN;
      const upperSum = s.upperSum.step(volume * (le(change, 0) ? 0 : source));
      const lowerSum = s.lowerSum.step(volume * (ge(change, 0) ? 0 : source));
      const mf = 100 - 100 / (1 + upperSum / lowerSum);
      if (cfg.highlightBreaches) {
        if (gt(mf, cfg.upper))
          s.bgColors.push({ time: bars[i].time, color: OVERBOUGHT });
        else if (lt(mf, cfg.lower))
          s.bgColors.push({ time: bars[i].time, color: OVERSOLD });
      }
      s.plot0[i] = { time: bars[i].time, value: Number.isFinite(mf) ? mf : NaN };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines: [
          { value: cfg.upper, options: { title: "Level", color: LEVEL, linestyle: "dashed" } },
          { value: cfg.lower, options: { title: "Level", color: LEVEL, linestyle: "dashed" } },
          { value: 0, options: { title: "Level", color: EDGE, linestyle: "dashed" } },
          { value: 100, options: { title: "Level", color: EDGE, linestyle: "dashed" } }
        ],
        fills: [
          { plot1: "hline_0", plot2: "hline_1", options: { title: "Hlines Background", color: BACKGROUND } }
        ],
        bgColors: s.bgColors.slice()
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
var MfiSeiglerj = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig
};
export {
  MfiSeiglerj,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
