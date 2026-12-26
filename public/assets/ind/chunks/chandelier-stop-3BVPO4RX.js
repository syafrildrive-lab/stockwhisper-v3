import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/chandelier-stop.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  lookback: 22,
  atrPeriod: 22,
  atrMult: 3
};
var inputConfig = [
  { id: "lookback", type: "int", title: "Lookback", defval: 22, min: 1 },
  { id: "atrPeriod", type: "int", title: "ATR Period", defval: 22, min: 1 },
  { id: "atrMult", type: "float", title: "ATR Multiplier", defval: 3, min: 0.1, step: 0.1 }
];
var plotConfig = [
  { id: "plot0", title: "Stop Dots", color: "#2962FF", lineWidth: 2, style: "circles" },
  { id: "plot1", title: "Stop Line", color: "#2962FF", lineWidth: 2 }
];
var metadata = {
  title: "Chandelier Stop",
  shortTitle: "CStop",
  overlay: true
};
function study(inputs) {
  const { lookback, atrPeriod, atrMult } = { ...defaultInputs, ...inputs };
  const warmup = Math.max(lookback, atrPeriod);
  return {
    init() {
      const hh = new WindowExtreme(false, lookback);
      const ll = new WindowExtreme(true, lookback);
      const atr = taStep.atr(atrPeriod);
      const s = {
        hh,
        ll,
        atr,
        stop: [],
        dir: [],
        plot0: [],
        plot1: [],
        steps: [hh, ll, atr],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.stop, s.dir, s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const hh = s.hh.step(b.high);
      const ll = s.ll.step(b.low);
      const atr = (s.atr.step(b.high, b.low, b.close) ?? 0) * atrMult;
      const longStop = (hh ?? b.high) - atr;
      const shortStop = (ll ?? b.low) + atr;
      if (i === 0) {
        s.stop[i] = isNaN(longStop) ? b.high : longStop;
        s.dir[i] = 1;
      } else {
        const prevStop = s.stop[i - 1];
        const prevDir = s.dir[i - 1];
        const close = b.close;
        if (prevDir === 1) {
          const ls = isNaN(longStop) ? prevStop : longStop;
          s.stop[i] = isNaN(prevStop) ? ls : Math.max(ls, prevStop);
          s.dir[i] = close < s.stop[i] ? -1 : 1;
        } else {
          const ss = isNaN(shortStop) ? prevStop : shortStop;
          s.stop[i] = isNaN(prevStop) ? ss : Math.min(ss, prevStop);
          s.dir[i] = close > s.stop[i] ? 1 : -1;
        }
      }
      if (i < warmup) {
        s.plot0[i] = { time: b.time, value: NaN };
        s.plot1[i] = { time: b.time, value: NaN };
      } else {
        const color = s.dir[i] === 1 ? "#00BCD4" : "#FF00FF";
        s.plot0[i] = { time: b.time, value: s.stop[i], color };
        s.plot1[i] = { time: b.time, value: s.stop[i], color };
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice() }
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
var ChandelierStop = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  ChandelierStop,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
