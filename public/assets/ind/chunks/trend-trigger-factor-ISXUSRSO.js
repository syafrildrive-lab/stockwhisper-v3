import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trend-trigger-factor.ts
var defaultInputs = {
  length: 15,
  buyTrigger: 100,
  sellTrigger: -100
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 15, min: 1 },
  { id: "buyTrigger", type: "int", title: "Buy Trigger", defval: 100 },
  { id: "sellTrigger", type: "int", title: "Sell Trigger", defval: -100 }
];
var plotConfig = [
  { id: "plot0", title: "TTF", color: "#800000", lineWidth: 2 },
  { id: "plot1", title: "Buy Clip", color: "#FFFFFF", lineWidth: 1 },
  { id: "plot2", title: "Sell Clip", color: "#FFFFFF", lineWidth: 1 }
];
var metadata = {
  title: "Trend Trigger Factor",
  shortTitle: "TTF",
  overlay: false
};
function study(inputs) {
  const { length, buyTrigger, sellTrigger } = { ...defaultInputs, ...inputs };
  const warmup = 2 * length;
  return {
    init() {
      const hhStep = new WindowExtreme(false, length);
      const llStep = new WindowExtreme(true, length);
      const s = {
        hhStep,
        llStep,
        hhArr: [],
        llArr: [],
        ttfPlot: [],
        bsPlot: [],
        usPlot: [],
        steps: [hhStep, llStep],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.hhArr, s.llArr, s.ttfPlot, s.bsPlot, s.usPlot];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      s.hhArr[i] = s.hhStep.step(b.high);
      s.llArr[i] = s.llStep.step(b.low);
      let ttf;
      if (i < warmup) {
        ttf = NaN;
      } else {
        const hh = s.hhArr[i] ?? 0;
        const ll = s.llArr[i] ?? 0;
        const hhPrev = s.hhArr[i - length] ?? 0;
        const llPrev = s.llArr[i - length] ?? 0;
        const bp = hh - llPrev;
        const sp = hhPrev - ll;
        const denom = 0.5 * (bp + sp);
        ttf = denom !== 0 ? 100 * (bp - sp) / denom : 0;
      }
      const time = b.time;
      s.ttfPlot[i] = { time, value: isNaN(ttf) ? NaN : ttf };
      s.bsPlot[i] = { time, value: isNaN(ttf) ? NaN : ttf > buyTrigger ? buyTrigger : ttf };
      s.usPlot[i] = { time, value: isNaN(ttf) ? NaN : ttf < sellTrigger ? sellTrigger : ttf };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.ttfPlot.slice(), "plot1": s.bsPlot.slice(), "plot2": s.usPlot.slice() },
        // fill(bl, tl, color=green, transp=75); fill(ul, tl, color=red, transp=75)
        fills: [
          { plot1: "plot1", plot2: "plot0", options: { color: "rgba(0,128,0,0.25)" } },
          { plot1: "plot2", plot2: "plot0", options: { color: "rgba(255,0,0,0.25)" } }
        ],
        hlines: [
          { value: buyTrigger, options: { color: "#787B86", linestyle: "dashed", title: "Buy" } },
          { value: 0, options: { color: "#787B86", linestyle: "dotted", title: "Zero" } },
          { value: sellTrigger, options: { color: "#787B86", linestyle: "dashed", title: "Sell" } }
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
var TrendTriggerFactor = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TrendTriggerFactor,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
