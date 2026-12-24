import {
  basecurrencyOf,
  currencyOf,
  symbolTypeOf
} from "./chunk-H55OUSQC.js";
import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/bjorgum-autotrail.ts
import { taStep, str } from "oakscriptjs";
var hasAlertFunction = true;
var alertConditions = [
  { id: "alert0", title: "Long Trail", message: "Long  Trail Trigger on {{interval}} chart. Price is {{close}}" },
  { id: "alert1", title: "Short Trail", message: "Short Trail Trigger on {{interval}} chart. Price is {{close}}" }
];
var defaultInputs = {
  trailType: "ATR",
  atrLength: 14,
  atrMult: 1,
  perc: 2,
  lookback: 5,
  quantity: 1e-3,
  market: "usdm",
  broker: "Test"
};
var inputConfig = [
  { id: "trailType", type: "string", title: "Trail Type", defval: "ATR", options: ["ATR", "Percent", "Price"] },
  { id: "atrLength", type: "int", title: "ATR Length", defval: 14, min: 1 },
  { id: "atrMult", type: "float", title: "ATR Multiplier", defval: 1, min: 0.1, step: 0.1 },
  { id: "perc", type: "float", title: "Percent", defval: 2, min: 0.1, step: 0.1 },
  { id: "lookback", type: "int", title: "Lookback", defval: 5, min: 1 },
  { id: "quantity", type: "float", title: "Quantity", defval: 1e-3 },
  { id: "market", type: "string", title: "Market", defval: "usdm" },
  { id: "broker", type: "string", title: "Broker", defval: "Test" }
];
var plotConfig = [
  { id: "plot0", title: "Trail", color: "#2962FF", lineWidth: 2 }
];
var metadata = {
  title: "Bjorgum AutoTrail",
  shortTitle: "BjAutoTrail",
  overlay: true
};
function study(inputs) {
  const { trailType, atrLength, atrMult, perc, lookback, quantity, market, broker } = { ...defaultInputs, ...inputs };
  const warmup = Math.max(atrLength, lookback);
  return {
    init(_bars, chart) {
      const atr = taStep.atr(atrLength);
      const swingLow = new WindowExtreme(true, lookback);
      const swingHigh = new WindowExtreme(false, lookback);
      const type = symbolTypeOf(chart);
      const s = {
        atr,
        swingLow,
        swingHigh,
        plot0: [],
        markers: [],
        alertCalls: [],
        flags: [[], []],
        times: [[], []],
        alertType: type === "crypto" || type === "forex" ? type : null,
        base: basecurrencyOf(chart),
        currency: currencyOf(chart),
        steps: [atr, swingLow, swingHigh],
        vars: { initAtr: NaN, prevTrail: NaN, prevDir: 1 },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.alertCalls, ...s.times];
      s.series = [s.plot0, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const atr = s.atr.step(b.high, b.low, b.close);
      const swingLow = s.swingLow.step(b.low);
      const swingHigh = s.swingHigh.step(b.high);
      if (Number.isNaN(v.initAtr) && !isNaN(atr))
        v.initAtr = atr;
      const initAtr = Number.isNaN(v.initAtr) ? 1 : v.initAtr;
      let trail;
      let dir;
      if (i < warmup) {
        trail = NaN;
        dir = 1;
      } else {
        const offset = trailType === "ATR" ? atr * atrMult : trailType === "Percent" ? b.close * (perc / 100) : initAtr * atrMult;
        const longTrail = swingLow - offset;
        const shortTrail = swingHigh + offset;
        if (i === warmup) {
          const mid = (b.high + b.low) / 2;
          dir = b.close >= mid ? 1 : -1;
          trail = dir === 1 ? longTrail : shortTrail;
        } else {
          const prevTrail = v.prevTrail;
          if (v.prevDir === 1) {
            const newTrail = Math.max(longTrail, isNaN(prevTrail) ? longTrail : prevTrail);
            if (b.close < prevTrail) {
              dir = -1;
              trail = shortTrail;
            } else {
              dir = 1;
              trail = newTrail;
            }
          } else {
            const newTrail = Math.min(shortTrail, isNaN(prevTrail) ? shortTrail : prevTrail);
            if (b.close > prevTrail) {
              dir = 1;
              trail = longTrail;
            } else {
              dir = -1;
              trail = newTrail;
            }
          }
        }
      }
      s.plot0[i] = i < warmup || isNaN(trail) ? { time: b.time, value: NaN } : { time: b.time, value: trail, color: dir === 1 ? "#2962FF" : "#FF0000" };
      let longStop = false;
      let shortStop = false;
      if (i >= warmup + 1 && !isNaN(trail) && !isNaN(v.prevTrail)) {
        if (dir === -1 && v.prevDir === 1) {
          longStop = true;
          s.markers.push({ time: b.time, position: "aboveBar", shape: "xcross", color: "#2962FF", text: "Stop" });
        } else if (dir === 1 && v.prevDir === -1) {
          shortStop = true;
          s.markers.push({ time: b.time, position: "belowBar", shape: "xcross", color: "#FF0000", text: "Stop" });
        }
      }
      v.prevTrail = trail;
      v.prevDir = dir;
      s.flags[0][i] = longStop;
      s.flags[1][i] = shortStop;
      if (longStop)
        s.times[0].push(b.time);
      if (shortStop)
        s.times[1].push(b.time);
      if (s.alertType !== null && (longStop || shortStop) && s.alertCalls.length === 0) {
        const action = longStop ? "sell" : "buy";
        const q = str.tostring(quantity);
        const message = s.alertType === "crypto" ? action + " " + s.base + s.currency + " q=" + q + " a=" + market : "e=" + broker + " s=" + s.base + "/" + s.currency + " b=" + action + " q=" + q;
        s.alertCalls.push({ time: b.time, message, freq: "once_per_bar" });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice() },
        markers: s.markers.slice(),
        alertCalls: s.alertCalls.slice(),
        // alertcondition(longStop, "Long Trail") / alertcondition(shortStop, "Short Trail")
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var BjorgumAutoTrail = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  hasAlertFunction
};
export {
  BjorgumAutoTrail,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
