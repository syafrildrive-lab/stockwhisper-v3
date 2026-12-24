import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/price-advance-decline-range-analysis.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  seriesA: "open",
  seriesB: "close",
  averageType: "Cumulative Average",
  length: 24
};
var inputConfig = [
  { id: "seriesA", type: "source", title: "Series A:", defval: "open" },
  { id: "seriesB", type: "source", title: "Series B:", defval: "close" },
  {
    id: "averageType",
    type: "string",
    title: "Average Type:",
    defval: "Cumulative Average",
    options: ["Cumulative Average", "Simple Average", "Exponential Average", "Double Exponentional Average"]
  },
  { id: "length", type: "int", title: "Length:", defval: 24 }
];
var plotConfig = [
  { id: "plot0", title: "PD", color: color.green, lineWidth: 1, style: "columns" },
  { id: "plot1", title: "PN", color: color.red, lineWidth: 1, style: "columns" },
  { id: "plot2", title: "PA", color: color.maroon, lineWidth: 1, style: "circles" },
  { id: "plot3", title: "PA", color: color.green, lineWidth: 1, style: "circles" },
  { id: "plot4", title: "A", color: color.gray, lineWidth: 2 },
  { id: "plot5", title: "A", color: color.gray, lineWidth: 2 },
  { id: "plot6", title: "A", color: color.red, lineWidth: 1 },
  { id: "plot7", title: "A", color: color.lime, lineWidth: 1 }
];
var metadata = {
  title: "Price Advance & Decline Range Analysis",
  shortTitle: "PA&DRA",
  overlay: false,
  precision: 5
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var nz = (x) => Number.isFinite(x) ? x : 0;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const srcA = barSource(cfg.seriesA);
  const srcB = barSource(cfg.seriesB);
  const average = () => {
    switch (cfg.averageType) {
      case "Cumulative Average": {
        const cum = taStep.cum();
        return { step: (x, barIndex) => cum.step(x) / (1 + barIndex), commit: () => cum.commit() };
      }
      case "Simple Average":
        return new WindowSma(cfg.length);
      case "Exponential Average": {
        const e = taStep.ema(cfg.length);
        return { step: (x) => e.step(x), commit: () => e.commit() };
      }
      case "Double Exponentional Average": {
        const e1 = taStep.ema(cfg.length);
        const e2 = taStep.ema(cfg.length);
        return { step: (x) => e2.step(e1.step(x)), commit: () => {
          e1.commit();
          e2.commit();
        } };
      }
      default:
        return { step: () => NaN, commit: () => {
        } };
    }
  };
  const colors = [color.green, color.red, color.maroon, color.green, color.gray, color.gray, color.red, color.lime];
  return {
    fullRunReason: () => isBarSource(cfg.seriesA) && isBarSource(cfg.seriesB) ? null : "source of another study",
    init() {
      const avgPos = average();
      const avgNeg = average();
      const s = {
        avgPos,
        avgNeg,
        plots: colors.map(() => []),
        steps: [avgPos, avgNeg],
        vars: { prevP: NaN, prevN: NaN },
        lists: [],
        series: []
      };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const d = srcB(b) - srcA(b);
      const pos = ge(d, 0) ? d : 0;
      const neg = le(d, 0) ? d : 0;
      const pApex = le(nz(v.prevP), pos) ? pos : nz(v.prevP);
      const nApex = ge(nz(v.prevN), neg) ? neg : nz(v.prevN);
      v.prevP = pApex;
      v.prevN = nApex;
      const avgPos = s.avgPos.step(pos, i);
      const avgNeg = s.avgNeg.step(neg, i);
      const avgMaxPos = (avgPos + pApex) / 2;
      const avgMaxNeg = (avgNeg + nApex) / 2;
      const p = s.plots;
      const time = b.time;
      p[0][i] = { time, value: pos, color: colors[0] };
      p[1][i] = { time, value: neg, color: colors[1] };
      p[2][i] = { time, value: pApex, color: colors[2] };
      p[3][i] = { time, value: nApex, color: colors[3] };
      p[4][i] = { time, value: avgPos, color: colors[4] };
      p[5][i] = { time, value: avgNeg, color: colors[5] };
      p[6][i] = { time, value: avgMaxPos, color: colors[6] };
      p[7][i] = { time, value: avgMaxNeg, color: colors[7] };
    },
    result(s) {
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: metadata.precision },
        plots,
        // hline(0, '', color.black): default dashed style
        hlines: [{ value: 0, options: { title: "", color: color.black, linestyle: "dashed" } }],
        // fill(ta0, ta1, #ff52523f); fill(ba0, ba1, #00e6773f)
        fills: [
          { plot1: "plot2", plot2: "plot6", options: { color: "#ff52523f" } },
          { plot1: "plot3", plot2: "plot7", options: { color: "#00e6773f" } }
        ]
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
var PriceAdvanceDeclineRangeAnalysis = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PriceAdvanceDeclineRangeAnalysis,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
