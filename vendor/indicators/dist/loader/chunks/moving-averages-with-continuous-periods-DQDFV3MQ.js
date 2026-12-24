import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/moving-averages-with-continuous-periods.ts
import { color, math } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  length: 9,
  style: "HMA",
  gradientType: "Three Tone",
  upColor: "#8BFF3D",
  neutralColor: "#9A9A9A",
  downColor: "#FFC01F",
  lineWidth: 3
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "length", type: "float", title: "Length", defval: 9, min: 2, step: 0.125 },
  { id: "style", type: "string", title: "MA Style", defval: "HMA", options: ["SMA", "WMA", "HMA"] },
  { id: "gradientType", type: "string", title: "Gradient Style", defval: "Three Tone", options: ["Solid", "Two Tone", "Three Tone", "Polar"] },
  { id: "upColor", type: "color", title: "Up Color", defval: "#8BFF3D" },
  { id: "neutralColor", type: "color", title: "Neutral/Solid Color", defval: "#9A9A9A" },
  { id: "downColor", type: "color", title: "Down Color", defval: "#FFC01F" },
  { id: "lineWidth", type: "int", title: "Line Width", defval: 3, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Float MA", color: "#9A9A9A", lineWidth: 3 }
];
var metadata = {
  title: "Float MA's [fpma]",
  shortTitle: "Float MA's [fpma]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
var nz = (v, r = 0) => Number.isFinite(v) ? v : r;
function wmaKernel(length) {
  const top = Math.ceil(length);
  let nc = 0;
  for (let x = 0; x <= top; x++)
    nc += Math.max(0, -x + length);
  nc = nz(1 / nc, 1);
  const kernel = [];
  for (let x = 0; x <= top; x++)
    kernel.push(Math.max(0, -x + length) * nc);
  return kernel;
}
var FloatWma = class {
  firstValue = NaN;
  kernel = [];
  prevLength = NaN;
  nextFirst = NaN;
  nextKernel = [];
  nextLength = NaN;
  stepped = false;
  step(source, b, length) {
    this.stepped = true;
    let firstValue = this.firstValue;
    if (isNaN(firstValue) && !isNaN(source[b]))
      firstValue = source[b];
    const prevLength = b > 0 && !isNaN(this.prevLength) ? this.prevLength : length;
    let kernel = this.kernel;
    if (b === 0 || ne(length, prevLength))
      kernel = wmaKernel(length);
    let sum = 0;
    for (let i = 0; i <= kernel.length - 1; i++) {
      const v = b - i >= 0 ? source[b - i] : NaN;
      sum += (isNaN(v) ? firstValue : v) * kernel[i];
    }
    this.nextFirst = firstValue;
    this.nextKernel = kernel;
    this.nextLength = length;
    return sum;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.firstValue = this.nextFirst;
    this.kernel = this.nextKernel;
    this.prevLength = this.nextLength;
  }
};
var FloatSma = class {
  constructor(length) {
    this.length = length;
    this.realLength = Math.ceil(length);
    this.mantissa = length % 1;
  }
  firstValue = NaN;
  nextFirst = NaN;
  stepped = false;
  realLength;
  mantissa;
  step(source, b) {
    this.stepped = true;
    let firstValue = this.firstValue;
    if (isNaN(firstValue) && !isNaN(source[b]))
      firstValue = source[b];
    this.nextFirst = firstValue;
    const realLength = this.realLength;
    let sum = 0;
    for (let i = 0; i <= realLength - 1; i++) {
      let w = 1;
      if (ne(this.mantissa, 0) && i === realLength - 1)
        w = this.mantissa;
      const v = b - i >= 0 ? source[b - i] : NaN;
      sum += (isNaN(v) ? firstValue : v) * w;
    }
    return sum / this.length;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.firstValue = this.nextFirst;
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.length;
  const period = len - 1;
  const atrLength = Math.max(2, len / 1.5);
  return {
    init() {
      const isHma = cfg.style !== "SMA" && cfg.style !== "WMA";
      const s = {
        sma: cfg.style === "SMA" ? new FloatSma(len) : null,
        wma: cfg.style === "WMA" ? new FloatWma() : null,
        half: isHma ? new FloatWma() : null,
        full: isHma ? new FloatWma() : null,
        hma: isHma ? new FloatWma() : null,
        atr: new FloatWma(),
        close: [],
        hmaSrc: [],
        ma: [],
        absDelta: [],
        plot0: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.sma, s.wma, s.half, s.full, s.hma, s.atr].filter((m) => m !== null);
      s.series = [s.close, s.hmaSrc, s.ma, s.absDelta, s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      s.close[i] = bar.close;
      let ma;
      if (s.sma) {
        ma = s.sma.step(s.close, i);
      } else if (s.wma) {
        ma = s.wma.step(s.close, i, len);
      } else {
        const half = s.half.step(s.close, i, period / 2);
        const full = s.full.step(s.close, i, period);
        s.hmaSrc[i] = 2 * half - full;
        ma = s.hma.step(s.hmaSrc, i, Math.sqrt(period));
      }
      s.ma[i] = ma;
      const delta = ma - nz(i > 0 ? s.ma[i - 1] : NaN);
      s.absDelta[i] = Math.abs(delta);
      const atr = s.atr.step(s.absDelta, i, Math.min(i + 1, atrLength));
      const atrNormalDelta = delta / atr;
      const angle = math.todegrees(Math.atan(atrNormalDelta));
      const v = (angle + 90) / 180;
      let c;
      switch (cfg.gradientType) {
        case "Solid":
          c = cfg.neutralColor;
          break;
        case "Two Tone":
          c = String(color.from_gradient(v, 0, 1, cfg.downColor, cfg.upColor));
          break;
        case "Polar":
          c = lt(v, 0.5) ? cfg.downColor : cfg.upColor;
          break;
        default: {
          const center = (1 + 0) / 2;
          c = gt(v, center) ? String(color.from_gradient(v, center + 0, 1, cfg.neutralColor, cfg.upColor)) : lt(v, center) ? String(color.from_gradient(v, 0, center - 0, cfg.downColor, cfg.neutralColor)) : cfg.neutralColor;
        }
      }
      s.plot0[i] = { time: bar.time, value: Number.isFinite(ma) ? ma : NaN, color: c };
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
var MovingAveragesWithContinuousPeriods = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MovingAveragesWithContinuousPeriods,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
