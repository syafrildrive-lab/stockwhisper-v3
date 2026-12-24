import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/community-moneyline.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  atrPeriod: 7,
  multiplier: 3.5,
  useHA: true,
  offsetMult: 0.6,
  filterNoise: false,
  emaLength: 50
};
var inputConfig = [
  { id: "atrPeriod", type: "int", title: "ATR Sensitivity", defval: 7, min: 1 },
  { id: "multiplier", type: "float", title: "Trend Depth", defval: 3.5, step: 0.1 },
  { id: "useHA", type: "bool", title: "Use Heikin Ashi Smoothing", defval: true },
  { id: "offsetMult", type: "float", title: "Label Offset", defval: 0.6, step: 0.1 },
  { id: "filterNoise", type: "bool", title: "Enable Momentum Filter", defval: false },
  { id: "emaLength", type: "int", title: "Filter EMA Length", defval: 50, min: 1 }
];
var LINE_BULL = String(color.new(color.green, 0));
var LINE_BEAR = String(color.new(color.red, 0));
var FILL_BULL = String(color.new(color.green, 85));
var FILL_BEAR = String(color.new(color.red, 85));
var plotConfig = [
  { id: "plot0", title: "MoneyLine", color: LINE_BULL, lineWidth: 2, style: "linebr" },
  { id: "plot1", title: "Price Reference", color: color.blue, lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Community MoneyLine",
  shortTitle: "Community MoneyLine",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ema = taStep.ema(cfg.emaLength);
      const atr = taStep.atr(cfg.atrPeriod);
      const s = {
        ema,
        atr,
        plot0: [],
        plot1: [],
        fillColors: [],
        markers: [],
        steps: [ema, atr],
        vars: { haOpen: NaN, haClosePrev: NaN, priceClosePrev: NaN, trailStop: NaN, isBullish: true },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.plot0, s.plot1, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const filterEma = s.ema.step(b.close);
      const atrValue = s.atr.step(b.high, b.low, b.close);
      const haClose = (b.open + b.high + b.low + b.close) / 4;
      const haOpen = i === 0 ? (b.open + b.close) / 2 : (v.haOpen + v.haClosePrev) / 2;
      v.haOpen = haOpen;
      const haHigh = Math.max(b.high, Math.max(haOpen, haClose));
      const haLow = Math.min(b.low, Math.min(haOpen, haClose));
      const priceClose = cfg.useHA ? haClose : b.close;
      const priceHigh = cfg.useHA ? haHigh : b.high;
      const priceLow = cfg.useHA ? haLow : b.low;
      const atr = atrValue * cfg.multiplier;
      let longStop = priceClose - atr;
      let shortStop = priceClose + atr;
      const prevStop = v.trailStop;
      const priceClosePrev = v.priceClosePrev;
      longStop = gt(priceClosePrev, prevStop) ? Math.max(longStop, prevStop) : longStop;
      shortStop = lt(priceClosePrev, prevStop) ? Math.min(shortStop, prevStop) : shortStop;
      let isBullish = v.isBullish;
      let flipTriggered = false;
      if (isBullish && lt(priceLow, prevStop)) {
        if (!cfg.filterNoise || lt(b.close, filterEma)) {
          isBullish = false;
          flipTriggered = true;
        }
      } else if (!isBullish && gt(priceHigh, prevStop)) {
        if (!cfg.filterNoise || gt(b.close, filterEma)) {
          isBullish = true;
          flipTriggered = true;
        }
      }
      v.isBullish = isBullish;
      const trailStop = isBullish ? longStop : shortStop;
      v.trailStop = trailStop;
      const displayStop = flipTriggered ? NaN : trailStop;
      s.plot0[i] = { time: b.time, value: Number.isFinite(displayStop) ? displayStop : NaN, color: isBullish ? LINE_BULL : LINE_BEAR };
      s.plot1[i] = { time: b.time, value: b.close };
      s.fillColors[i] = isBullish ? FILL_BULL : FILL_BEAR;
      const labelBuffer = atrValue * cfg.offsetMult;
      if (flipTriggered) {
        const price = isBullish ? trailStop - labelBuffer : trailStop + labelBuffer;
        if (Number.isFinite(price)) {
          s.markers.push(isBullish ? { time: b.time, position: "atPriceBottom", price, shape: "labelUp", color: color.green, text: "Bullish", textColor: color.white, size: "small" } : { time: b.time, position: "atPriceTop", price, shape: "labelDown", color: color.red, text: "Bearish", textColor: color.white, size: "small" });
        }
      }
      v.haClosePrev = haClose;
      v.priceClosePrev = priceClose;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        // fill(mlPlot, pricePlot, color = fillColor, title = 'MoneyLine Cloud')
        fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "MoneyLine Cloud" }, colors: s.fillColors.slice() }],
        markers: s.markers.slice()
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
var CommunityMoneyline = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  CommunityMoneyline,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
