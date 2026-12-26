import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/paft.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  emaLen: 20,
  useWarmup: true,
  hideWeakAfterCross: true,
  colAboveEma: color.green,
  colBelowEma: color.red
};
var inputConfig = [
  { id: "emaLen", type: "int", title: "EMA length", defval: 20, min: 1 },
  { id: "useWarmup", type: "bool", title: "Wait for EMA warm-up before scoring", defval: true },
  { id: "hideWeakAfterCross", type: "bool", title: "Hide until \xB12 confirm (up: <2 to >=2 / down: >-2 to <=-2)", defval: true },
  { id: "colAboveEma", type: "color", title: "Close above EMA", defval: color.green },
  { id: "colBelowEma", type: "color", title: "Close below EMA", defval: color.red }
];
var plotConfig = [
  { id: "plot0", title: "Score", color: color.green, lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "PAFT \u2014 Price Action Follow-Through",
  shortTitle: "PAFT",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const gray = String(color.new(color.gray, 45));
  return {
    init() {
      const ema = taStep.ema(cfg.emaLen);
      const up = taStep.crossover();
      const down = taStep.crossunder();
      const s = {
        ema,
        up,
        down,
        plot0: [],
        steps: [ema, up, down],
        vars: { score: 0, maskAboveEarly: false, maskBelowEarly: false },
        lists: [],
        series: []
      };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const { open, close } = bars[i];
      const ema = s.ema.step(close);
      const crossUp = !!s.up.step(close, ema);
      const crossDown = !!s.down.step(close, ema);
      const resetBar = crossUp && gt(close, ema) || crossDown && lt(close, ema);
      const ready = !cfg.useWarmup || i >= cfg.emaLen;
      if (!ready) {
        v.score = 0;
        v.maskAboveEarly = false;
        v.maskBelowEarly = false;
      } else if (resetBar) {
        if (crossUp) {
          v.score = 1;
          v.maskAboveEarly = true;
          v.maskBelowEarly = false;
        } else if (crossDown) {
          v.score = -1;
          v.maskBelowEarly = true;
          v.maskAboveEarly = false;
        }
      } else {
        const candleDelta = eq(close, open) || eq(close, ema) ? 0 : lt(close, open) ? -1 : 1;
        v.score = v.score + candleDelta;
      }
      const score = v.score;
      if (ready) {
        if (v.maskAboveEarly && ge(score, 2))
          v.maskAboveEarly = false;
        if (v.maskBelowEarly && le(score, -2))
          v.maskBelowEarly = false;
      }
      const weakHidden = cfg.hideWeakAfterCross && ready && (v.maskAboveEarly && lt(score, 2) || v.maskBelowEarly && gt(score, -2));
      const c = gt(close, ema) ? cfg.colAboveEma : lt(close, ema) ? cfg.colBelowEma : gray;
      s.plot0[i] = { time: bars[i].time, value: weakHidden ? NaN : score, color: c };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines: [{ value: 0, options: { title: "Zero", color: String(color.new(color.gray, 50)), linestyle: "dotted" } }]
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
var Paft = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  Paft,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
