import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/volatility-stop.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  src: "close",
  factor: 2
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 20, min: 2 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "factor", type: "float", title: "Multiplier", defval: 2, min: 0.25, step: 0.25 }
];
var plotConfig = [
  { id: "plot0", title: "Volatility Stop", color: "#009688", lineWidth: 1, style: "cross" }
];
var metadata = {
  title: "Volatility Stop",
  shortTitle: "VStop",
  overlay: true
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var pmax = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
var pmin = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.min(a, b);
function study(inputs) {
  const { length, src: srcInput, factor } = { ...defaultInputs, ...inputs };
  const source = barSource(srcInput);
  return {
    fullRunReason: () => isBarSource(srcInput) ? null : "source of another study",
    init() {
      const tr = taStep.tr(false);
      const atr = taStep.atr(length);
      const s = {
        tr,
        atr,
        data: [],
        steps: [tr, atr],
        // var max = src; var min = src; var uptrend = true; var float stop = na (inside `if not na(src)`)
        vars: { started: false, max: NaN, min: NaN, uptrend: true, stop: NaN, first: true },
        lists: [],
        series: []
      };
      s.series = [s.data];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const src = source(b);
      const tr = s.tr.step(b.high, b.low, b.close);
      const atr = s.atr.step(b.high, b.low, b.close);
      let value = NaN;
      if (!isNaN(src)) {
        if (!v.started) {
          v.max = src;
          v.min = src;
          v.started = true;
        }
        const atrScaled = atr * factor;
        const atrM = isNaN(atrScaled) ? tr : atrScaled;
        v.max = pmax(v.max, src);
        v.min = pmin(v.min, src);
        const next = v.uptrend ? pmax(v.stop, v.max - atrM) : pmin(v.stop, v.min + atrM);
        v.stop = isNaN(next) ? src : next;
        const prevUptrend = v.uptrend;
        v.uptrend = ge(src - v.stop, 0);
        if (v.uptrend !== prevUptrend && !v.first) {
          v.max = src;
          v.min = src;
          v.stop = v.uptrend ? v.max - atrM : v.min + atrM;
        }
        value = v.stop;
      }
      v.first = false;
      s.data[i] = { time: b.time, value, color: v.uptrend ? "#009688" : "#F44336" };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.data.slice()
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
var VolatilityStop = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolatilityStop,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
