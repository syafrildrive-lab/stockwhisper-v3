import {
  PivotStep,
  WindowSma,
  WindowStdev,
  WindowVwma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-5up.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  rsiLength: 14,
  rsiSource: "close",
  calculateDivergence: false,
  maType: "SMA",
  maLength: 14,
  bbMult: 2
};
var inputConfig = [
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14, min: 1, group: "RSI Settings" },
  { id: "rsiSource", type: "source", title: "Source", defval: "close", group: "RSI Settings" },
  {
    id: "calculateDivergence",
    type: "bool",
    title: "Calculate Divergence",
    defval: false,
    group: "RSI Settings",
    display: "data_window",
    tooltip: "Calculating divergences is needed in order for divergence alerts to fire."
  },
  {
    id: "maType",
    type: "string",
    title: "Type",
    defval: "SMA",
    group: "Smoothing",
    display: "data_window",
    options: ["None", "SMA", "SMA + Bollinger Bands", "EMA", "SMMA (RMA)", "WMA", "VWMA"]
  },
  { id: "maLength", type: "int", title: "Length", defval: 14, group: "Smoothing", display: "data_window" },
  {
    id: "bbMult",
    type: "float",
    title: "BB StdDev",
    defval: 2,
    min: 1e-3,
    max: 50,
    step: 0.5,
    group: "Smoothing",
    display: "data_window",
    tooltip: "Only applies when 'SMA + Bollinger Bands' is selected. Determines the distance between the SMA and the bands."
  }
];
var plotConfig = [
  { id: "plot0", title: "RSI", color: "#7E57C2", lineWidth: 1 },
  // midLinePlot = plot(50, color = na, display = display.none): bounds the gradient fills
  { id: "plot1", title: "Middle Line", color: "transparent", lineWidth: 1, display: "none" },
  // display = enableMA ? display.all : display.none (result.visibility.enableMA)
  { id: "plot2", title: "RSI-based MA", color: color.yellow, lineWidth: 1, visible: "enableMA" },
  // display = isBB ? display.all : display.none (result.visibility.isBB)
  { id: "plot3", title: "Upper Bollinger Band", color: color.green, lineWidth: 1, visible: "isBB" },
  { id: "plot4", title: "Lower Bollinger Band", color: color.green, lineWidth: 1, visible: "isBB" },
  // offset = -5, display = display.pane
  { id: "plot5", title: "Regular Bullish", color: color.green, lineWidth: 2, display: "pane" },
  { id: "plot6", title: "Regular Bearish", color: color.red, lineWidth: 2, display: "pane" }
];
var UPPER_COLOR = "rgb(255, 0, 0)";
var MIDDLE_COLOR = String(color.new("#ffffff", 50));
var LOWER_COLOR = "rgb(0, 130, 6)";
var BAND_FILL = "rgba(126, 87, 194, 0.1)";
var hlineConfig = [
  { id: "hline_upper", price: 70, title: "RSI Upper Band", color: UPPER_COLOR, linestyle: "dashed" },
  { id: "hline_mid", price: 50, title: "RSI Middle Band", color: MIDDLE_COLOR, linestyle: "dashed" },
  { id: "hline_lower", price: 30, title: "RSI Lower Band", color: LOWER_COLOR, linestyle: "dashed" }
];
var fillConfig = [
  { id: "fill_bands", plot1: "hline_upper", plot2: "hline_lower", color: BAND_FILL, title: "RSI Background Fill" }
];
var metadata = {
  title: "RSI - 5UP",
  shortTitle: "RSI-5UP",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
var pushed = (h, v) => h.length < 2 ? [...h, v] : [h[1], v];
var second = (h) => h.length >= 2 ? h[h.length - 2] : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.rsiSource);
  const enableMA = cfg.maType !== "None";
  const isBB = cfg.maType === "SMA + Bollinger Bands";
  const lbR = 5;
  const lbL = 5;
  const rangeUpper = 60;
  const rangeLower = 5;
  const noneColor = String(color.new(color.white, 100));
  const maStep = () => {
    switch (cfg.maType) {
      case "None":
        return null;
      case "EMA": {
        const m = taStep.ema(cfg.maLength);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "SMMA (RMA)": {
        const m = taStep.rma(cfg.maLength);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, cfg.maLength), commit: () => m.commit() };
      }
      case "VWMA": {
        const m = new WindowVwma(cfg.maLength);
        return { step: (v, vol) => m.step(v, vol), commit: () => m.commit() };
      }
      default: {
        const m = new WindowSma(cfg.maLength);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
    }
  };
  return {
    fullRunReason: () => isBarSource(cfg.rsiSource) ? null : "source of another study",
    init() {
      const s = {
        up: taStep.rma(cfg.rsiLength),
        down: taStep.rma(cfg.rsiLength),
        ma: maStep(),
        dev: isBB ? new WindowStdev(cfg.maLength) : null,
        pl: new PivotStep(lbL, lbR, false),
        ph: new PivotStep(lbL, lbR, true),
        rsi: [],
        plFound: [],
        phFound: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        plot4: [],
        plot5: [],
        plot6: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { prevSrc: NaN, plRsi: [], plLow: [], phRsi: [], phHigh: [], plCalls: NaN, phCalls: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.up, s.down, ...s.ma ? [s.ma] : [], ...s.dev ? [s.dev] : [], ...cfg.calculateDivergence ? [s.pl, s.ph] : []];
      s.lists = [s.plot5, s.plot6, s.markers, ...s.times];
      s.series = [s.rsi, s.plFound, s.phFound, s.plot0, s.plot1, s.plot2, s.plot3, s.plot4, ...s.flags];
      return s;
    },
    copyVars: (v) => ({ ...v }),
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = s.vars;
      const src = value(b);
      const change = i > 0 ? src - v.prevSrc : NaN;
      v.prevSrc = src;
      const up = s.up.step(isNaN(change) ? NaN : Math.max(change, 0));
      const down = s.down.step(isNaN(change) ? NaN : -Math.min(change, 0));
      const rsi = eq(down, 0) ? 100 : eq(up, 0) ? 0 : 100 - 100 / (1 + up / down);
      s.rsi[i] = rsi;
      const ma = s.ma ? s.ma.step(rsi, b.volume ?? NaN) : NaN;
      const sd = s.dev ? s.dev.step(rsi) * cfg.bbMult : NaN;
      s.plot0[i] = { time, value: rsi, color: "#7E57C2" };
      s.plot1[i] = { time, value: 50 };
      s.plot2[i] = { time, value: ma, color: color.yellow };
      s.plot3[i] = { time, value: ma + sd, color: color.green };
      s.plot4[i] = { time, value: ma - sd, color: color.green };
      const r = i - lbR >= 0 ? s.rsi[i - lbR] : NaN;
      let plFound = false;
      let phFound = false;
      let bullCond = false;
      let bearCond = false;
      if (cfg.calculateDivergence) {
        const lowLbr = i - lbR >= 0 ? bars[i - lbR].low : NaN;
        const highLbr = i - lbR >= 0 ? bars[i - lbR].high : NaN;
        plFound = !isNaN(s.pl.step(i, rsi));
        if (plFound) {
          v.plRsi = pushed(v.plRsi, r);
          v.plLow = pushed(v.plLow, lowLbr);
        }
        let rsiHL = false;
        if (gt(r, second(v.plRsi))) {
          if (i > 0 && s.plFound[i - 1])
            v.plCalls = 0;
          else if (!isNaN(v.plCalls))
            v.plCalls++;
          rsiHL = rangeLower <= v.plCalls && v.plCalls <= rangeUpper;
        }
        bullCond = lt(lowLbr, second(v.plLow)) && rsiHL && plFound;
        phFound = !isNaN(s.ph.step(i, rsi));
        if (phFound) {
          v.phRsi = pushed(v.phRsi, r);
          v.phHigh = pushed(v.phHigh, highLbr);
        }
        let rsiLH = false;
        if (lt(r, second(v.phRsi))) {
          if (i > 0 && s.phFound[i - 1])
            v.phCalls = 0;
          else if (!isNaN(v.phCalls))
            v.phCalls++;
          rsiLH = rangeLower <= v.phCalls && v.phCalls <= rangeUpper;
        }
        bearCond = gt(highLbr, second(v.phHigh)) && rsiLH && phFound;
      }
      s.plFound[i] = plFound;
      s.phFound[i] = phFound;
      s.flags[0][i] = bullCond;
      s.flags[1][i] = bearCond;
      if (bullCond)
        s.times[0].push(time);
      if (bearCond)
        s.times[1].push(time);
      if (i >= lbR) {
        const backTime = bars[i - lbR].time;
        s.plot5.push({ time: backTime, value: plFound ? r : NaN, color: bullCond ? color.green : noneColor });
        s.plot6.push({ time: backTime, value: phFound ? r : NaN, color: bearCond ? color.red : noneColor });
        if (!isNaN(r)) {
          if (bullCond) {
            s.markers.push({
              time: backTime,
              position: "atPriceBottom",
              price: r,
              shape: "labelUp",
              color: color.green,
              text: " Bull ",
              textColor: color.white
            });
          }
          if (bearCond) {
            s.markers.push({
              time: backTime,
              position: "atPriceTop",
              price: r,
              shape: "labelDown",
              color: color.red,
              text: " Bear ",
              textColor: color.white
            });
          }
        }
      }
    },
    result(s, bars) {
      const n = bars.length;
      const bbFill = String(color.new(color.green, 90));
      const constant = (v) => new Array(n).fill(v);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: 2 },
        plots: {
          plot0: s.plot0.slice(),
          plot1: s.plot1.slice(),
          plot2: s.plot2.slice(),
          plot3: s.plot3.slice(),
          plot4: s.plot4.slice(),
          plot5: s.plot5.slice(),
          plot6: s.plot6.slice()
        },
        hlines: [
          { value: 70, options: { title: "RSI Upper Band", color: UPPER_COLOR, linestyle: "dashed" } },
          { value: 50, options: { title: "RSI Middle Band", color: MIDDLE_COLOR, linestyle: "dashed" } },
          { value: 30, options: { title: "RSI Lower Band", color: LOWER_COLOR, linestyle: "dashed" } }
        ],
        fills: [
          { plot1: "hline_upper", plot2: "hline_lower", options: { title: "RSI Background Fill" }, colors: constant(BAND_FILL) },
          // fill(rsiPlot, midLinePlot, 100, 70, top_color = color.new(color.green, 0), bottom_color = color.new(color.green, 100))
          {
            plot1: "plot0",
            plot2: "plot1",
            options: { title: "Overbought Gradient Fill" },
            gradient: {
              topValue: constant(100),
              bottomValue: constant(70),
              topColor: constant(String(color.new(color.green, 0))),
              bottomColor: constant(String(color.new(color.green, 100)))
            }
          },
          // fill(rsiPlot, midLinePlot, 30, 0, top_color = color.new(color.red, 100), bottom_color = color.new(color.red, 0))
          {
            plot1: "plot0",
            plot2: "plot1",
            options: { title: "Oversold Gradient Fill" },
            gradient: {
              topValue: constant(30),
              bottomValue: constant(0),
              topColor: constant(String(color.new(color.red, 100))),
              bottomColor: constant(String(color.new(color.red, 0)))
            }
          },
          // fill(bbUpperBand, bbLowerBand, color = isBB ? color.new(color.green, 90) : na, display = isBB ? all : none)
          {
            plot1: "plot3",
            plot2: "plot4",
            options: { title: "Bollinger Bands Background Fill" },
            colors: constant(isBB ? bbFill : "transparent")
          }
        ],
        markers: s.markers.slice(),
        visibility: { enableMA, isBB },
        // alertcondition(bullCond, ...) / alertcondition(bearCond, ...): on the bar the condition is found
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
  {
    id: "alert0",
    title: "Regular Bullish Divergence",
    message: "Found a new Regular Bullish Divergence, `Pivot Lookback Right` number of bars to the left of the current bar."
  },
  {
    id: "alert1",
    title: "Regular Bearish Divergence",
    message: "Found a new Regular Bearish Divergence, `Pivot Lookback Right` number of bars to the left of the current bar."
  }
];
var Rsi5Up = {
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
  Rsi5Up,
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
