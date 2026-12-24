import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volatility-breakout-pulse.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  len: 20,
  mult: 1.5,
  showZones: true
};
var inputConfig = [
  { id: "len", type: "int", title: "Lookback Period", defval: 20 },
  { id: "mult", type: "float", title: "Volatility Multiplier", defval: 1.5 },
  { id: "showZones", type: "bool", title: "Show Zones", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Resistance", color: color.red, lineWidth: 1 },
  { id: "plot1", title: "Support", color: color.green, lineWidth: 1 }
];
var metadata = {
  title: "Volatility Breakout Pulse (VBP FIX)",
  shortTitle: "Volatility Breakout Pulse (VBP FIX)",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var TEXT_COLOR = "#2962FF";
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const bgUp = String(color.new(color.green, 85));
  const bgDn = String(color.new(color.red, 85));
  return {
    init() {
      const hh = new WindowExtreme(false, cfg.len);
      const ll = new WindowExtreme(true, cfg.len);
      const atr = taStep.atr(14);
      const s = {
        hh,
        ll,
        atr,
        highestHigh: [],
        lowestLow: [],
        plot0: [],
        plot1: [],
        markers: [],
        bgColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [hh, ll, atr],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.bgColors, ...s.times];
      s.series = [s.highestHigh, s.lowestLow, s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const highestHigh = s.hh.step(b.high);
      const lowestLow = s.ll.step(b.low);
      const atrVal = s.atr.step(b.high, b.low, b.close);
      s.highestHigh[i] = highestHigh;
      s.lowestLow[i] = lowestLow;
      const priceRange = highestHigh - lowestLow;
      const volatility = atrVal * cfg.mult;
      const breakUp = i > 0 && gt(b.close, s.highestHigh[i - 1]);
      const breakDn = i > 0 && lt(b.close, s.lowestLow[i - 1]);
      const buySignal = breakUp && gt(priceRange, volatility);
      const sellSignal = breakDn && gt(priceRange, volatility);
      s.flags[0][i] = buySignal;
      s.flags[1][i] = sellSignal;
      if (buySignal)
        s.times[0].push(b.time);
      if (sellSignal)
        s.times[1].push(b.time);
      if (cfg.showZones && breakUp)
        s.bgColors.push({ time: b.time, color: bgUp });
      else if (cfg.showZones && breakDn)
        s.bgColors.push({ time: b.time, color: bgDn });
      if (buySignal) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "labelUp",
          color: color.lime,
          text: "BUY",
          textColor: TEXT_COLOR
        });
      }
      if (sellSignal) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "SELL",
          textColor: TEXT_COLOR
        });
      }
      s.plot0[i] = { time: b.time, value: highestHigh, color: color.red };
      s.plot1[i] = { time: b.time, value: lowestLow, color: color.green };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plot0.slice(),
          plot1: s.plot1.slice()
        },
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
        // alertcondition(buySignal, "BUY ALERT") / alertcondition(sellSignal, "SELL ALERT")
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
  { id: "alert0", title: "BUY ALERT", message: "VBP FIX BUY Signal" },
  { id: "alert1", title: "SELL ALERT", message: "VBP FIX SELL Signal" }
];
var VolatilityBreakoutPulse = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  VolatilityBreakoutPulse,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
