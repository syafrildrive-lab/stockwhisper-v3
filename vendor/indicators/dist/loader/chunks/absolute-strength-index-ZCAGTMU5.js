import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/absolute-strength-index.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  returnLookback: 15,
  topPercentile: 0.15,
  bottomPercentile: 0.15,
  maType: "SMA",
  maLength: 14,
  asiColor: color.blue,
  maAsiColor: color.yellow,
  fillColor: "#94def0",
  obColor: color.lime,
  osColor: color.red,
  calculateDivergence: false,
  lookback: 20,
  bearColor: color.red,
  bullColor: color.green,
  textColor: color.white
};
var inputConfig = [
  { id: "returnLookback", type: "int", title: "Returns Lookback", defval: 15, min: 3 },
  { id: "topPercentile", type: "float", title: "Top Percentile (Winners)", defval: 0.15, min: 0.05, max: 0.3, step: 0.01 },
  { id: "bottomPercentile", type: "float", title: "Bottom Percentile (Losers)", defval: 0.15, min: 0.05, max: 0.3, step: 0.01 },
  { id: "maType", type: "string", title: "Signal Line", defval: "SMA", options: ["SMA", "EMA", "WMA", "RMA", "HMA"] },
  { id: "maLength", type: "int", title: "Signal Length", defval: 14 },
  { id: "asiColor", type: "color", title: "ASI", defval: color.blue },
  { id: "maAsiColor", type: "color", title: "ASI-based MA", defval: color.yellow },
  { id: "fillColor", type: "color", title: "Bands", defval: "#94def0" },
  { id: "obColor", type: "color", title: "Overbought", defval: color.lime },
  { id: "osColor", type: "color", title: "Oversold", defval: color.red },
  { id: "calculateDivergence", type: "bool", title: "Divergence", defval: false },
  { id: "lookback", type: "int", title: "lookback", defval: 20, min: 1 },
  { id: "bearColor", type: "color", title: "Bearish", defval: color.red },
  { id: "bullColor", type: "color", title: "Bullish", defval: color.green },
  { id: "textColor", type: "color", title: "Text", defval: color.white }
];
var plotConfig = [
  { id: "plot0", title: "ASI", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "ASI-based MA", color: color.yellow, lineWidth: 1 },
  { id: "plot2", title: "Middle", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot3", title: "ASI Bullish Divergence", color: color.green, lineWidth: 2 },
  { id: "plot4", title: "ASI Bearish Divergence", color: color.red, lineWidth: 2 }
];
var hlineConfig = [
  { id: "hline_upper", price: 8, title: "ASI Upper Band", color: "#94def0", linestyle: "dashed" },
  { id: "hline_mid", price: 0, title: "ASI Middle Band", color: String(color.new("#94def0", 50)), linestyle: "dashed" },
  { id: "hline_lower", price: -8, title: "ASI Lower Band", color: "#94def0", linestyle: "dashed" }
];
var fillConfig = [
  { id: "fill_bands", plot1: "hline_upper", plot2: "hline_lower", color: String(color.new("#94def0", 90)), title: "ASI Background Fill" }
];
var metadata = {
  title: "Absolute Strength Index [ASI] (Zeiierman)",
  shortTitle: "Absolute Strength Index [ASI] (Zeiierman)",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function maStep(maType, length) {
  switch (maType) {
    case "SMA": {
      const m = taStep.sma();
      return { step: (v) => m.step(v, length), commit: () => m.commit() };
    }
    case "EMA":
      return taStep.ema(length);
    case "WMA": {
      const m = taStep.wma();
      return { step: (v) => m.step(v, length), commit: () => m.commit() };
    }
    case "RMA":
      return taStep.rma(length);
    case "HMA":
      return taStep.hma(length);
    default:
      return null;
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const L = cfg.returnLookback;
  return {
    init() {
      const ma = maStep(cfg.maType, cfg.maLength);
      const lowest = taStep.lowest();
      const highest = taStep.highest();
      const s = {
        ma,
        lowest,
        highest,
        plot0: [],
        plot1: [],
        plot2: [],
        bullPlot: [],
        bearPlot: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [...ma ? [ma] : [], ...cfg.calculateDivergence ? [lowest, highest] : []],
        vars: { prevASILow: NaN, prevPriceLow: NaN, prevASIHigh: NaN, prevPriceHigh: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.plot0, s.plot1, s.plot2, s.bullPlot, s.bearPlot, ...s.flags];
      return s;
    },
    bar(s, b, bars) {
      const close = (j) => bars[j].close;
      const returns = [];
      for (let i = 1; i <= L; i++) {
        if (b - i - 1 < 0)
          continue;
        const c0 = close(b - i);
        const c1 = close(b - i - 1);
        if (isNaN(c0) || isNaN(c1))
          continue;
        returns.push(c0 / c1 - 1);
      }
      let value = 0;
      if (returns.length > 0) {
        const sorted = [...returns].sort((x, y) => isNaN(x) ? isNaN(y) ? 0 : 1 : isNaN(y) ? -1 : x === y ? 0 : x - y);
        const size = sorted.length;
        const winnerIndex = Math.ceil(size * (1 - cfg.topPercentile)) - 1;
        const loserIndex = Math.ceil(size * cfg.bottomPercentile) - 1;
        const thresholdWinner = winnerIndex >= 0 && winnerIndex < size ? sorted[winnerIndex] : 0;
        const thresholdLoser = loserIndex >= 0 && loserIndex < size ? sorted[loserIndex] : 0;
        const currentReturn = b - L >= 0 ? close(b) / close(b - L) - 1 : NaN;
        const range = thresholdWinner - thresholdLoser;
        if (Number.isFinite(currentReturn) && !isNaN(range) && range !== 0) {
          value = (currentReturn - thresholdLoser) / range * 2 - 1;
        } else {
          value = 0;
        }
      }
      const asi = value;
      const smoothingMA = s.ma ? s.ma.step(asi) : NaN;
      const bar = bars[b];
      const t = bar.time;
      const v = s.vars;
      let plFound = false;
      let phFound = false;
      let bullCond = false;
      let bearCond = false;
      if (cfg.calculateDivergence) {
        const lowestAsi = s.lowest.step(asi, cfg.lookback);
        const highestAsi = s.highest.step(asi, cfg.lookback);
        const isASILow = asi === lowestAsi;
        plFound = isASILow;
        if (isASILow) {
          bullCond = !isNaN(v.prevASILow) && gt(asi, v.prevASILow) && lt(bar.low, v.prevPriceLow);
          v.prevASILow = asi;
          v.prevPriceLow = bar.low;
        }
        const isASIHigh = asi === highestAsi;
        phFound = isASIHigh;
        if (isASIHigh) {
          bearCond = !isNaN(v.prevASIHigh) && lt(asi, v.prevASIHigh) && gt(bar.high, v.prevPriceHigh);
          v.prevASIHigh = asi;
          v.prevPriceHigh = bar.high;
        }
      }
      s.flags[0][b] = bullCond;
      s.flags[1][b] = bearCond;
      if (bullCond)
        s.times[0].push(t);
      if (bearCond)
        s.times[1].push(t);
      s.plot0[b] = { time: t, value: asi, color: cfg.asiColor };
      s.plot1[b] = { time: t, value: smoothingMA, color: cfg.maAsiColor };
      s.plot2[b] = { time: t, value: 0 };
      s.bullPlot[b] = { time: t, value: plFound ? asi : NaN, color: bullCond ? cfg.bullColor : "transparent" };
      s.bearPlot[b] = { time: t, value: phFound ? asi : NaN, color: bearCond ? cfg.bearColor : "transparent" };
      if (bullCond) {
        s.markers.push({
          time: t,
          position: "atPriceBottom",
          price: asi,
          shape: "labelUp",
          color: cfg.bullColor,
          text: "Bull",
          textColor: cfg.textColor
        });
      }
      if (bearCond) {
        s.markers.push({
          time: t,
          position: "atPriceTop",
          price: asi,
          shape: "labelDown",
          color: cfg.bearColor,
          text: "Bear",
          textColor: cfg.textColor
        });
      }
    },
    result(s, bars) {
      const n = bars.length;
      const obTop = String(color.new(cfg.obColor, 0));
      const obBottom = String(color.new(cfg.obColor, 100));
      const osTop = String(color.new(cfg.osColor, 100));
      const osBottom = String(color.new(cfg.osColor, 0));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: 1 },
        plots: {
          plot0: s.plot0.slice(),
          plot1: s.plot1.slice(),
          plot2: s.plot2.slice(),
          plot3: s.bullPlot.slice(),
          plot4: s.bearPlot.slice()
        },
        hlines: [
          { value: 8, options: { title: "ASI Upper Band", color: cfg.fillColor, linestyle: "dashed" } },
          { value: 0, options: { title: "ASI Middle Band", color: String(color.new(cfg.fillColor, 50)), linestyle: "dashed" } },
          { value: -8, options: { title: "ASI Lower Band", color: cfg.fillColor, linestyle: "dashed" } }
        ],
        fills: [
          // fill(ASIUpperBand, ASILowerBand, color = color.new(fillColor, 90))
          {
            plot1: "hline_upper",
            plot2: "hline_lower",
            options: { title: "ASI Background Fill" },
            colors: new Array(n).fill(String(color.new(cfg.fillColor, 90)))
          },
          {
            plot1: "plot0",
            plot2: "plot2",
            options: { title: "Overbought Gradient Fill" },
            gradient: {
              topValue: new Array(n).fill(8),
              bottomValue: new Array(n).fill(5),
              topColor: new Array(n).fill(obTop),
              bottomColor: new Array(n).fill(obBottom)
            }
          },
          {
            plot1: "plot0",
            plot2: "plot2",
            options: { title: "Oversold Gradient Fill" },
            gradient: {
              topValue: new Array(n).fill(-5),
              bottomValue: new Array(n).fill(-8),
              topColor: new Array(n).fill(osTop),
              bottomColor: new Array(n).fill(osBottom)
            }
          }
        ],
        markers: s.markers.slice(),
        // alertcondition(bullCond, ...) / alertcondition(bearCond, ...)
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
  { id: "alert0", title: "Regular Bullish Divergence", message: "Found a new Regular Bullish Divergence" },
  { id: "alert1", title: "Regular Bearish Divergence", message: "Found a new Regular Bearish Divergence" }
];
var AbsoluteStrengthIndex = {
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
  AbsoluteStrengthIndex,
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
