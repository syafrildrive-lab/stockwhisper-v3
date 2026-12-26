import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/mid-term-ribbon.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [
  { id: "plot0", title: "Fast EMA", color: color.white, lineWidth: 1 },
  { id: "plot1", title: "Slow SMA", color: color.yellow, lineWidth: 1 }
];
var metadata = {
  title: "Mid-term Ribbon",
  shortTitle: "Mid-term Ribbon",
  overlay: true
};
var lt = (a, b) => b - a > 1e-10;
function study() {
  return {
    init() {
      const ema = taStep.ema(14);
      const sma = new WindowSma(26);
      const s = { ema, sma, plot0: [], plot1: [], fillColors: [], steps: [ema, sma], vars: {}, lists: [], series: [] };
      s.series = [s.plot0, s.plot1, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const price = (3 * b.close + 2 * b.open + b.high + b.low) / 7;
      const outf = s.ema.step(price);
      const outs = s.sma.step(price);
      s.plot0[i] = { time: b.time, value: outf, color: color.white };
      s.plot1[i] = { time: b.time, value: outs, color: color.yellow };
      s.fillColors[i] = lt(outf, outs) ? color.red : color.green;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        fills: [{ plot1: "plot0", plot2: "plot1", colors: s.fillColors.slice() }]
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}) {
  return fullResult(createRun(_inputs).update(bars));
}
var MidTermRibbon = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MidTermRibbon,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
