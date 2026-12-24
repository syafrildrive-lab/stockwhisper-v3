import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/dual-ema-trend-ribbon.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastLength1: 10,
  slowLength1: 30,
  fastLength2: 40,
  slowLength2: 50
};
var inputConfig = [
  { id: "fastLength1", type: "int", title: "Fast EMA 1  Period", defval: 10, min: 1 },
  { id: "slowLength1", type: "int", title: "Slow EMA 1  Period", defval: 30, min: 1 },
  { id: "fastLength2", type: "int", title: "Fast EMA 2  Period", defval: 40, min: 1 },
  { id: "slowLength2", type: "int", title: "Slow EMA 2  Period", defval: 50, min: 1 }
];
var FAST1_COL = String(color.rgb(0, 0, 0));
var SLOW1_COL = String(color.rgb(7, 0, 0));
var FAST2_COL = String(color.new("#070600", 0));
var SLOW2_COL = String(color.new("#040505", 0));
var plotConfig = [
  { id: "plot0", title: "Fast EMA 1", color: FAST1_COL, lineWidth: 1 },
  { id: "plot1", title: "Slow EMA 1", color: SLOW1_COL, lineWidth: 1 },
  { id: "plot2", title: "Fast EMA 2", color: FAST2_COL, lineWidth: 1 },
  { id: "plot3", title: "Slow EMA 2", color: SLOW2_COL, lineWidth: 1 }
];
var metadata = {
  title: "Dual EMA Band (On Chart)",
  shortTitle: "DEMA-Band-OC",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const bull1 = String(color.new("#4bd64f", 40));
  const bear1 = String(color.new("#f31f1f", 40));
  const bull2 = String(color.new("#032404", 30));
  const bear2 = String(color.new("#3d0202", 30));
  const cols = [FAST1_COL, SLOW1_COL, FAST2_COL, SLOW2_COL];
  return {
    init() {
      const emas = [cfg.fastLength1, cfg.slowLength1, cfg.fastLength2, cfg.slowLength2].map((len) => taStep.ema(len));
      const s = { emas, lines: [[], [], [], []], colors1: [], colors2: [], steps: emas, vars: {}, lists: [], series: [] };
      s.series = [...s.lines, s.colors1, s.colors2];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const fast1 = s.emas[0].step(b.close) ?? NaN;
      const slow1 = s.emas[1].step(b.close) ?? NaN;
      const fast2 = s.emas[2].step(b.close) ?? NaN;
      const slow2 = s.emas[3].step(b.close) ?? NaN;
      s.lines[0][i] = { time: b.time, value: fast1, color: cols[0] };
      s.lines[1][i] = { time: b.time, value: slow1, color: cols[1] };
      s.lines[2][i] = { time: b.time, value: fast2, color: cols[2] };
      s.lines[3][i] = { time: b.time, value: slow2, color: cols[3] };
      s.colors1[i] = gt(fast1, slow1) ? bull1 : bear1;
      s.colors2[i] = gt(fast2, slow2) ? bull2 : bear2;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.lines[0].slice(),
          plot1: s.lines[1].slice(),
          plot2: s.lines[2].slice(),
          plot3: s.lines[3].slice()
        },
        fills: [
          // fill(p_fast_1, p_slow_1, color = ribbon_color_1, title = "Trend Ribbon 1 Fill")
          { plot1: "plot0", plot2: "plot1", colors: s.colors1.slice() },
          // fill(p_fast_2, p_slow_2, color = ribbon_color_2, title = "Trend Ribbon 2 Fill")
          { plot1: "plot2", plot2: "plot3", colors: s.colors2.slice() }
        ],
        markers: []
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
var DualEMATrendRibbon = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  DualEMATrendRibbon,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
