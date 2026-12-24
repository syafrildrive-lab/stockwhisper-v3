import {
  WindowSum,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/money-flow-pulse.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 13,
  src: "hlc3"
};
var inputConfig = [
  { id: "length", type: "int", title: "MFI Length", defval: 13 },
  { id: "src", type: "source", title: "Source", defval: "hlc3" }
];
var LEMON = String(color.rgb(250, 243, 178));
var PEACH = String(color.rgb(255, 179, 128));
var LIME = String(color.rgb(178, 255, 128));
var ORCHID = String(color.rgb(186, 104, 200));
var ROC_UP = String(color.new(color.green, 33));
var ROC_DOWN = String(color.new(color.red, 33));
var ROC_FLAT = String(color.new(LEMON, 33));
var plotConfig = [
  { id: "plot0", title: "MFI ROC", color: ROC_UP, lineWidth: 2, style: "area" },
  { id: "plot1", title: "MFI", color: LEMON, lineWidth: 1 }
];
var metadata = {
  title: "Money Flow Pulse",
  shortTitle: "Money Flow Pulse",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var fin = (v) => Number.isFinite(v) ? v : NaN;
var le = (a, b) => !isNaN(a) && !isNaN(b) && a - b <= EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && b - a <= EPS;
var zero = (x) => Math.abs(x) <= 1e-10 ? 0 : x;
var MfiWindow = class {
  upper;
  lower;
  prev = NaN;
  pending = NaN;
  stepped = false;
  constructor(length) {
    taStep.mfi(length);
    this.upper = new WindowSum(length);
    this.lower = new WindowSum(length);
  }
  step(value, volume) {
    this.stepped = true;
    this.pending = value;
    const change = value - this.prev;
    const flow = volume * value;
    const u = zero(this.upper.step(le(change, 0) ? 0 : flow));
    const l = zero(this.lower.step(ge(change, 0) ? 0 : flow));
    if (Number.isNaN(u) || Number.isNaN(l))
      return NaN;
    if (l === 0)
      return 100;
    const ratio = 1 + u / l;
    return ratio === 0 ? NaN : 100 - 100 / ratio;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.prev = this.pending;
    this.upper.commit();
    this.lower.commit();
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const source = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const mfi = new MfiWindow(cfg.length);
      const s = { mfi, mfiArr: [], plot0: [], plot1: [], steps: [mfi], vars: {}, lists: [], series: [] };
      s.series = [s.mfiArr, s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const m = s.mfi.step(source(b), b.volume ?? NaN);
      s.mfiArr[i] = m;
      const score = gt(m, 80) ? 2 : gt(m, 60) ? 1 : lt(m, 20) ? -2 : lt(m, 40) ? -1 : 0;
      const mfiColor = score === 2 || score === -2 ? ORCHID : score === 1 ? LIME : score === -1 ? PEACH : LEMON;
      const roc = i > 0 ? m - s.mfiArr[i - 1] : NaN;
      const rocColor = gt(roc, 0) ? ROC_UP : lt(roc, 0) ? ROC_DOWN : ROC_FLAT;
      s.plot0[i] = { time: t, value: fin(roc), color: rocColor };
      s.plot1[i] = { time: t, value: fin(m), color: mfiColor };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: [
          { value: 0, options: { title: "Zero Line", color: String(color.new(LEMON, 50)), linestyle: "solid", linewidth: 1 } }
        ]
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
var MoneyFlowPulse = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MoneyFlowPulse,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
