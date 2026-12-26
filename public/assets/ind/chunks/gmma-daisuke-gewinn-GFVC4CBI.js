import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/gmma-daisuke-gewinn.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  period1: 3,
  period2: 5,
  period3: 8,
  period4: 10,
  period5: 12,
  period6: 15,
  period7: 30,
  period8: 35,
  period9: 40,
  period10: 45,
  period11: 50,
  period12: 60
};
var KEYS = [
  "period1",
  "period2",
  "period3",
  "period4",
  "period5",
  "period6",
  "period7",
  "period8",
  "period9",
  "period10",
  "period11",
  "period12"
];
var inputConfig = KEYS.map((id, k) => ({
  id,
  type: "int",
  title: `EMA${k + 1} Period`,
  defval: defaultInputs[id]
}));
var GREEN = String(color.new("#008000", 35));
var RED = String(color.new("#FF0000", 35));
var plotConfig = KEYS.map((_, k) => ({
  id: `plot${k}`,
  title: k < 6 ? `short${k + 1}` : `long${k - 5}`,
  color: k < 6 ? GREEN : RED,
  lineWidth: 1
}));
var metadata = {
  title: "GMMA",
  shortTitle: "GMMA",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const emas = KEYS.map((key) => taStep.ema(cfg[key]));
      const points = KEYS.map(() => []);
      return { emas, points, steps: emas, vars: {}, lists: [], series: points };
    },
    bar(s, i, bars) {
      const b = bars[i];
      for (let k = 0; k < KEYS.length; k++)
        s.points[k][i] = { time: b.time, value: s.emas[k].step(b.close) ?? NaN };
    },
    result(s) {
      const plots = {};
      KEYS.forEach((_key, k) => {
        plots[`plot${k}`] = s.points[k].slice();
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
var GmmaDaisukeGewinn = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  GmmaDaisukeGewinn,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
