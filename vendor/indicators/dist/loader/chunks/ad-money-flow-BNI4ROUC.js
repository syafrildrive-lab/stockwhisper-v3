import {
  WindowExtreme,
  WindowSma,
  WindowVwma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ad-money-flow.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  len: 9,
  priceEnable: true,
  adWeight: 0,
  showADMF: false,
  showHist: true,
  ma1Type: "EMA",
  ma1Length: 2,
  ma2Type: "EMA",
  ma2Length: 2,
  crossMrk: true,
  colorBars: true,
  colorPlusMinus: false,
  colorGrad: false,
  normPeriod: 100,
  fillRibbon: true
};
var MA_TYPES = ["EMA", "DEMA", "TEMA", "WMA", "VWMA", "SMA", "SMMA", "HMA"];
var inputConfig = [
  { id: "len", type: "int", title: "ADMF period length", defval: 9, min: 1 },
  { id: "priceEnable", type: "bool", title: "Factor price (= money flow)", defval: true },
  { id: "adWeight", type: "float", title: "A/D weight (at 1 all volume is included)", defval: 0, min: 0, max: 1, step: 0.5 },
  { id: "showADMF", type: "bool", title: "Show original ADMA line", defval: false },
  { id: "showHist", type: "bool", title: "Show histogram", defval: true },
  { id: "ma1Type", type: "string", title: "MA smoother for ADMF", defval: "EMA", options: MA_TYPES },
  { id: "ma1Length", type: "int", title: "MA Length for ADMF", defval: 2, min: 1, step: 1 },
  { id: "ma2Type", type: "string", title: "MA smoother for signal", defval: "EMA", options: MA_TYPES },
  { id: "ma2Length", type: "int", title: "MA Length for signal", defval: 2, min: 1, step: 1 },
  { id: "crossMrk", type: "bool", title: "Crossover markers (otherwise advance/declibe markers)", defval: true },
  { id: "colorBars", type: "bool", title: "Color bars", defval: true },
  { id: "colorPlusMinus", type: "bool", title: "Color based on range", defval: false },
  { id: "colorGrad", type: "bool", title: "Gradient coloring", defval: false },
  { id: "normPeriod", type: "int", title: "Gradient normalize range, bars back", defval: 100, min: 10, step: 10 },
  { id: "fillRibbon", type: "bool", title: "Fill ribbon", defval: true }
];
var ADMF_COLOR = String(color.new(color.rgb(200, 200, 255), 0));
var SMOOTHED_COLOR = String(color.new(color.rgb(36, 91, 240), 0));
var SIGNAL_COLOR = String(color.new(color.rgb(208, 158, 8), 0));
var HIST_UP = String(color.new(color.green, 60));
var HIST_DOWN = String(color.new(color.red, 60));
var BARS_UP = String(color.new(color.green, 10));
var BARS_DOWN = String(color.new(color.red, 10));
var plotConfig = [
  { id: "plot0", title: "A/D Money Flow", color: ADMF_COLOR, lineWidth: 1 },
  { id: "plot1", title: "A/D Money Flow smoothed", color: SMOOTHED_COLOR, lineWidth: 1 },
  { id: "plot2", title: "Signal", color: SIGNAL_COLOR, lineWidth: 1 },
  { id: "plot3", title: "Histogram", color: HIST_UP, lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "Accumulation/Distribution Money Flow v1.3",
  shortTitle: "ADMF v1.3",
  overlay: false,
  precision: 0,
  format: "volume"
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nz = (x) => isNaN(x) ? 0 : x;
function wmaStep(length) {
  const m = taStep.wma();
  return { step: (v) => m.step(v, length), commit: () => m.commit() };
}
var SmmaStep = class {
  constructor(len) {
    this.len = len;
    this.wma = wmaStep(len);
    this.sma = new WindowSma(len);
  }
  wma;
  sma;
  prevW = NaN;
  nextW = NaN;
  stepped = false;
  step(v) {
    this.stepped = true;
    this.nextW = this.wma.step(v) ?? NaN;
    if (isNaN(this.prevW))
      return this.sma.step(v) ?? NaN;
    return (this.prevW * (this.len - 1) + v) / this.len;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.wma.commit();
    this.sma.commit();
    this.prevW = this.nextW;
  }
};
function maStep(type, len) {
  const A = (v) => v ?? NaN;
  switch (type) {
    case "SMA": {
      const m = new WindowSma(len);
      return { step: (v) => A(m.step(v)), commit: () => m.commit() };
    }
    case "EMA": {
      const m = taStep.ema(len);
      return { step: (v) => A(m.step(v)), commit: () => m.commit() };
    }
    case "DEMA": {
      const e1 = taStep.ema(len);
      const e2 = taStep.ema(len);
      return {
        step: (v) => {
          const e = A(e1.step(v));
          return 2 * e - A(e2.step(e));
        },
        commit: () => {
          e1.commit();
          e2.commit();
        }
      };
    }
    case "TEMA": {
      const e1 = taStep.ema(len);
      const e2 = taStep.ema(len);
      const e3 = taStep.ema(len);
      return {
        step: (v) => {
          const e = A(e1.step(v));
          const ee = A(e2.step(e));
          return 3 * (e - ee) + A(e3.step(ee));
        },
        commit: () => {
          e1.commit();
          e2.commit();
          e3.commit();
        }
      };
    }
    case "WMA": {
      const m = wmaStep(len);
      return { step: (v) => A(m.step(v)), commit: () => m.commit() };
    }
    case "VWMA": {
      const m = new WindowVwma(len);
      return { step: (v, vol) => A(m.step(v, vol)), commit: () => m.commit() };
    }
    case "SMMA": {
      const m = new SmmaStep(len);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "HMA": {
      const half = wmaStep(len / 2);
      const full = wmaStep(len);
      const out = wmaStep(Math.round(Math.sqrt(len)));
      return {
        step: (v) => {
          const h = A(half.step(v));
          return A(out.step(2 * h - A(full.step(v))));
        },
        commit: () => {
          half.commit();
          full.commit();
          out.commit();
        }
      };
    }
    default:
      return { step: () => 0, commit: () => {
      } };
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const rma = taStep.rma(cfg.len);
      const ma1 = maStep(cfg.ma1Type, cfg.ma1Length);
      const ma2 = maStep(cfg.ma2Type, cfg.ma2Length);
      const hMax = new WindowExtreme(false, cfg.normPeriod);
      const hMin = new WindowExtreme(true, cfg.normPeriod);
      const s = {
        rma,
        ma1,
        ma2,
        hMax,
        hMin,
        ma1Arr: [],
        ma2Arr: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        fillColors: [],
        markers: [],
        barColors: [],
        steps: [rma, ma1, ma2, hMax, hMin],
        vars: { risePrev: NaN, fallPrev: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.barColors];
      s.series = [s.ma1Arr, s.ma2Arr, s.plot0, s.plot1, s.plot2, s.plot3, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const volume = b.volume ?? NaN;
      const tr = i === 0 ? b.high - b.low : Math.max(b.high - b.low, Math.abs(b.high - bars[i - 1].close), Math.abs(b.low - bars[i - 1].close));
      const ch = i === 0 ? NaN : b.close - bars[i - 1].close;
      const r = nz(tr === 0 ? NaN : ch / tr);
      const ad = (1 - cfg.adWeight) * r + Math.sign(r) * cfg.adWeight;
      const vol = cfg.priceEnable ? volume * ((b.high + b.low + b.close) / 3) : volume;
      const admf = s.rma.step(vol * ad) ?? NaN;
      const ma1 = s.ma1.step(admf, volume);
      const ma2 = s.ma2.step(ma1, volume);
      s.ma1Arr[i] = ma1;
      s.ma2Arr[i] = ma2;
      const hist = ma1 - ma2;
      const histMax = s.hMax.step(hist) ?? NaN;
      const histMin = s.hMin.step(hist) ?? NaN;
      const histColor = gt(hist, 0) ? HIST_UP : HIST_DOWN;
      if (cfg.colorBars) {
        let c;
        if (cfg.colorGrad) {
          const grad = 100 * hist / (histMax - histMin);
          c = gt(hist, 0) ? color.from_gradient(grad, 0, 100, String(color.new("#bdffbd", 0)), String(color.new("#00ff00", 0))) : color.from_gradient(grad, -100, 0, String(color.new("#ff0000", 0)), String(color.new("#ffbdbd", 0)));
        } else if (cfg.colorPlusMinus) {
          const m = ma1;
          const h = hist;
          c = gt(m, 0) && gt(h, 0) ? String(color.new("#00ff00", 10)) : gt(m, 0) && lt(h, 0) ? String(color.new("#ffaaaa", 10)) : lt(m, 0) && lt(h, 0) ? String(color.new("#ff0000", 10)) : lt(m, 0) && gt(h, 0) ? String(color.new("#aaffaa", 10)) : null;
        } else {
          c = gt(hist, 0) ? BARS_UP : BARS_DOWN;
        }
        if (c !== null)
          s.barColors.push({ time: b.time, color: c });
      }
      const m1 = s.ma1Arr;
      const m2 = s.ma2Arr;
      const rising = (x, j) => j >= 1 && gt(x[j], x[j - 1]);
      const falling = (x, j) => j >= 1 && lt(x[j], x[j - 1]);
      let under = NaN;
      let over = NaN;
      if (cfg.crossMrk) {
        if (i > 0 && ma2 < ma1 && m2[i - 1] >= m1[i - 1])
          under = ma1;
        if (i > 0 && ma2 > ma1 && m2[i - 1] <= m1[i - 1])
          over = ma2;
      } else {
        if (i > 0 && rising(m1, i - 1)) {
          if (!gt(ma1, v.risePrev))
            under = ma1;
          v.risePrev = ma1;
        }
        if (i > 0 && falling(m1, i - 1)) {
          if (!lt(ma1, v.fallPrev))
            over = ma1;
          v.fallPrev = ma1;
        }
      }
      if (!isNaN(under)) {
        s.markers.push({ time: b.time, position: "atPriceMiddle", price: under, shape: "circle", color: ADMF_COLOR, size: "tiny", id: "shape0" });
      }
      if (!isNaN(over)) {
        s.markers.push({ time: b.time, position: "atPriceMiddle", price: over, shape: "circle", color: SIGNAL_COLOR, size: "tiny", id: "shape1" });
      }
      s.plot0[i] = { time: b.time, value: cfg.showADMF ? admf : NaN, color: ADMF_COLOR };
      s.plot1[i] = { time: b.time, value: ma1, color: SMOOTHED_COLOR };
      s.plot2[i] = { time: b.time, value: ma2, color: SIGNAL_COLOR };
      s.plot3[i] = { time: b.time, value: cfg.showHist ? hist : NaN, color: histColor };
      s.fillColors[i] = cfg.fillRibbon ? histColor : "transparent";
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay,
          precision: metadata.precision,
          format: metadata.format
        },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice() },
        hlines: [{ value: 0, options: { title: "Zero line", color: String(color.new(color.gray, 50)), linestyle: "dotted" } }],
        fills: [{ plot1: "plot1", plot2: "plot2", options: { title: "Plots Background" }, colors: s.fillColors.slice() }],
        markers: s.markers.slice(),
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
var AdMoneyFlow = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AdMoneyFlow,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
