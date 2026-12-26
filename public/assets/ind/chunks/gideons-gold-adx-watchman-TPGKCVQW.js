import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/gideons-gold-adx-watchman.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  adxlen: 14,
  dilen: 14
};
var inputConfig = [
  { id: "adxlen", type: "int", title: "ADX Smoothing", defval: 14, min: 1 },
  { id: "dilen", type: "int", title: "DI Length", defval: 14, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "ADX Histogram", color: color.green, lineWidth: 2, style: "columns" }
];
var metadata = {
  title: "Gideons Gold \u2014 ADX Watchman",
  shortTitle: "Gideons Gold \u2014 ADX Watchman",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const tr = taStep.tr(false);
      const truerange = taStep.rma(cfg.dilen);
      const plusRma = taStep.rma(cfg.dilen);
      const minusRma = taStep.rma(cfg.dilen);
      const adx = taStep.rma(cfg.adxlen);
      const s = {
        tr,
        truerange,
        plusRma,
        minusRma,
        adx,
        plot0: [],
        steps: [tr, truerange, plusRma, minusRma, adx],
        vars: { plus: NaN, minus: NaN },
        lists: [],
        series: []
      };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const up = i > 0 ? b.high - bars[i - 1].high : NaN;
      const down = i > 0 ? -(b.low - bars[i - 1].low) : NaN;
      const plusDM = isNaN(up) ? NaN : gt(up, down) && gt(up, 0) ? up : 0;
      const minusDM = isNaN(down) ? NaN : gt(down, up) && gt(down, 0) ? down : 0;
      const truerange = s.truerange.step(s.tr.step(b.high, b.low, b.close));
      const plusRma = s.plusRma.step(plusDM);
      const minusRma = s.minusRma.step(minusDM);
      const pv = 100 * plusRma / truerange;
      const mv = 100 * minusRma / truerange;
      const v = s.vars;
      if (!Number.isNaN(pv))
        v.plus = pv;
      if (!Number.isNaN(mv))
        v.minus = mv;
      const plus = v.plus;
      const minus = v.minus;
      const sum = plus + minus;
      const x = Math.abs(plus - minus) / (eq(sum, 0) ? 1 : sum);
      const sig = 100 * s.adx.step(x);
      s.plot0[i] = {
        time: b.time,
        value: Number.isFinite(sig) ? sig : NaN,
        color: le(sig, 20) ? color.red : lt(sig, 22) ? color.yellow : color.green
      };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() }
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
var GideonsGoldAdxWatchman = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  GideonsGoldAdxWatchman,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
