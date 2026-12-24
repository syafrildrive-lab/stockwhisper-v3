import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fibonacci-hh-ll-trama-band.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 55
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 55 }
];
var RATIOS = [11.089, 6.857, 4.235, 2.618, 1.618, 0.618];
var plotConfig = [
  { id: "plot0", title: "Midline", color: color.lime, lineWidth: 3 },
  ...RATIOS.map((_r, k) => ({ id: `plot${k + 1}`, title: `H${6 - k}`, color: color.lime, lineWidth: 1 })),
  ...RATIOS.map((_r, k) => ({ id: `plot${k + 7}`, title: `L${6 - k}`, color: color.red, lineWidth: 1 }))
];
var metadata = {
  title: "Fibonacci HH LL Trend Regularity Adaptive Moving Average Band Ribbon",
  shortTitle: "FIB HHLL TRAMA",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length } = cfg;
  return {
    init() {
      const hi = new WindowExtreme(false, length);
      const lo = new WindowExtreme(true, length);
      const hiChange = taStep.change();
      const loChange = taStep.change();
      const tc = new WindowSma(length);
      const s = {
        hi,
        lo,
        hiChange,
        loChange,
        tc,
        m: [],
        plots: Array.from({ length: 13 }, () => []),
        steps: [hi, lo, hiChange, loChange, tc],
        vars: { ama1: NaN, ama2: NaN },
        lists: [],
        series: []
      };
      s.series = [s.m, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const { high, low, time } = bars[i];
      const hiChange = s.hiChange.step(s.hi.step(high));
      const loChange = s.loChange.step(s.lo.step(low));
      const newExtreme = Math.max(Math.sign(hiChange), 0) > 0 || Math.max(Math.sign(-loChange), 0) > 0 ? 1 : 0;
      const tc = s.tc.step(newExtreme) ** 2;
      const a1 = v.ama1 + tc * (high - v.ama1);
      const a2 = v.ama2 + tc * (low - v.ama2);
      v.ama1 = Number.isFinite(a1) ? a1 : high;
      v.ama2 = Number.isFinite(a2) ? a2 : low;
      const m = (v.ama1 + v.ama2) / 2;
      const dist = (v.ama1 - v.ama2) / 2;
      s.m[i] = m;
      const p = s.plots;
      p[0][i] = { time, value: m, color: i >= 5 && gt(m, s.m[i - 5]) ? color.lime : color.red };
      RATIOS.forEach((r, k) => {
        p[k + 1][i] = { time, value: m + dist * r, color: color.lime };
        p[k + 7][i] = { time, value: m - dist * r, color: color.red };
      });
    },
    result(s) {
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      const transp = [70, 90, 93, 96, 99];
      const fills = [];
      transp.forEach((tr, k) => {
        fills.push({ plot1: `plot${k + 1}`, plot2: `plot${k + 2}`, options: { color: String(color.new(color.lime, tr)) } });
        fills.push({ plot1: `plot${k + 7}`, plot2: `plot${k + 8}`, options: { color: String(color.new(color.red, tr)) } });
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills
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
var FibonacciHhLlTramaBand = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  FibonacciHhLlTramaBand,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
