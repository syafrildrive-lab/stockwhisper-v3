import {
  PivotStep,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/candle-buy-sell-support-resistance.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  pivotLength: 5,
  showSupport: true,
  showResistance: true,
  showSignals: true
};
var inputConfig = [
  { id: "pivotLength", type: "int", title: "Pivot Length", defval: 5, min: 2, group: "Support & Resistance" },
  { id: "showSupport", type: "bool", title: "Show Support", defval: true, group: "Support & Resistance" },
  { id: "showResistance", type: "bool", title: "Show Resistance", defval: true, group: "Support & Resistance" },
  { id: "showSignals", type: "bool", title: "Show BUY / SELL", defval: true, group: "Candle Signals" }
];
var plotConfig = [
  { id: "plot0", title: "Support", color: color.green, lineWidth: 2, style: "stepline" },
  { id: "plot1", title: "Resistance", color: color.red, lineWidth: 2, style: "stepline" }
];
var metadata = {
  title: "Candle BUY SELL + Support Resistance [v6]",
  shortTitle: "Candle S/R",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.pivotLength;
  return {
    init() {
      const s = {
        pl: new PivotStep(len, len, false),
        ph: new PivotStep(len, len, true),
        plot0: [],
        plot1: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { support: NaN, resistance: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.pl, s.ph];
      s.lists = [s.markers, ...s.times];
      s.series = [s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const pivotLow = s.pl.step(i, b.low);
      const pivotHigh = s.ph.step(i, b.high);
      const bullish = gt(b.close, b.open);
      const bearish = lt(b.close, b.open);
      const body = Math.abs(b.close - b.open);
      const candleRange = b.high - b.low;
      const upperWick = b.high - Math.max(b.open, b.close);
      const lowerWick = Math.min(b.open, b.close) - b.low;
      const p = i > 0 ? bars[i - 1] : null;
      const bullishEngulfing = bullish && i > 0 && lt(p.close, p.open) && le(b.open, p.close) && ge(b.close, p.open);
      const bearishEngulfing = bearish && i > 0 && gt(p.close, p.open) && ge(b.open, p.close) && le(b.close, p.open);
      const hammer = gt(candleRange, 0) && ge(lowerWick, body * 2) && le(upperWick, body);
      const shootingStar = gt(candleRange, 0) && ge(upperWick, body * 2) && le(lowerWick, body);
      if (!isNaN(pivotLow))
        v.support = pivotLow;
      if (!isNaN(pivotHigh))
        v.resistance = pivotHigh;
      const buySignal = bullishEngulfing || hammer;
      const sellSignal = bearishEngulfing || shootingStar;
      s.flags[0][i] = buySignal;
      s.flags[1][i] = sellSignal;
      if (buySignal)
        s.times[0].push(b.time);
      if (sellSignal)
        s.times[1].push(b.time);
      s.plot0[i] = { time: b.time, value: cfg.showSupport ? v.support : NaN, color: color.green };
      s.plot1[i] = { time: b.time, value: cfg.showResistance ? v.resistance : NaN, color: color.red };
      if (cfg.showSignals && buySignal) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "labelUp",
          color: color.lime,
          text: "BUY",
          textColor: color.black,
          size: "tiny"
        });
      }
      if (cfg.showSignals && sellSignal) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "SELL",
          textColor: color.white,
          size: "tiny"
        });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        // alertcondition(buySignal, "Candle BUY") / alertcondition(sellSignal, "Candle SELL")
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
  { id: "alert0", title: "Candle BUY", message: "Candle BUY signal detected." },
  { id: "alert1", title: "Candle SELL", message: "Candle SELL signal detected." }
];
var CandleBuySellSupportResistance = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  CandleBuySellSupportResistance,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
