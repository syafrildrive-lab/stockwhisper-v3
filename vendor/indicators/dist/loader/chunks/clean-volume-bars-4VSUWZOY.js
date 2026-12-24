import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/clean-volume-bars.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 20
};
var inputConfig = [
  { id: "length", type: "int", title: "Volume SMA Length", defval: 20 }
];
var plotConfig = [
  { id: "plot0", title: "Volume", color: color.green, lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Avg Volume", color: color.yellow, lineWidth: 1 },
  { id: "plot2", title: "Above Avg Highlight", color: color.white, lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "Clean Volume Bars (Green/Red + Above Avg Highlight)",
  shortTitle: "Clean Volume Bars (Green/Red + Above Avg Highlight)",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ma = new WindowSma(cfg.length);
      const s = { ma, plot0: [], plot1: [], plot2: [], steps: [ma], vars: {}, lists: [], series: [] };
      s.series = [s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const volume = b.volume ?? NaN;
      const volMA = s.ma.step(volume) ?? NaN;
      const isBull = ge(b.close, b.open);
      s.plot0[i] = { time: b.time, value: volume, color: isBull ? color.green : color.red };
      s.plot1[i] = { time: b.time, value: volMA, color: color.yellow };
      s.plot2[i] = { time: b.time, value: volume, color: gt(volume, volMA) ? isBull ? color.white : color.black : "transparent" };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() }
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
var CleanVolumeBars = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  CleanVolumeBars,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
