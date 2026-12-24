import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/atr-trailing-stop-with-atr-targets.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  atrLength: 14,
  atrMult: 2,
  initialTrend: "Bullish",
  showSignals: true
};
var inputConfig = [
  { id: "atrLength", type: "int", title: "ATR Period", defval: 14 },
  { id: "atrMult", type: "float", title: "ATR Multiplier", defval: 2 },
  { id: "initialTrend", type: "string", title: "Starting Trend", defval: "Bullish", options: ["Bullish", "Bearish"] },
  { id: "showSignals", type: "bool", title: "Show Buy/Sell Signals", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "ATR Trailing Stop", color: color.green, lineWidth: 2 },
  { id: "plot1", title: "Target 1 ATR", color: color.orange, lineWidth: 1, style: "circles" },
  { id: "plot2", title: "Target 2 ATR", color: color.yellow, lineWidth: 1, style: "circles" },
  { id: "plot3", title: "Target 3 ATR", color: color.purple, lineWidth: 2, style: "circles" }
];
var metadata = {
  title: "ATR Trailing Stop with ATR Targets [v6]",
  shortTitle: "ATR Trailing Stop with ATR Targets [v6]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { atrMult } = cfg;
  const bg = String(color.new(color.gray, 95));
  return {
    init() {
      const atr = taStep.atr(cfg.atrLength);
      const s = {
        atr,
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        markers: [],
        bgColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [atr],
        vars: {
          trailStop: NaN,
          highestHi: NaN,
          lowestLo: NaN,
          trend: cfg.initialTrend === "Bullish" ? 1 : -1,
          flipPrice: NaN,
          flipBar: NaN,
          flipAtr: NaN,
          target1: NaN,
          target2: NaN,
          target3: NaN
        },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.plot0, s.plot1, s.plot2, s.plot3, s.bgColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const { high, low, close, time } = bars[i];
      const v = s.vars;
      const atr = s.atr.step(high, low, close) ?? NaN;
      if (i === 0) {
        v.highestHi = high;
        v.lowestLo = low;
      }
      let buySignal = false;
      let sellSignal = false;
      if (v.trend === 1) {
        v.highestHi = isNaN(v.highestHi) ? high : Math.max(v.highestHi, high);
        v.trailStop = v.highestHi - atr * atrMult;
        if (lt(close, v.trailStop)) {
          v.trend = -1;
          v.highestHi = NaN;
          v.lowestLo = low;
          v.trailStop = close + atr * atrMult;
          v.flipPrice = close;
          v.flipBar = i;
          v.flipAtr = atr;
          v.target1 = v.flipPrice - v.flipAtr * 1;
          v.target2 = v.flipPrice - v.flipAtr * 2;
          v.target3 = v.flipPrice - v.flipAtr * 3;
          sellSignal = true;
        }
      } else {
        v.lowestLo = isNaN(v.lowestLo) ? low : Math.min(v.lowestLo, low);
        v.trailStop = v.lowestLo + atr * atrMult;
        if (gt(close, v.trailStop)) {
          v.trend = 1;
          v.lowestLo = NaN;
          v.highestHi = high;
          v.trailStop = close - atr * atrMult;
          v.flipPrice = close;
          v.flipBar = i;
          v.flipAtr = atr;
          v.target1 = v.flipPrice + v.flipAtr * 1;
          v.target2 = v.flipPrice + v.flipAtr * 2;
          v.target3 = v.flipPrice + v.flipAtr * 3;
          buySignal = true;
        }
      }
      s.plot0[i] = { time, value: v.trailStop, color: v.trend === 1 ? color.green : color.red };
      const showTargets = !isNaN(v.flipBar) && i >= v.flipBar;
      s.plot1[i] = { time, value: showTargets ? v.target1 : NaN, color: color.orange };
      s.plot2[i] = { time, value: showTargets ? v.target2 : NaN, color: color.yellow };
      s.plot3[i] = { time, value: showTargets ? v.target3 : NaN, color: color.purple };
      if (cfg.showSignals && buySignal) {
        s.markers.push({
          time,
          position: "belowBar",
          shape: "labelUp",
          color: color.green,
          text: "BUY",
          textColor: color.white,
          size: "small"
        });
      }
      if (cfg.showSignals && sellSignal) {
        s.markers.push({
          time,
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "SELL",
          textColor: color.white,
          size: "small"
        });
      }
      s.bgColors[i] = { time, color: bg };
      const flags = [buySignal, sellSignal];
      for (let k = 0; k < 2; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice() },
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
        // alertcondition(buySignal, ...) / alertcondition(sellSignal, ...)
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
  { id: "alert0", title: "ATR Flip Buy", message: "ATR trailing stop flipped bullish \u2014 BUY" },
  { id: "alert1", title: "ATR Flip Sell", message: "ATR trailing stop flipped bearish \u2014 SELL" }
];
var AtrTrailingStopWithAtrTargets = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  AtrTrailingStopWithAtrTargets,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
