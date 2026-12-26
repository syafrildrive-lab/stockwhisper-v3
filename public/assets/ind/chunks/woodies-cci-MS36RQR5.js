import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/woodies-cci.ts
var defaultInputs = {
  turboLength: 6,
  cciLength: 14
};
var inputConfig = [
  { id: "turboLength", type: "int", title: "CCI Turbo Length", defval: 6, min: 3, max: 14 },
  { id: "cciLength", type: "int", title: "CCI 14 Length", defval: 14, min: 7, max: 20 }
];
var plotConfig = [
  { id: "plot0", title: "CCI Turbo Histogram", color: "#2962FF", lineWidth: 1, style: "histogram" },
  { id: "plot1", title: "CCI Turbo", color: "#009688", lineWidth: 1 },
  { id: "plot2", title: "CCI 14", color: "#F44336", lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_mid", price: 0, color: "#787B86", linestyle: "solid", title: "Zero Line" },
  { id: "hline_upper", price: 100, color: "#787B86", linestyle: "dotted", title: "Hundred Line" },
  { id: "hline_lower", price: -100, color: "#787B86", linestyle: "dotted", title: "Minus Line" }
];
var fillConfig = [];
var metadata = {
  title: "Woodies CCI",
  shortTitle: "Woodies CCI",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var CciWindow = class {
  mean;
  len;
  history = [];
  pending = NaN;
  last = 0;
  next = 0;
  stepped = false;
  constructor(length) {
    if (!(length > 0))
      throw new Error(`cci: length must be greater than 0, ${length} given`);
    this.len = Math.floor(length);
    this.mean = new WindowSma(length);
  }
  step(value) {
    this.stepped = true;
    this.pending = value;
    this.next = this.last;
    const mean = this.mean.step(value);
    const h = this.history;
    const n = h.length;
    if (Number.isNaN(mean) || n < this.len - 1)
      return NaN;
    let sum = 0;
    for (let k = 0; k < this.len; k++)
      sum += Math.abs((k === 0 ? value : n - k >= 0 ? h[n - k] : NaN) - mean);
    const d = sum / this.len;
    if (Number.isNaN(d))
      return NaN;
    if (!(Math.abs(d) <= EPS))
      this.next = (value - mean) / (0.015 * d);
    return this.next;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.last = this.next;
    this.mean.commit();
    this.history.push(this.pending);
    if (this.history.length > this.len * 2 + 1024)
      this.history = this.history.slice(-this.len);
  }
};
function study(inputs) {
  const { turboLength, cciLength } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const turbo = new CciWindow(turboLength);
      const cci = new CciWindow(cciLength);
      const s = {
        turbo,
        cci,
        cci14: [],
        histogramData: [],
        turboData: [],
        cci14Data: [],
        steps: [turbo, cci],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.cci14, s.histogramData, s.turboData, s.cci14Data];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = s.turbo.step(b.close);
      const v = s.cci.step(b.close);
      s.cci14[i] = v;
      const back = (k) => i - k >= 0 ? s.cci14[i - k] : NaN;
      let last5IsDown = true;
      let last5IsUp = true;
      for (let k = 5; k >= 1; k--) {
        last5IsDown = last5IsDown && lt(back(k), 0);
        last5IsUp = last5IsUp && gt(back(k), 0);
      }
      const color = last5IsUp ? "#009688" : last5IsDown ? "#F44336" : lt(v, 0) ? "#009688" : "#F44336";
      s.histogramData[i] = { time: b.time, value: v, color };
      s.turboData[i] = { time: b.time, value: t };
      s.cci14Data[i] = { time: b.time, value: v };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.histogramData.slice(),
          "plot1": s.turboData.slice(),
          "plot2": s.cci14Data.slice()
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
var WoodiesCCI = {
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
  WoodiesCCI,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
