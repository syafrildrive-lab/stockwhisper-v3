import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/nrtr.ts
import { taStep } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "NRTR Direction Change", message: "NRTR has changed direction, {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "NRTR Buy", message: "NRTR Buy, {{exchange}}:{{ticker}}" },
  { id: "alert2", title: "NRTR Sell", message: "NRTR Sell, {{exchange}}:{{ticker}}" }
];
var defaultInputs = {
  atrPeriod: 14,
  mult: 2
};
var inputConfig = [
  { id: "atrPeriod", type: "int", title: "ATR Period", defval: 14, min: 1 },
  { id: "mult", type: "float", title: "Multiplier", defval: 2, min: 0.1, step: 0.1 }
];
var plotConfig = [
  { id: "plot0", title: "NRTR Up", color: "#26A69A", lineWidth: 2 },
  { id: "plot1", title: "NRTR Down", color: "#EF5350", lineWidth: 2 },
  { id: "plot2", title: "Mid Price", color: "#2962FF", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Nick Rypock Trailing Reverse",
  shortTitle: "NRTR",
  overlay: true
};
function study(inputs) {
  const { atrPeriod, mult } = { ...defaultInputs, ...inputs };
  const warmup = atrPeriod;
  return {
    init() {
      const atr = taStep.atr(atrPeriod);
      const s = {
        atr,
        trail: [],
        dir: [],
        plot0: [],
        plot1: [],
        plot2: [],
        longFill: [],
        shortFill: [],
        markers: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [atr],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.trail, s.dir, s.plot0, s.plot1, s.plot2, s.longFill, s.shortFill, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const close = b.close;
      const rawAtr = s.atr.step(b.high, b.low, close);
      const atrVal = (rawAtr != null && !isNaN(rawAtr) ? rawAtr : 0) * mult;
      let trail;
      let dir;
      if (i === 0 || atrVal === 0) {
        trail = close;
        dir = 1;
      } else {
        const prevTrail = s.trail[i - 1];
        const prevDir2 = s.dir[i - 1];
        if (prevDir2 === 1) {
          const newTrail = close - atrVal;
          trail = Math.max(prevTrail, newTrail);
          if (close < trail) {
            dir = -1;
            trail = close + atrVal;
          } else {
            dir = 1;
          }
        } else {
          const newTrail = close + atrVal;
          trail = Math.min(prevTrail, newTrail);
          if (close > trail) {
            dir = 1;
            trail = close - atrVal;
          } else {
            dir = -1;
          }
        }
      }
      s.trail[i] = trail;
      s.dir[i] = dir;
      const on = i >= warmup;
      const prevDir = i > 0 ? s.dir[i - 1] : void 0;
      const buy = on && dir === 1 && prevDir === -1;
      const sell = on && dir === -1 && prevDir === 1;
      if (buy) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "circle", color: "#26A69A", text: "" });
        s.markers.push({ time: b.time, position: "belowBar", shape: "labelUp", color: "#26A69A", text: "Buy" });
      } else if (sell) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "circle", color: "#EF5350", text: "" });
        s.markers.push({ time: b.time, position: "aboveBar", shape: "labelDown", color: "#EF5350", text: "Sell" });
      }
      const change = buy || sell;
      s.flags[0][i] = change;
      s.flags[1][i] = buy;
      s.flags[2][i] = sell;
      if (change)
        s.times[0].push(b.time);
      if (buy)
        s.times[1].push(b.time);
      if (sell)
        s.times[2].push(b.time);
      s.plot0[i] = { time: b.time, value: !on || dir !== 1 ? NaN : trail };
      s.plot1[i] = { time: b.time, value: !on || dir !== -1 ? NaN : trail };
      s.plot2[i] = { time: b.time, value: (b.open + b.high + b.low + b.close) / 4 };
      s.longFill[i] = on && dir === 1 ? "rgba(38,166,154,0.15)" : "rgba(0,0,0,0)";
      s.shortFill[i] = on && dir === -1 ? "rgba(239,83,80,0.15)" : "rgba(0,0,0,0)";
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plot2": s.plot2.slice() },
        fills: [
          { plot1: "plot2", plot2: "plot0", options: { title: "Long State Filling", color: "rgba(38,166,154,0.15)" }, colors: s.longFill.slice() },
          { plot1: "plot2", plot2: "plot1", options: { title: "Short State Filling", color: "rgba(239,83,80,0.15)" }, colors: s.shortFill.slice() }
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
var NRTR = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  NRTR,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
