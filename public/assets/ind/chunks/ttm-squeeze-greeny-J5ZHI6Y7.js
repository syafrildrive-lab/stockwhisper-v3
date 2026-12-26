import {
  WindowExtreme,
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ttm-squeeze-greeny.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 20
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 20, min: 0 }
];
var V1 = (hex) => String(color.new(hex, 35));
var RISE_POS = V1("#00FFFF");
var RISE_NEG = V1("#CC00CC");
var FALL_POS = V1("#009B9B");
var FALL_NEG = V1("#FF9BFF");
var GREEN = V1("#008000");
var RED = V1("#FF0000");
var plotConfig = [
  { id: "plot0", title: "Oscillator", color: RISE_POS, lineWidth: 2, style: "histogram" },
  { id: "plot1", title: "Squeeze", color: GREEN, lineWidth: 3, style: "circles" }
];
var metadata = {
  title: "TTM Squeeze",
  shortTitle: "TTM Squeeze",
  overlay: false
};
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const length = cfg.length;
  return {
    init() {
      const sma = new WindowSma(length);
      const hh = new WindowExtreme(false, length);
      const ll = new WindowExtreme(true, length);
      const linreg = taStep.linreg(length, 0);
      const dev = new WindowStdev(length);
      const emaClose = taStep.ema(length);
      const tr = taStep.tr();
      const emaTr = taStep.ema(length);
      const s = {
        sma,
        hh,
        ll,
        linreg,
        dev,
        emaClose,
        tr,
        emaTr,
        osc: [],
        plot0: [],
        plot1: [],
        steps: [sma, hh, ll, linreg, dev, emaClose, tr, emaTr],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.osc, s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const sma = s.sma.step(b.close);
      const hh = s.hh.step(b.high);
      const ll = s.ll.step(b.low);
      const o = s.linreg.step(b.close - ((hh + ll) / 2 + sma) / 2);
      s.osc[i] = o;
      const dev = s.dev.step(b.close);
      const emaClose = s.emaClose.step(b.close);
      const emaTr = s.emaTr.step(s.tr.step(b.high, b.low, b.close));
      const prev = i > 0 ? s.osc[i - 1] : NaN;
      const oscColor = lt(prev, o) ? ge(o, 0) ? RISE_POS : RISE_NEG : ge(o, 0) ? FALL_POS : FALL_NEG;
      const diff = sma + 2 * dev - (emaClose + emaTr);
      s.plot0[i] = { time: b.time, value: o, color: oscColor };
      s.plot1[i] = { time: b.time, value: 0, color: ge(diff, 0) ? GREEN : RED };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() }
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
var TtmSqueezeGreeny = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TtmSqueezeGreeny,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
