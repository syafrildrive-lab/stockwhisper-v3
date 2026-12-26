import {
  WindowSum,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/mfi.ts
import { compare, taStep } from "oakscriptjs";
var defaultInputs = {
  length: 14
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 14, min: 1, max: 2e3 }
];
var plotConfig = [
  { id: "plot0", title: "MF", color: "#7E57C2", lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_upper", price: 80, color: "#787B86", linestyle: "dashed", title: "Overbought" },
  { id: "hline_mid", price: 50, color: "#787B8680", linestyle: "dashed", title: "Middle Band" },
  { id: "hline_lower", price: 20, color: "#787B86", linestyle: "dashed", title: "Oversold" }
];
var fillConfig = [
  { id: "fill_band", plot1: "hline_upper", plot2: "hline_lower", color: "#7E57C21A" }
];
var metadata = {
  title: "Money Flow Index",
  shortTitle: "MFI",
  overlay: false
};
var zero = (x) => Math.abs(x) <= 1e-10 ? 0 : x;
var MfiStep = class {
  upper;
  lower;
  prev = NaN;
  bars = 0;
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
    const change = this.bars === 0 ? NaN : value - this.prev;
    const flow = volume * value;
    const u = zero(this.upper.step(compare.le(change, 0) ? 0 : flow));
    const l = zero(this.lower.step(compare.ge(change, 0) ? 0 : flow));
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
    this.bars++;
    this.upper.commit();
    this.lower.commit();
  }
};
function study(inputs) {
  const { length } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const mfi = new MfiStep(length);
      const s = { mfi, mfiData: [], steps: [mfi], vars: {}, lists: [], series: [] };
      s.series = [s.mfiData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const value = s.mfi.step((b.high + b.low + b.close) / 3, b.volume ?? NaN);
      s.mfiData[i] = { time: b.time, value: value ?? NaN };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.mfiData.slice()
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
var MFI = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig
};
export {
  MFI,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
