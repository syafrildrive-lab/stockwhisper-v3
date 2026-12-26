import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fx-sniper-t3-cci-copy-strategy.ts
import {
  taCore,
  color
} from "oakscriptjs";
var defaultInputs = {
  cciPeriod: 14,
  t3Period: 5,
  b: 0.618
};
var inputConfig = [
  { id: "cciPeriod", type: "int", title: "CCI_Period", defval: 14, min: 1 },
  { id: "t3Period", type: "int", title: "T3_Period", defval: 5, min: 1 },
  { id: "b", type: "float", title: "b", defval: 0.618 }
];
var GREEN = "#008000";
var RED = "#FF0000";
var BLUE = "#0000FF";
var BLACK = "#000000";
var PURPLE = "#800080";
var V1 = (hex) => String(color.new(hex, 35));
var plotConfig = [
  { id: "plot0", title: "T3-CCI", color: V1(BLUE), lineWidth: 1 },
  { id: "plot1", title: "CCIH", color: V1(GREEN), lineWidth: 1, style: "histogram" }
];
var barColorConfig = [{ id: "barcolor0", kind: "barcolor", title: "Bar Color" }];
var metadata = {
  title: "FX Sniper:  T3-CCI Strategy",
  shortTitle: "T3-CCI",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !lt(a, b);
var nz = (x) => Number.isNaN(x) ? 0 : x;
var CciFast = class {
  mean;
  len;
  values = [];
  pending = NaN;
  stepped = false;
  last = 0;
  next = 0;
  constructor(length) {
    taCore.cci([], length);
    this.len = Math.floor(length);
    this.mean = new WindowSma(length);
  }
  step(value) {
    this.stepped = true;
    this.pending = value;
    this.next = this.last;
    const mean = this.mean.step(value);
    const n = this.values.length;
    const len = this.len;
    if (Number.isNaN(mean) || n < len - 1)
      return NaN;
    let sum = 0;
    for (let k = 0; k < len; k++)
      sum += Math.abs((k === 0 ? value : this.values[n - k]) - mean);
    const d = sum / len;
    if (Number.isNaN(d))
      return NaN;
    if (!(Math.abs(d - 0) <= 1e-10))
      this.next = (value - mean) / (0.015 * d);
    return this.next;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.last = this.next;
    this.mean.commit();
    this.values.push(this.pending);
    if (this.values.length > this.len * 2 + 1024)
      this.values = this.values.slice(-this.len);
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const b = cfg.b;
  const b2 = b * b;
  const b3 = b2 * b;
  const c1 = -b3;
  const c2 = 3 * (b2 + b3);
  const c3 = -3 * (2 * b2 + b + b3);
  const c4 = 1 + 3 * b + b3 + 3 * b2;
  const nn = cfg.t3Period < 1 ? 1 : cfg.t3Period;
  const nr = 1 + 0.5 * (nn - 1);
  const w1 = 2 / (nr + 1);
  const w2 = 1 - w1;
  return {
    copyVars: (v) => ({ e: v.e.slice(), pos: v.pos }),
    init() {
      const cci = new CciFast(cfg.cciPeriod);
      const s = {
        cci,
        plot0: [],
        plot1: [],
        barColors: [],
        steps: [cci],
        vars: { e: [NaN, NaN, NaN, NaN, NaN, NaN], pos: 0 },
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1, s.barColors];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const time = bar.time;
      const c = s.cci.step(bar.close);
      const e = s.vars.e;
      let input = c === null || c === void 0 ? NaN : c;
      for (let k = 0; k < 6; k++) {
        e[k] = w1 * input + w2 * nz(e[k]);
        input = e[k];
      }
      const x = c1 * e[5] + c2 * e[4] + c3 * e[3] + c4 * e[2];
      const hColor = ge(x, 0) ? GREEN : lt(x, 0) ? RED : BLACK;
      const pos = gt(x, 0) ? 1 : lt(x, 0) ? -1 : s.vars.pos;
      s.vars.pos = pos;
      s.barColors[i] = { id: "barcolor0", time, color: pos === -1 ? RED : pos === 1 ? GREEN : BLUE };
      const value = Number.isFinite(x) ? x : NaN;
      s.plot0[i] = { time, value };
      s.plot1[i] = { time, value, color: V1(hColor) };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        // hline(0, color=purple, linestyle=line)
        hlines: [{ id: "hline0", value: 0, options: { title: "Level", color: PURPLE, linestyle: "solid", linewidth: 1 } }],
        barColors: s.barColors.slice()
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
var FxSniperT3CciCopyStrategy = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  barColorConfig
};
export {
  FxSniperT3CciCopyStrategy,
  barColorConfig,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
