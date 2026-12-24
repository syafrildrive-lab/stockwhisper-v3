import {
  PivotStep,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-games-1-2.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  rsiLength: 14,
  rsiSource: "close",
  calculateDivergence: true,
  maType: "SMA + Bollinger Bands",
  maLength: 14,
  bbMult: 2
};
var inputConfig = [
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "rsiSource", type: "source", title: "Source", defval: "close" },
  { id: "calculateDivergence", type: "bool", title: "Calculate Divergence", defval: true },
  {
    id: "maType",
    type: "string",
    title: "Type",
    defval: "SMA + Bollinger Bands",
    options: ["None", "SMA", "SMA + Bollinger Bands", "EMA", "SMMA (RMA)", "WMA", "VWMA"]
  },
  { id: "maLength", type: "int", title: "Length", defval: 14 },
  { id: "bbMult", type: "float", title: "BB StdDev", defval: 2, min: 1e-3, max: 50, step: 0.5 }
];
var plotConfig = [
  { id: "plot0", title: "RSI", color: color.green, lineWidth: 1 },
  // display = enableMA ? display.all : display.none (result.visibility.enableMA)
  { id: "plot1", title: "RSI-based MA", color: color.green, lineWidth: 1, visible: "enableMA" },
  // display = isBB ? display.all : display.none (result.visibility.isBB)
  { id: "plot2", title: "Upper Bollinger Band", color: color.red, lineWidth: 1, visible: "isBB" },
  { id: "plot3", title: "Lower Bollinger Band", color: "rgb(41, 230, 20)", lineWidth: 1, visible: "isBB" },
  { id: "plot4", title: "RSI MA for Fill (Hidden)", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot5", title: "Regular Bullish", color: color.green, lineWidth: 2 },
  { id: "plot6", title: "Regular Bearish", color: color.red, lineWidth: 2 }
];
var metadata = {
  title: "RSI Games 1.2",
  shortTitle: "RSI Games 1.2",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
var pushed = (h, v) => h.length < 2 ? [...h, v] : [h[1], v];
var second = (h) => h.length === 2 ? h[0] : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.rsiSource);
  const enableMA = cfg.maType !== "None";
  const isBB = cfg.maType === "SMA + Bollinger Bands";
  const lbR = 5;
  const lbL = 5;
  const rangeUpper = 60;
  const rangeLower = 5;
  const fillGreen = String(color.new(color.green, 80));
  const fillRed = String(color.new(color.red, 80));
  const bbFill = String(color.new(color.white, 90));
  const noneColor = String(color.new(color.white, 100));
  const bgGreen = String(color.new(color.green, 90));
  const bgRed = String(color.new(color.red, 90));
  const maStep = () => {
    if (!enableMA)
      return null;
    switch (cfg.maType) {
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
        const m = taStep.vwma(cfg.maLength);
        return { step: (v, vol) => m.step(v, vol), commit: () => m.commit() };
      }
      default: {
        const m = taStep.sma();
        return { step: (v) => m.step(v, cfg.maLength), commit: () => m.commit() };
      }
    }
  };
  return {
    fullRunReason: () => isBarSource(cfg.rsiSource) ? null : "source of another study",
    init() {
      const up = taStep.rma(cfg.rsiLength);
      const down = taStep.rma(cfg.rsiLength);
      const ma = maStep();
      const dev = isBB ? taStep.stdev() : null;
      const pl = new PivotStep(lbL, lbR, false);
      const ph = new PivotStep(lbL, lbR, true);
      const s = {
        up,
        down,
        ma,
        dev,
        pl,
        ph,
        srcArr: [],
        rsi: [],
        bbUpper: [],
        bbLower: [],
        plFound: [],
        phFound: [],
        plots: Array.from({ length: 5 }, () => []),
        bullLine: [],
        bearLine: [],
        maFill: [],
        markers: [],
        bgColors: [],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [up, down, ...ma ? [ma] : [], ...dev ? [dev] : [], ...cfg.calculateDivergence ? [pl, ph] : []],
        vars: { plRsi: [], plLow: [], phRsi: [], phHigh: [], plCalls: NaN, phCalls: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.bgColors, ...s.times];
      s.series = [s.srcArr, s.rsi, s.bbUpper, s.bbLower, s.plFound, s.phFound, ...s.plots, s.maFill, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const src = value(b);
      s.srcArr[i] = src;
      const change = i > 0 ? src - s.srcArr[i - 1] : NaN;
      const up = s.up.step(isNaN(change) ? NaN : Math.max(change, 0));
      const down = s.down.step(isNaN(change) ? NaN : -Math.min(change, 0));
      const rsi = eq(down, 0) ? 100 : eq(up, 0) ? 0 : 100 - 100 / (1 + up / down);
      s.rsi[i] = rsi;
      const ma = s.ma ? s.ma.step(rsi, b.volume ?? NaN) : NaN;
      const sd = s.dev ? s.dev.step(rsi, cfg.maLength) * cfg.bbMult : NaN;
      const bbUpper = ma + sd;
      const bbLower = ma - sd;
      s.bbUpper[i] = bbUpper;
      s.bbLower[i] = bbLower;
      const r = i - lbR >= 0 ? s.rsi[i - lbR] : NaN;
      let bullCond = false;
      let bearCond = false;
      let hiddenBullCond = false;
      let hiddenBearCond = false;
      let plFound = false;
      let phFound = false;
      if (cfg.calculateDivergence) {
        const v = s.vars;
        const pl = s.pl.step(i, rsi);
        const ph = s.ph.step(i, rsi);
        const lowLbr = i - lbR >= 0 ? bars[i - lbR].low : NaN;
        const highLbr = i - lbR >= 0 ? bars[i - lbR].high : NaN;
        plFound = !isNaN(pl);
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
        const vwLow = second(v.plLow);
        bullCond = lt(lowLbr, vwLow) && rsiHL && plFound;
        hiddenBullCond = gt(lowLbr, vwLow) && rsiHL && plFound;
        phFound = !isNaN(ph);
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
        const vwHigh = second(v.phHigh);
        bearCond = gt(highLbr, vwHigh) && rsiLH && phFound;
        hiddenBearCond = lt(highLbr, vwHigh) && rsiLH && phFound;
      }
      s.plFound[i] = plFound;
      s.phFound[i] = phFound;
      const above = gt(rsi, ma);
      const rsiColor = enableMA && !isNaN(ma) ? above ? color.green : color.red : color.fuchsia;
      const maColor = above ? color.green : color.red;
      const p = s.plots;
      p[0][i] = { time: t, value: rsi, color: rsiColor };
      p[1][i] = { time: t, value: ma, color: maColor };
      p[2][i] = { time: t, value: bbUpper, color: color.red };
      p[3][i] = { time: t, value: bbLower, color: "rgb(41, 230, 20)" };
      p[4][i] = { time: t, value: ma, color: "transparent" };
      s.maFill[i] = enableMA && !isNaN(ma) ? above ? fillGreen : fillRed : "transparent";
      if (i >= lbR) {
        const time = bars[i - lbR].time;
        s.bullLine[i - lbR] = { time, value: plFound ? r : NaN, color: bullCond ? color.green : noneColor };
        s.bearLine[i - lbR] = { time, value: phFound ? r : NaN, color: bearCond ? color.red : noneColor };
      }
      if (isBB && i > 0 && le(s.rsi[i - 1], s.bbLower[i - 1]) && gt(rsi, bbLower)) {
        s.markers.push({ time: t, position: "bottom", shape: "arrowUp", color: color.green, size: "small" });
      }
      if (isBB && i > 0 && ge(s.rsi[i - 1], s.bbUpper[i - 1]) && lt(rsi, bbUpper)) {
        s.markers.push({ time: t, position: "top", shape: "arrowDown", color: color.red, size: "small" });
      }
      if (lt(rsi, 30))
        s.bgColors.push({ time: t, color: bgGreen });
      else if (gt(rsi, 70))
        s.bgColors.push({ time: t, color: bgRed });
      if (i - lbR >= 0 && !isNaN(r)) {
        const time = bars[i - lbR].time;
        if (bullCond) {
          s.markers.push({
            time,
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
            time,
            position: "atPriceTop",
            price: r,
            shape: "labelDown",
            color: color.red,
            text: " Bear ",
            textColor: color.white
          });
        }
        if (hiddenBullCond) {
          s.markers.push({
            time,
            position: "atPriceBottom",
            price: r,
            shape: "labelUp",
            color: color.teal,
            text: " H-Bull ",
            textColor: color.white
          });
        }
        if (hiddenBearCond) {
          s.markers.push({
            time,
            position: "atPriceTop",
            price: r,
            shape: "labelDown",
            color: color.orange,
            text: " H-Bear ",
            textColor: color.white
          });
        }
      }
      const f = s.flags;
      f[0][i] = bullCond;
      f[1][i] = bearCond;
      f[2][i] = hiddenBullCond;
      f[3][i] = hiddenBearCond;
      if (bullCond)
        s.times[0].push(t);
      if (bearCond)
        s.times[1].push(t);
      if (hiddenBullCond)
        s.times[2].push(t);
      if (hiddenBearCond)
        s.times[3].push(t);
    },
    copyVars: (v) => ({ ...v }),
    result(s, bars) {
      const n = bars.length;
      const backCount = Math.max(0, n - lbR);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice(),
          plot4: s.plots[4].slice(),
          plot5: s.bullLine.slice(0, backCount),
          plot6: s.bearLine.slice(0, backCount)
        },
        hlines: [
          { value: 70, options: { title: "RSI Upper Band", color: color.red, linestyle: "dashed" } },
          { value: 50, options: { title: "RSI Middle Band", color: "#f4fc0980", linestyle: "dashed" } },
          { value: 30, options: { title: "RSI Lower Band", color: color.green, linestyle: "dashed" } }
        ],
        fills: [
          // fill(bbUpper, bbLower, color = isBB ? color.new(color.white, 90) : na, title = "Bollinger Bands Background Fill")
          {
            plot1: "plot2",
            plot2: "plot3",
            options: { title: "Bollinger Bands Background Fill" },
            colors: new Array(n).fill(isBB ? bbFill : "transparent")
          },
          { plot1: "plot0", plot2: "plot4", options: { title: "RSI & RSI MA Fill" }, colors: s.maFill.slice() }
        ],
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
        visibility: { enableMA, isBB },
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
  { id: "alert0", title: "Regular Bullish Divergence", message: "Regular Bullish Divergence" },
  { id: "alert1", title: "Regular Bearish Divergence", message: "Regular Bearish Divergence" },
  { id: "alert2", title: "Hidden Bullish Divergence", message: "Hidden Bullish Divergence" },
  { id: "alert3", title: "Hidden Bearish Divergence", message: "Hidden Bearish Divergence" }
];
var RsiGames12 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  RsiGames12,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
