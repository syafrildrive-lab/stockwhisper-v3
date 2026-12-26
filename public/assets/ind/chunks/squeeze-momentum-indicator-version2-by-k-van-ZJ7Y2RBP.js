import {
  LinregStep,
  WindowExtreme,
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/squeeze-momentum-indicator-version2-by-k-van.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  mult: 2,
  lengthKC: 20,
  multKC: 1.5,
  signalPeriod: 5,
  useTrueRange: true
};
var inputConfig = [
  { id: "length", type: "int", title: "BB Length", defval: 20 },
  { id: "mult", type: "float", title: "BB MultFactor", defval: 2 },
  { id: "lengthKC", type: "int", title: "KC Length", defval: 20 },
  { id: "multKC", type: "float", title: "KC MultFactor", defval: 1.5 },
  { id: "signalPeriod", type: "int", title: "Signal Length", defval: 5 },
  { id: "useTrueRange", type: "bool", title: "Use TrueRange (KC)", defval: true }
];
var V1 = (hex) => String(color.new(hex, 35));
var BLUE = V1("#0000FF");
var BLACK = V1("#000000");
var GRAY = V1("#808080");
var RED = V1("#FF0000");
var plotConfig = [
  { id: "plot0", title: "Plot", color: BLUE, lineWidth: 2 },
  { id: "plot1", title: "Plot", color: BLUE, lineWidth: 2, style: "cross" },
  { id: "plot2", title: "Plot", color: RED, lineWidth: 2 }
];
var metadata = {
  title: "Squeeze Momentum Indicator [LazyBear] Version2 by K\u0131van\xC7 fr3762",
  shortTitle: "SQZMOMv2",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length, lengthKC, multKC, signalPeriod, useTrueRange } = cfg;
  const num = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const basis = new WindowSma(length);
      const sd = new WindowStdev(length);
      const shared = lengthKC === length;
      const ma = shared ? basis : new WindowSma(lengthKC);
      const tr = taStep.tr(false);
      const rangema = new WindowSma(lengthKC);
      const hh = new WindowExtreme(false, lengthKC);
      const ll = new WindowExtreme(true, lengthKC);
      const linreg = new LinregStep(lengthKC, 0);
      const signal = new WindowSma(signalPeriod);
      const s = {
        basis,
        sd,
        ma,
        tr,
        rangema,
        hh,
        ll,
        linreg,
        signal,
        plot0: [],
        plot1: [],
        plot2: [],
        steps: [basis, sd, ...shared ? [] : [ma], tr, rangema, hh, ll, linreg, signal],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const close = b.close;
      const basis = s.basis.step(close);
      const sd = s.sd.step(close);
      const upperBB = basis + multKC * sd;
      const lowerBB = basis - multKC * sd;
      const ma = s.ma === s.basis ? basis : s.ma.step(close);
      const range = useTrueRange ? s.tr.step(b.high, b.low, b.close) : b.high - b.low;
      const rangema = s.rangema.step(range);
      const upperKC = ma + rangema * multKC;
      const lowerKC = ma - rangema * multKC;
      const hh = s.hh.step(b.high);
      const ll = s.ll.step(b.low);
      const src = close - ((hh + ll) / 2 + ma) / 2;
      const val = s.linreg.step(src);
      const signal = s.signal.step(val);
      s.plot0[i] = { time: b.time, value: num(val) };
      const sqzOn = gt(lowerBB, lowerKC) && lt(upperBB, upperKC);
      const sqzOff = lt(lowerBB, lowerKC) && gt(upperBB, upperKC);
      const noSqz = !sqzOn && !sqzOff;
      s.plot1[i] = { time: b.time, value: 0, color: noSqz ? BLUE : sqzOn ? BLACK : GRAY };
      s.plot2[i] = { time: b.time, value: num(signal) };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() }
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
var SqueezeMomentumIndicatorVersion2 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  SqueezeMomentumIndicatorVersion2,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
