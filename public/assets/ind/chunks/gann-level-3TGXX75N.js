import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/gann-level.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var TITLES = [
  "GANN Base",
  "Support 1",
  "Support 2",
  "Support 3",
  "Support 4",
  "Support 5",
  "Support 6",
  "Resistance 1",
  "Resistance 2",
  "Resistance 3",
  "Resistance 4",
  "Resistance 5",
  "Resistance 6"
];
var COLORS = [color.black, ...new Array(6).fill(color.red), ...new Array(6).fill(color.green)];
var STEPS = [0, -0.25, -0.5, -0.75, -1, -1.25, -1.5, 0.25, 0.5, 0.75, 1, 1.25, 1.5];
var plotConfig = TITLES.map((title, k) => ({
  id: `plot${k}`,
  title,
  color: COLORS[k],
  lineWidth: 1,
  style: "cross"
}));
var metadata = {
  title: "GANN Level",
  shortTitle: "GANN Level",
  overlay: true
};
var round = (x) => Math.round(x);
var roundIfBelow60 = (val) => 60 - val > 1e-10 ? round(val * 10) / 10 : round(val);
function study() {
  return {
    init() {
      const levels = STEPS.map(() => []);
      return { levels, steps: [], vars: {}, lists: [], series: levels };
    },
    bar(s, i, bars) {
      const b = bars[i];
      const base = round(Math.sqrt(b.open));
      for (let k = 0; k < STEPS.length; k++) {
        const v = base + STEPS[k];
        s.levels[k][i] = { time: b.time, value: roundIfBelow60(v * v), color: COLORS[k] };
      }
    },
    result(s) {
      const plots = {};
      s.levels.forEach((level, k) => {
        plots[`plot${k}`] = level.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots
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
var GannLevel = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  GannLevel,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
