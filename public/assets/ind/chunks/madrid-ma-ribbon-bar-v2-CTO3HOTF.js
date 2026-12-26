import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/madrid-ma-ribbon-bar-v2.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  exponential: true
};
var inputConfig = [
  { id: "exponential", type: "bool", title: "Exponential MA", defval: true }
];
var LEVELS = Array.from({ length: 20 }, (_, k) => 5 * (k + 1));
var plotConfig = LEVELS.map((lvl, k) => ({
  id: `plot${k}`,
  title: `MMA${lvl < 10 ? "0" : ""}${lvl}`,
  color: "#2962FF",
  lineWidth: 2,
  style: "columns",
  histbase: lvl - 5
}));
var metadata = {
  title: "Madrid MA Ribbon Bar v2",
  shortTitle: "MMARB",
  overlay: false,
  precision: 0
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b > -EPS;
var le = (a, b) => b - a > -EPS;
function study(inputs) {
  const { exponential } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const mas = LEVELS.map((len) => exponential ? taStep.ema(len) : new WindowSma(len));
      const s = {
        mas,
        vals: LEVELS.map(() => []),
        plots: LEVELS.map(() => []),
        steps: mas,
        vars: {},
        lists: [],
        series: []
      };
      s.series = [...s.vals, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const c = b.close;
      for (let k = 0; k < LEVELS.length; k++)
        s.vals[k][i] = s.mas[k].step(c);
      const ma05 = s.vals[0];
      const ma100 = s.vals[19];
      const colourOf = (ma) => {
        const ch = i > 0 ? ma[i] - ma[i - 1] : NaN;
        const above = gt(ma05[i], ma100[i]);
        const below = lt(ma05[i], ma100[i]);
        if (ge(ch, 0) && above)
          return color.lime;
        if (lt(ch, 0) && above)
          return color.maroon;
        if (le(ch, 0) && below)
          return color.red;
        if (ge(ch, 0) && below)
          return color.green;
        return color.gray;
      };
      for (let k = 0; k < LEVELS.length; k++) {
        s.plots[k][i] = { time: b.time, value: LEVELS[k], color: colourOf(s.vals[Math.min(k, 17)]) };
      }
    },
    result(s) {
      const plots = {};
      LEVELS.forEach((_, k) => {
        plots[`plot${k}`] = s.plots[k].slice();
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
var MadridMaRibbonBarV2 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MadridMaRibbonBarV2,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
