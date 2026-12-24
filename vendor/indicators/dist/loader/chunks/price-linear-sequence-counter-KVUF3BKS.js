import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/price-linear-sequence-counter.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 24,
  sa: "open",
  sb: "close"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length:", defval: 24 },
  { id: "sa", type: "source", title: "Series A:", defval: "open" },
  { id: "sb", type: "source", title: "Series B:", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "PLS", color: color.green, lineWidth: 1, style: "columns" },
  { id: "plot1", title: "NLS", color: color.red, lineWidth: 1, style: "columns" },
  { id: "plot2", title: "PL", color: color.black, lineWidth: 1 },
  { id: "plot3", title: "NL", color: color.black, lineWidth: 1 }
];
var metadata = {
  title: "Price Linear Sequence Counter",
  shortTitle: "PLSC",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var nz = (x) => isNaN(x) ? 0 : x;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const sa = barSource(cfg.sa);
  const sb = barSource(cfg.sb);
  return {
    fullRunReason: () => isBarSource(cfg.sa) && isBarSource(cfg.sb) ? null : "source of another study",
    init() {
      const s = {
        pls: [],
        nls: [],
        pl: [],
        nl: [],
        steps: [],
        lists: [],
        series: [],
        vars: { prevPls: NaN, prevNls: NaN, prevPl: NaN, prevNl: NaN }
      };
      s.series = [s.pls, s.nls, s.pl, s.nl];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const v = s.vars;
      const difrange = sb(bar) - sa(bar);
      const posdifrange = ge(difrange, 0) ? difrange : 0;
      const negdifrange = le(difrange, 0) ? difrange : 0;
      const p = gt(posdifrange, 0) ? nz(v.prevPls) + 1 : 0;
      const q = lt(negdifrange, 0) ? nz(v.prevNls) - 1 : 0;
      const a = le(nz(v.prevPl), p) ? p : nz(v.prevPl);
      const b = ge(nz(v.prevNl), q) ? q : nz(v.prevNl);
      s.pls[i] = { time: bar.time, value: p, color: color.green };
      s.nls[i] = { time: bar.time, value: q, color: color.red };
      s.pl[i] = { time: bar.time, value: a, color: color.black };
      s.nl[i] = { time: bar.time, value: b, color: color.black };
      v.prevPls = p;
      v.prevNls = q;
      v.prevPl = a;
      v.prevNl = b;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.pls.slice(),
          plot1: s.nls.slice(),
          plot2: s.pl.slice(),
          plot3: s.nl.slice()
        },
        // hline(0, '0', color.black): Pine default style dashed
        hlines: [{ value: 0, options: { title: "0", color: color.black, linestyle: "dashed" } }]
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
var PriceLinearSequenceCounter = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PriceLinearSequenceCounter,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
