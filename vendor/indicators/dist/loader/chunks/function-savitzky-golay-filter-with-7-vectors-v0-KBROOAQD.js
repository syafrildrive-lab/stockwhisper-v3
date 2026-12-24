import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/function-savitzky-golay-filter-with-7-vectors-v0.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  window: 5,
  multipass: 10
};
var inputConfig = [
  { id: "window", type: "int", title: "window", defval: 5 },
  { id: "multipass", type: "int", title: "multipass", defval: 10 }
];
var plotConfig = [
  { id: "plot0", title: "regular", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "scaling", color: color.red, lineWidth: 1 },
  { id: "plot2", title: "duopass", color: color.maroon, lineWidth: 1 },
  { id: "plot3", title: "tripass", color: color.navy, lineWidth: 1 },
  { id: "plot4", title: "multipass", color: color.black, lineWidth: 2 }
];
var metadata = {
  title: "Function Savitzky Golay with 7 Vectors",
  shortTitle: "F",
  overlay: true
};
var at = (x, i, k) => i - k >= 0 ? x[i - k] : NaN;
var poly = (h, w) => {
  const a = -2 * h(6 * w);
  const b = 3 * h(5 * w);
  const c = 6 * h(4 * w);
  const d = 7 * h(3 * w);
  const e = 6 * h(2 * w);
  const f = 3 * h(1 * w);
  return (a + b + c + d + e + f - 2 * h(0)) / 21;
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const w = cfg.window;
  const passes = cfg.multipass;
  const colors = [color.blue, color.red, color.maroon, color.navy, color.black];
  return {
    // a negative window reads the next bars
    fullRunReason: () => w < 0 ? "negative window reads the next bars" : null,
    init(bars) {
      if (passes < 0)
        throw new Error("Invalid history offset: multipass must not be negative");
      const s = {
        close: [],
        scaling: [],
        duopass: [],
        lastArg: [],
        plots: colors.map(() => []),
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.close, s.scaling, s.duopass, s.lastArg, ...s.plots];
      if (w < 0)
        for (let j = 0; j < bars.length; j++)
          s.close[j] = bars[j].close;
      return s;
    },
    bar(s, i, bars) {
      const { close, scaling, duopass, lastArg } = s;
      close[i] = bars[i].close;
      const regular = poly((k) => at(close, i, k), 1);
      scaling[i] = poly((k) => at(close, i, k), w);
      duopass[i] = poly((k) => at(scaling, i, k), 1);
      const tripass = poly((k) => at(duopass, i, k), 1);
      let r = close[i];
      for (let j = 0; j <= passes; j++) {
        const arg = at(close, i, j);
        const f = poly((k) => k === 0 ? arg : at(lastArg, i, k), w);
        r += (f - r) / 2;
        lastArg[i] = arg;
      }
      const time = bars[i].time;
      const values = [regular, scaling[i], duopass[i], tripass, r];
      for (let p = 0; p < 5; p++) {
        const v = values[p];
        s.plots[p][i] = { time, value: Number.isFinite(v) ? v : NaN, color: colors[p] };
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice(),
          plot4: s.plots[4].slice()
        }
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
var FunctionSavitzkyGolayFilterWith7VectorsV0 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  FunctionSavitzkyGolayFilterWith7VectorsV0,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
