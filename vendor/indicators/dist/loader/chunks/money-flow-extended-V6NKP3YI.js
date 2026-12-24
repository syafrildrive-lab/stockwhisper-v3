import {
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  PivotStep,
  WindowSma,
  WindowSum,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/money-flow-extended.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 14,
  lookbackRight: 5,
  calculateDivergence: true,
  maTypeInput: "SMA",
  maLengthInput: 14
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 14, min: 1, max: 2e3 },
  { id: "lookbackRight", type: "int", title: "Pivot Lookback", defval: 5, min: 1, max: 5 },
  { id: "calculateDivergence", type: "bool", title: "Calculate Divergence", defval: true },
  { id: "maTypeInput", type: "string", title: "Type", defval: "SMA", options: ["SMA", "EMA", "SMMA (RMA)", "WMA", "VWMA"] },
  { id: "maLengthInput", type: "int", title: "Length", defval: 14 }
];
var BAND = "#787B86";
var BAND_MID = String(color.new("#787B86", 50));
var BG_FILL = String(color.rgb(126, 87, 194, 90));
var NONE = String(color.new(color.white, 100));
var plotConfig = [
  { id: "plot0", title: "MF", color: "#7E57C2", lineWidth: 1 },
  { id: "plot1", title: "Middle Line", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot2", title: "MF-based MA", color: color.yellow, lineWidth: 1 },
  { id: "plot3", title: "Regular Bullish", color: color.green, lineWidth: 2, display: "pane" },
  { id: "plot4", title: "Regular Bearish", color: color.red, lineWidth: 2, display: "pane" }
];
var hlineConfig = [
  { id: "hline_overbought", price: 80, title: "Overbought", color: BAND, linestyle: "dashed" },
  { id: "hline_mid", price: 50, title: "Middle Band", color: BAND_MID, linestyle: "dashed" },
  { id: "hline_oversold", price: 20, title: "Oversold", color: BAND, linestyle: "dashed" }
];
var fillConfig = [
  { id: "fill_background", plot1: "hline_overbought", plot2: "hline_oversold", color: BG_FILL, title: "Background" }
];
var metadata = {
  title: "Money Flow Extended",
  shortTitle: "MF",
  overlay: false
};
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
var zero = (x) => Math.abs(x) <= 1e-10 ? 0 : x;
var Mfi = class {
  upper;
  lower;
  prev = NaN;
  pending = NaN;
  count = 0;
  stepped = false;
  constructor(length) {
    if (Math.trunc(length) <= 0) {
      throw new Error(`Error on bar 0: Invalid value of the 'length' argument (${Math.trunc(length).toFixed(1)}) in the 'mfi' function. It must be > 0.`);
    }
    this.upper = new WindowSum(length);
    this.lower = new WindowSum(length);
  }
  step(value, volume) {
    this.stepped = true;
    this.pending = value;
    const change = this.count === 0 ? NaN : value - this.prev;
    const flow = volume * value;
    const down = !Number.isNaN(change) && change <= 1e-10;
    const up = !Number.isNaN(change) && -change <= 1e-10;
    const u = zero(this.upper.step(down ? 0 : flow));
    const l = zero(this.lower.step(up ? 0 : flow));
    if (Number.isNaN(u) || Number.isNaN(l))
      return NaN;
    if (l === 0)
      return 100;
    const ratio = 1 + u / l;
    return ratio === 0 ? NaN : 100 - 100 / ratio;
  }
  commit() {
    if (this.stepped) {
      this.stepped = false;
      this.prev = this.pending;
      this.count++;
    }
    this.upper.commit();
    this.lower.commit();
  }
};
var pushed = (h, v) => h.length < 2 ? [...h, v] : [h[1], v];
var second = (h) => h.length >= 2 ? h[h.length - 2] : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lb = cfg.lookbackRight;
  const lookbackLeft = 5;
  const rangeUpper = 60;
  const rangeLower = 5;
  const len = cfg.maLengthInput;
  const maStep = () => {
    switch (cfg.maTypeInput) {
      case "SMA": {
        const m = new WindowSma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "EMA": {
        const m = taStep.ema(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "SMMA (RMA)": {
        const m = taStep.rma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, len), commit: () => m.commit() };
      }
      case "VWMA":
        return taStep.vwma(len);
      default:
        return null;
    }
  };
  return {
    init() {
      const s = {
        mfi: new Mfi(cfg.length),
        ma: maStep(),
        pl: new PivotStep(lookbackLeft, lb, false),
        ph: new PivotStep(lookbackLeft, lb, true),
        mf: [],
        plFound: [],
        plots: [[], [], []],
        bullPlot: [],
        bearPlot: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { plMf: [], plLow: [], phMf: [], phHigh: [], barsSince: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.mfi, ...s.ma ? [s.ma] : [], ...cfg.calculateDivergence ? [s.pl, s.ph] : []];
      s.lists = [s.bullPlot, s.bearPlot, s.markers, ...s.times];
      s.series = [s.mf, s.plFound, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const volume = b.volume ?? NaN;
      const mf = s.mfi.step((b.high + b.low + b.close) / 3, volume);
      s.mf[i] = mf;
      const ma = s.ma ? s.ma.step(mf, volume) : NaN;
      s.plots[0][i] = { time, value: mf, color: "#7E57C2" };
      s.plots[1][i] = { time, value: 50 };
      s.plots[2][i] = { time, value: ma, color: color.yellow };
      const m = i - lb >= 0 ? s.mf[i - lb] : NaN;
      let plFound = false;
      let phFound = false;
      let bullCond = false;
      let bearCond = false;
      if (cfg.calculateDivergence) {
        const v = s.vars;
        const pl = s.pl.step(i, mf);
        const ph = s.ph.step(i, mf);
        const prevPl = i > 0 && s.plFound[i - 1];
        if (prevPl)
          v.barsSince = 0;
        else if (!isNaN(v.barsSince))
          v.barsSince++;
        const inRange = rangeLower <= v.barsSince && v.barsSince <= rangeUpper;
        plFound = !isNaN(pl);
        const lowLBR = i - lb >= 0 ? bars[i - lb].low : NaN;
        if (plFound) {
          v.plMf = pushed(v.plMf, m);
          v.plLow = pushed(v.plLow, lowLBR);
        }
        const mfiHL = gt(m, second(v.plMf)) && inRange;
        const priceLL = lt(lowLBR, second(v.plLow));
        bullCond = priceLL && mfiHL && plFound;
        phFound = !isNaN(ph);
        const highLBR = i - lb >= 0 ? bars[i - lb].high : NaN;
        if (phFound) {
          v.phMf = pushed(v.phMf, m);
          v.phHigh = pushed(v.phHigh, highLBR);
        }
        const mfiLH = lt(m, second(v.phMf)) && inRange;
        const priceHH = gt(highLBR, second(v.phHigh));
        bearCond = priceHH && mfiLH && phFound;
      }
      s.plFound[i] = plFound;
      if (i >= lb) {
        const t = barTime(bars, i - lb);
        s.bullPlot.push({ time: t, value: plFound ? m : NaN, color: bullCond ? color.green : NONE });
        s.bearPlot.push({ time: t, value: phFound ? m : NaN, color: bearCond ? color.red : NONE });
        if (bullCond && !isNaN(m)) {
          s.markers.push({
            time: t,
            position: "atPriceBottom",
            price: m,
            shape: "labelUp",
            color: color.green,
            text: " Bull ",
            textColor: color.white
          });
        }
        if (bearCond && !isNaN(m)) {
          s.markers.push({
            time: t,
            position: "atPriceTop",
            price: m,
            shape: "labelDown",
            color: color.red,
            text: " Bear ",
            textColor: color.white
          });
        }
      }
      [bullCond, bearCond].forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(time);
      });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: 2 },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.bullPlot.slice(),
          plot4: s.bearPlot.slice()
        },
        hlines: [
          { value: 80, options: { title: "Overbought", color: BAND, linestyle: "dashed" } },
          { value: 50, options: { title: "Middle Band", color: BAND_MID, linestyle: "dashed" } },
          { value: 20, options: { title: "Oversold", color: BAND, linestyle: "dashed" } }
        ],
        fills: [
          {
            plot1: "hline_overbought",
            plot2: "hline_oversold",
            options: { title: "Background" },
            colors: new Array(n).fill(BG_FILL)
          },
          // fill(mfiPlot, midLinePlot, 100, 80, top_color = color.new(color.green, 0), bottom_color = color.new(color.green, 100))
          {
            plot1: "plot0",
            plot2: "plot1",
            options: { title: "Overbought Gradient Fill" },
            gradient: {
              topValue: new Array(n).fill(100),
              bottomValue: new Array(n).fill(80),
              topColor: new Array(n).fill(String(color.new(color.green, 0))),
              bottomColor: new Array(n).fill(String(color.new(color.green, 100)))
            }
          },
          // fill(mfiPlot, midLinePlot, 20, 0, top_color = color.new(color.red, 100), bottom_color = color.new(color.red, 0))
          {
            plot1: "plot0",
            plot2: "plot1",
            options: { title: "Oversold Gradient Fill" },
            gradient: {
              topValue: new Array(n).fill(20),
              bottomValue: new Array(n).fill(0),
              topColor: new Array(n).fill(String(color.new(color.red, 100))),
              bottomColor: new Array(n).fill(String(color.new(color.red, 0)))
            }
          }
        ],
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "Regular Bullish Divergence", message: "Found a new Regular Bullish Divergence, `Pivot Lookback` number of bars to the left of the current bar." },
  { id: "alert1", title: "Regular Bearish Divergence", message: "Found a new Regular Bearish Divergence, `Pivot Lookback` number of bars to the left of the current bar." }
];
var MoneyFlowExtended = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig,
  alertConditions
};
export {
  MoneyFlowExtended,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
