import {
  PivotStep,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ict-fvg-buy-sell-signals.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lenSwing: 5,
  usePDFilter: true,
  displATR: 0.6,
  atrLen: 14
};
var inputConfig = [
  { id: "lenSwing", type: "int", title: "Swing length (dealing range pivots)", defval: 5, min: 2 },
  { id: "usePDFilter", type: "bool", title: "Only Buy in Discount / Sell in Premium", defval: true },
  { id: "displATR", type: "float", title: "Min body size as ATR multiple (displacement)", defval: 0.6, min: 0, step: 0.1 },
  { id: "atrLen", type: "int", title: "ATR length", defval: 14 }
];
var plotConfig = [
  { id: "plot0", title: "Dealing Range CE", color: color.yellow, lineWidth: 2, style: "stepline" },
  { id: "plot1", title: "Bullish FVG CE", color: color.teal, lineWidth: 1, style: "circles" },
  { id: "plot2", title: "Bearish FVG CE", color: color.red, lineWidth: 1, style: "circles" }
];
var metadata = {
  title: "ICT FVG Buy/Sell Signals",
  shortTitle: "ICT FVG Buy/Sell Signals",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var alertConditions = [
  { id: "alert0", title: "ICT Buy", message: "ICT Buy Signal" },
  { id: "alert1", title: "ICT Sell", message: "ICT Sell Signal" }
];
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const premiumBg = String(color.new(color.red, 92));
  const discountBg = String(color.new(color.teal, 92));
  return {
    init() {
      const s = {
        atr: taStep.atr(cfg.atrLen),
        ph: new PivotStep(cfg.lenSwing, cfg.lenSwing, true),
        pl: new PivotStep(cfg.lenSwing, cfg.lenSwing, false),
        plot0: [],
        plot1: [],
        plot2: [],
        bgColors: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: {
          drHigh: NaN,
          // var float drHigh = na
          drLow: NaN,
          // var float drLow = na
          // ta.valuewhen(cond, x, 0): x on the last bar where cond was true
          lastBullTop: NaN,
          lastBullBottom: NaN,
          lastBullCE: NaN,
          lastBearTop: NaN,
          lastBearBottom: NaN,
          lastBearCE: NaN
        },
        lists: [],
        series: []
      };
      s.steps = [s.atr, s.ph, s.pl];
      s.lists = [s.bgColors, s.markers, ...s.times];
      s.series = [s.plot0, s.plot1, s.plot2, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const atr = s.atr.step(b.high, b.low, b.close);
      const ph = s.ph.step(i, b.high);
      const pl = s.pl.step(i, b.low);
      const body = Math.abs(b.close - b.open);
      const ratio = atr === 0 ? NaN : body / atr;
      const isBullDisp = ge(ratio, cfg.displATR) && gt(b.close, b.open);
      const isBearDisp = ge(ratio, cfg.displATR) && lt(b.close, b.open);
      if (!isNaN(ph))
        v.drHigh = ph;
      if (!isNaN(pl))
        v.drLow = pl;
      const rangeReady = !isNaN(v.drHigh) && !isNaN(v.drLow);
      const eq = rangeReady ? (v.drHigh + v.drLow) / 2 : NaN;
      const inPremium = rangeReady && gt(b.close, eq);
      const inDiscount = rangeReady && lt(b.close, eq);
      if (rangeReady)
        s.bgColors.push({ time: b.time, color: inPremium ? premiumBg : discountBg });
      const high2 = i >= 2 ? bars[i - 2].high : NaN;
      const low2 = i >= 2 ? bars[i - 2].low : NaN;
      const bullFVG = gt(b.low, high2);
      const bearFVG = lt(b.high, low2);
      if (bullFVG) {
        v.lastBullTop = b.low;
        v.lastBullBottom = high2;
        v.lastBullCE = (v.lastBullTop + v.lastBullBottom) / 2;
      }
      if (bearFVG) {
        v.lastBearTop = low2;
        v.lastBearBottom = b.high;
        v.lastBearCE = (v.lastBearTop + v.lastBearBottom) / 2;
      }
      s.plot0[i] = { time: b.time, value: eq, color: color.yellow };
      s.plot1[i] = { time: b.time, value: v.lastBullCE, color: color.teal };
      s.plot2[i] = { time: b.time, value: v.lastBearCE, color: color.red };
      const inBullZone = !isNaN(v.lastBullTop) && !isNaN(v.lastBullBottom) && le(b.low, v.lastBullTop) && ge(b.high, v.lastBullBottom);
      const inBearZone = !isNaN(v.lastBearTop) && !isNaN(v.lastBearBottom) && ge(b.high, v.lastBearBottom) && le(b.low, v.lastBearTop);
      const longOkPD = !cfg.usePDFilter || inDiscount;
      const shortOkPD = !cfg.usePDFilter || inPremium;
      const longSignal = inBullZone && longOkPD && isBullDisp && gt(b.close, isNaN(v.lastBullCE) ? b.close : v.lastBullCE);
      const shortSignal = inBearZone && shortOkPD && isBearDisp && lt(b.close, isNaN(v.lastBearCE) ? b.close : v.lastBearCE);
      s.flags[0][i] = longSignal;
      s.flags[1][i] = shortSignal;
      if (longSignal)
        s.times[0].push(b.time);
      if (shortSignal)
        s.times[1].push(b.time);
      if (longSignal) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "labelUp",
          color: color.green,
          text: "BUY",
          textColor: color.white,
          size: "small"
        });
      }
      if (shortSignal) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "SELL",
          textColor: color.white,
          size: "small"
        });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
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
var IctFvgBuySellSignals = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  IctFvgBuySellSignals,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
