import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/golden-death-cross-highlighter.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastLength: 50,
  slowLength: 200,
  goldenOpacity: 90,
  deathOpacity: 90,
  fastMAColor: color.blue,
  slowMAColor: color.red,
  fastMAWidth: 2,
  slowMAWidth: 2,
  fastMAStyle: "Solid",
  slowMAStyle: "Solid"
};
var STYLES = ["Solid", "Dashed", "Dotted"];
var inputConfig = [
  { id: "fastLength", type: "int", title: "Fast MA Length", defval: 50 },
  { id: "slowLength", type: "int", title: "Slow MA Length", defval: 200 },
  { id: "goldenOpacity", type: "int", title: "Golden Cross Highlight Opacity", defval: 90, min: 0, max: 100 },
  { id: "deathOpacity", type: "int", title: "Death Cross Highlight Opacity", defval: 90, min: 0, max: 100 },
  { id: "fastMAColor", type: "color", title: "Fast MA Color", defval: color.blue },
  { id: "slowMAColor", type: "color", title: "Slow MA Color", defval: color.red },
  { id: "fastMAWidth", type: "int", title: "Fast MA Width", defval: 2, min: 1, max: 4 },
  { id: "slowMAWidth", type: "int", title: "Slow MA Width", defval: 2, min: 1, max: 4 },
  { id: "fastMAStyle", type: "string", title: "Fast MA Style", defval: "Solid", options: STYLES },
  { id: "slowMAStyle", type: "string", title: "Slow MA Style", defval: "Solid", options: STYLES }
];
var plotConfig = [
  { id: "plot0", title: "Fast MA", color: color.blue, lineWidth: 2, style: "line" },
  { id: "plot1", title: "Slow MA", color: color.red, lineWidth: 2, style: "line" }
];
var metadata = {
  title: "Golden/Death Cross Highlighter",
  shortTitle: "Golden/Death Cross Highlighter",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const goldenColor = String(color.new(color.yellow, cfg.goldenOpacity));
  const deathColor = String(color.new(color.red, cfg.deathOpacity));
  return {
    init() {
      const fast = new WindowSma(cfg.fastLength);
      const slow = new WindowSma(cfg.slowLength);
      const over = taStep.crossover();
      const under = taStep.crossunder();
      const s = {
        fast,
        slow,
        over,
        under,
        plot0: [],
        plot1: [],
        golden: [],
        death: [],
        bgColors: [],
        steps: [fast, slow, over, under],
        vars: { inGoldenCross: false, inDeathCross: false },
        lists: [],
        series: []
      };
      s.lists = [s.bgColors];
      s.series = [s.plot0, s.plot1, s.golden, s.death];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const fastMA = s.fast.step(b.close);
      const slowMA = s.slow.step(b.close);
      const goldenCross = s.over.step(fastMA, slowMA);
      const deathCross = s.under.step(fastMA, slowMA);
      if (goldenCross) {
        v.inGoldenCross = true;
        v.inDeathCross = false;
      } else if (deathCross) {
        v.inGoldenCross = false;
        v.inDeathCross = true;
      }
      const bullishCondition = v.inGoldenCross && gt(b.close, fastMA) && gt(b.close, slowMA);
      const bearishCondition = v.inDeathCross && lt(b.close, fastMA) && lt(b.close, slowMA);
      if (bullishCondition)
        s.bgColors.push({ time: b.time, color: goldenColor });
      else if (bearishCondition)
        s.bgColors.push({ time: b.time, color: deathColor });
      s.plot0[i] = { time: b.time, value: fastMA, color: cfg.fastMAColor };
      s.plot1[i] = { time: b.time, value: slowMA, color: cfg.slowMAColor };
      s.golden[i] = !!goldenCross;
      s.death[i] = !!deathCross;
    },
    result(s, bars) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        bgColors: s.bgColors.slice(),
        // alertcondition(goldenCross, "Golden Cross") / alertcondition(deathCross, "Death Cross")
        alerts: alertStates(alertConditions, bars, [s.golden, s.death])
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
var alertConditions = [
  { id: "alert0", title: "Golden Cross", message: "Golden Cross Detected!" },
  { id: "alert1", title: "Death Cross", message: "Death Cross Detected!" }
];
var GoldenDeathCrossHighlighter = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  GoldenDeathCrossHighlighter,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
