import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/high-for-loop-misinkomaster.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  start: 0,
  end: 45,
  ut: 25,
  lt: -7
};
var inputConfig = [
  { id: "start", type: "int", title: "Start", defval: 0, min: 0, step: 1 },
  { id: "end", type: "int", title: "End", defval: 45, min: 1, step: 1 },
  { id: "ut", type: "int", title: "Upper Treshhold", defval: 25, step: 1 },
  { id: "lt", type: "int", title: "Lower Treshhold", defval: -7, step: 1 }
];
var LONG_COL = String(color.rgb(10, 226, 179, 10));
var SHORT_COL = String(color.rgb(247, 0, 255, 10));
var plotConfig = [
  { id: "plot0", title: "High For Loop", color: color.white, lineWidth: 3 },
  { id: "plot1", title: "Upper Treshhold", color: LONG_COL, lineWidth: 1 },
  { id: "plot2", title: "Lower Treshhold", color: SHORT_COL, lineWidth: 1 }
];
var metadata = {
  title: "High For Loop | MisinkoMaster",
  shortTitle: "HLF | MisinkoMaster",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { start, end, ut, lt } = cfg;
  const step = start <= end ? 1 : -1;
  return {
    init() {
      const s = {
        high: [],
        score: [],
        plot0: [],
        plot1: [],
        plot2: [],
        barColors: [],
        steps: [],
        vars: { col: color.white },
        lists: [],
        series: []
      };
      s.series = [s.high, s.score, s.plot0, s.plot1, s.plot2, s.barColors];
      return s;
    },
    bar(s, k, bars) {
      const b = bars[k];
      const h = b.high;
      const high = s.high;
      high[k] = h;
      let flscore = 0;
      for (let i = start; step > 0 ? i <= end : i >= end; i += step) {
        const hi = k - i >= 0 ? high[k - i] : NaN;
        if (gt(hi, h))
          flscore += -1;
        if (gt(h, hi))
          flscore += 1;
      }
      s.score[k] = flscore;
      const L = k > 0 && flscore > ut && s.score[k - 1] <= ut;
      const S = k > 0 && flscore < lt && s.score[k - 1] >= lt;
      if (L && !S)
        s.vars.col = LONG_COL;
      if (S)
        s.vars.col = SHORT_COL;
      const col = s.vars.col;
      s.plot0[k] = { time: b.time, value: flscore, color: col };
      s.plot1[k] = { time: b.time, value: ut, color: LONG_COL };
      s.plot2[k] = { time: b.time, value: lt, color: SHORT_COL };
      s.barColors[k] = { time: b.time, color: col };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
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
var HighForLoopMisinkomaster = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  HighForLoopMisinkomaster,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
