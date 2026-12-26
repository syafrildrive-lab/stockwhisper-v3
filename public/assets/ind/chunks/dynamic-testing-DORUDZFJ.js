import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/dynamic-testing.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  n1: 10,
  n2: 21,
  obLevel1: 60,
  obLevel2: 53,
  osLevel1: -60,
  osLevel2: -53
};
var inputConfig = [
  { id: "n1", type: "int", title: "Channel Length", defval: 10 },
  { id: "n2", type: "int", title: "Average Length", defval: 21 },
  { id: "obLevel1", type: "float", title: "Over Bought Level 1", defval: 60 },
  { id: "obLevel2", type: "float", title: "Over Bought Level 2", defval: 53 },
  { id: "osLevel1", type: "float", title: "Over Sold Level 1", defval: -60 },
  { id: "osLevel2", type: "float", title: "Over Sold Level 2", defval: -53 }
];
var WT_COL = String(color.new(color.blue, 90));
var plotConfig = [
  { id: "plot0", title: "Zero Line", color: color.gray, lineWidth: 1 },
  { id: "plot1", title: "Overbought Level 1", color: color.red, lineWidth: 1 },
  { id: "plot2", title: "Oversold Level 1", color: color.green, lineWidth: 1 },
  { id: "plot3", title: "Overbought Level 2", color: color.red, lineWidth: 1 },
  { id: "plot4", title: "Oversold Level 2", color: color.green, lineWidth: 1 },
  { id: "plot5", title: "WT1", color: WT_COL, lineWidth: 1, style: "area" },
  { id: "plot6", title: "WT2", color: WT_COL, lineWidth: 1, style: "area" },
  { id: "plot7", title: "WT1 - WT2", color: color.yellow, lineWidth: 1, style: "area" },
  { id: "plot8", title: "Cross Line", color: color.black, lineWidth: 5 },
  { id: "plot9", title: "Cross Circles", color: color.lime, lineWidth: 6, style: "circles" }
];
var metadata = {
  title: "Profit Nomad Testing 2 - with Buy and Sell",
  shortTitle: "Profit Nomad Buy and Sell",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var fin = (x) => Number.isFinite(x) ? x : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = {
        esa: taStep.ema(cfg.n1),
        d: taStep.ema(cfg.n1),
        wt1: taStep.ema(cfg.n2),
        wt2: new WindowSma(4),
        plots: Array.from({ length: 10 }, () => []),
        steps: [],
        vars: { p1: NaN, p2: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.esa, s.d, s.wt1, s.wt2];
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const ap = (b.high + b.low + b.close) / 3;
      const esa = s.esa.step(ap);
      const d = s.d.step(Math.abs(ap - esa));
      const ci = (ap - esa) / (0.015 * d);
      const wt1 = s.wt1.step(fin(ci));
      const wt2 = s.wt2.step(wt1);
      const v = s.vars;
      const cross = wt1 > wt2 && v.p1 <= v.p2 || wt1 < wt2 && v.p1 >= v.p2;
      if (!isNaN(wt1) && !isNaN(wt2)) {
        v.p1 = wt1;
        v.p2 = wt2;
      }
      const time = b.time;
      const p = s.plots;
      p[0][i] = { time, value: 0 };
      p[1][i] = { time, value: cfg.obLevel1 };
      p[2][i] = { time, value: cfg.osLevel1 };
      p[3][i] = { time, value: cfg.obLevel2 };
      p[4][i] = { time, value: cfg.osLevel2 };
      p[5][i] = { time, value: wt1 };
      p[6][i] = { time, value: wt2 };
      p[7][i] = { time, value: wt1 - wt2 };
      p[8][i] = { time, value: cross ? wt2 : NaN };
      p[9][i] = { time, value: cross ? wt2 : NaN, color: gt(wt2 - wt1, 0) ? color.red : color.lime };
    },
    result(s) {
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots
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
var DynamicTesting = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  DynamicTesting,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
