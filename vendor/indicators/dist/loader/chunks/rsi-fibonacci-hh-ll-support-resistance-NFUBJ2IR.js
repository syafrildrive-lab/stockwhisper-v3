import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-fibonacci-hh-ll-support-resistance.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 55
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 55 }
];
var LEVELS = [1.618, 2.618, 3.618, 5.618, 8.618, 13.618];
var plotConfig = [
  { id: "plot0", title: "Midline", color: color.lime, lineWidth: 3 },
  // ph6 .. ph1, then pl6 .. pl1 (Pine plot order)
  ...[6, 5, 4, 3, 2, 1].map((k, j) => ({ id: `plot${1 + j}`, title: `Upper ${k}`, color: color.lime, lineWidth: 1 })),
  ...[6, 5, 4, 3, 2, 1].map((k, j) => ({ id: `plot${7 + j}`, title: `Lower ${k}`, color: color.red, lineWidth: 1 }))
];
var metadata = {
  title: "Fibonacci HH LL Trend Regularity Adaptive Moving Average Band Ribbon",
  shortTitle: "Fibonacci TRAMA Band",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length } = cfg;
  return {
    init() {
      const highest = new WindowExtreme(false, length);
      const lowest = new WindowExtreme(true, length);
      const regularity = new WindowSma(length);
      const plots = Array.from({ length: 13 }, () => []);
      const s = {
        highest,
        lowest,
        regularity,
        m: [],
        plots,
        steps: [highest, lowest, regularity],
        vars: { prevHighest: NaN, prevLowest: NaN, ama1: NaN, ama2: NaN },
        lists: [],
        series: []
      };
      s.series = [s.m, ...plots];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const { high, low, time } = bars[i];
      const highest = s.highest.step(high);
      const lowest = s.lowest.step(low);
      const hh = i > 0 ? Math.max(Math.sign(highest - v.prevHighest), 0) : NaN;
      const ll = i > 0 ? Math.max(Math.sign((lowest - v.prevLowest) * -1), 0) : NaN;
      v.prevHighest = highest;
      v.prevLowest = lowest;
      const flag = !isNaN(hh) && hh !== 0 || !isNaN(ll) && ll !== 0 ? 1 : 0;
      const regularity = s.regularity.step(flag);
      const tc = Math.pow(regularity, 2);
      const a1 = v.ama1 + tc * (high - v.ama1);
      const a2 = v.ama2 + tc * (low - v.ama2);
      v.ama1 = isNaN(a1) ? high : a1;
      v.ama2 = isNaN(a2) ? low : a2;
      const m = (v.ama1 + v.ama2) / 2;
      const dist = (v.ama1 - v.ama2) / 2;
      s.m[i] = m;
      s.plots[0][i] = { time, value: m, color: i >= 5 && gt(m, s.m[i - 5]) ? color.lime : color.red };
      for (let j = 0; j < 6; j++) {
        const k = 5 - j;
        s.plots[1 + j][i] = { time, value: m + dist * LEVELS[k], color: color.lime };
        s.plots[7 + j][i] = { time, value: m - dist * LEVELS[k], color: color.red };
      }
    },
    result(s) {
      const plots = {};
      plots.plot0 = s.plots[0].slice();
      for (let j = 0; j < 6; j++) {
        plots[`plot${1 + j}`] = s.plots[1 + j].slice();
        plots[`plot${7 + j}`] = s.plots[7 + j].slice();
      }
      const transp = [70, 90, 93, 96, 99];
      const fills = transp.flatMap((tr, j) => [
        { plot1: `plot${1 + j}`, plot2: `plot${2 + j}`, options: { title: "Plots Background", color: String(color.new(color.lime, tr)) } },
        { plot1: `plot${7 + j}`, plot2: `plot${8 + j}`, options: { title: "Plots Background", color: String(color.new(color.red, tr)) } }
      ]);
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
var RsiFibonacciHhLlSupportResistance = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RsiFibonacciHhLlSupportResistance,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
