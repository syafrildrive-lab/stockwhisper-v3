import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/waddah-attar-explosion.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  sensitivity: 150,
  fastLength: 20,
  slowLength: 40,
  channelLength: 20,
  bbMult: 2
};
var inputConfig = [
  { id: "sensitivity", type: "int", title: "Sensitivity", defval: 150, min: 1 },
  { id: "fastLength", type: "int", title: "Fast EMA Length", defval: 20, min: 1 },
  { id: "slowLength", type: "int", title: "Slow EMA Length", defval: 40, min: 1 },
  { id: "channelLength", type: "int", title: "BB Channel Length", defval: 20, min: 1 },
  { id: "bbMult", type: "float", title: "BB Stdev Multiplier", defval: 2, min: 0.1, step: 0.1 }
];
var plotConfig = [
  { id: "plot0", title: "Up Trend", color: "#26A69A", lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Down Trend", color: "#EF5350", lineWidth: 1, style: "columns" },
  { id: "plot2", title: "Explosion Line", color: "#A0522D", lineWidth: 2 },
  { id: "plot3", title: "Dead Zone", color: "#2962FF", lineWidth: 1, style: "cross" }
];
var metadata = {
  title: "Waddah Attar Explosion",
  shortTitle: "WAE",
  overlay: false
};
function study(inputs) {
  const { sensitivity, fastLength, slowLength, channelLength, bbMult } = { ...defaultInputs, ...inputs };
  const deadZonePeriod = 100;
  const warmup = Math.max(slowLength, channelLength, deadZonePeriod);
  return {
    init() {
      const fast = taStep.ema(fastLength);
      const slow = taStep.ema(slowLength);
      taStep.bb(channelLength, bbMult);
      const basis = new WindowSma(channelLength);
      const dev = new WindowStdev(channelLength);
      const dead = taStep.atr(deadZonePeriod);
      const s = {
        fast,
        slow,
        basis,
        dev,
        dead,
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        steps: [fast, slow, basis, dev, dead],
        vars: { prevT1: 0, prevMacd: 0 },
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1, s.plot2, s.plot3];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const w = i < warmup;
      const v = s.vars;
      const macd = (s.fast.step(b.close) ?? 0) - (s.slow.step(b.close) ?? 0);
      const prevMacd = i > 0 ? v.prevMacd : 0;
      const t1 = (macd - prevMacd) * sensitivity;
      const bbBasis = s.basis.step(b.close);
      const bbDev = s.dev.step(b.close);
      const bbUpper = bbBasis + bbMult * bbDev;
      const bbLower = bbBasis - bbMult * bbDev;
      const e1 = (bbUpper ?? 0) - (bbLower ?? 0);
      const dz = (s.dead.step(b.high, b.low, b.close) ?? 0) * 3.7;
      const upVal = w ? NaN : t1 >= 0 ? t1 : 0;
      const dnVal = w ? NaN : t1 < 0 ? -t1 : 0;
      const prevT1 = v.prevT1;
      const upColor = t1 < prevT1 ? "#00FF00" : "#008000";
      const dnColor = -t1 < -prevT1 ? "#FFA500" : "#FF0000";
      s.plot0[i] = { time: t, value: upVal, color: w ? void 0 : upColor };
      s.plot1[i] = { time: t, value: dnVal, color: w ? void 0 : dnColor };
      s.plot2[i] = { time: t, value: w ? NaN : e1 };
      s.plot3[i] = { time: t, value: w ? NaN : dz };
      v.prevT1 = t1;
      v.prevMacd = macd;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plot2": s.plot2.slice(), "plot3": s.plot3.slice() }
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
var WaddahAttarExplosion = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  WaddahAttarExplosion,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
