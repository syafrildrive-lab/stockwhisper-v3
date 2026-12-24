import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/false-breakout.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  period: 20,
  minPeriod: 5,
  maxPeriod: 5,
  maType: "none",
  smoothLength: 10,
  aggressive: false
};
var inputConfig = [
  { id: "period", type: "int", title: "False Breakout Period", defval: 20, min: 2 },
  { id: "minPeriod", type: "int", title: "New Breakout within min X bars", defval: 5, min: 0 },
  { id: "maxPeriod", type: "int", title: "Signal valid for X bars", defval: 5, min: 1 },
  { id: "maType", type: "string", title: "Smoothing Type", defval: "none", options: ["none", "WMA", "HMA"] },
  { id: "smoothLength", type: "int", title: "Smoothing Length", defval: 10, min: 1 },
  { id: "aggressive", type: "bool", title: "Aggressive", defval: false }
];
var plotConfig = [];
var metadata = {
  title: "False Breakout (Expo)",
  shortTitle: "FalseBrk",
  overlay: true
};
function study(inputs) {
  const { period, minPeriod, maxPeriod, maType, smoothLength, aggressive } = { ...defaultInputs, ...inputs };
  const warmup = period + 2;
  const smooth = () => {
    if (maType === "WMA") {
      const m = taStep.wma();
      return { step: (v) => m.step(v, smoothLength), commit: () => m.commit() };
    }
    if (maType === "HMA")
      return taStep.hma(smoothLength);
    return null;
  };
  return {
    init() {
      const hiRaw = new WindowExtreme(false, period);
      const loRaw = new WindowExtreme(true, period);
      const hiSmooth = smooth();
      const loSmooth = smooth();
      const s = {
        hiRaw,
        loRaw,
        hiSmooth,
        loSmooth,
        hiArr: [],
        loArr: [],
        markers: [],
        lines: [],
        flags: [[], []],
        times: [[], []],
        steps: [hiRaw, loRaw, ...hiSmooth && loSmooth ? [hiSmooth, loSmooth] : []],
        vars: { val: NaN, prevVal: NaN, count: 0, indx0: 0, indx1: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.lines, ...s.times];
      s.series = [s.hiArr, s.loArr, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const hiRaw = s.hiRaw.step(aggressive ? b.low : b.high);
      const loRaw = s.loRaw.step(aggressive ? b.high : b.low);
      const hi = s.hiSmooth ? s.hiSmooth.step(hiRaw) : hiRaw;
      const lo = s.loSmooth ? s.loSmooth.step(loRaw) : loRaw;
      s.hiArr[i] = hi;
      s.loArr[i] = lo;
      let condHi = false;
      let condLo = false;
      if (i >= 2) {
        const h1 = s.hiArr[i - 1], h2 = s.hiArr[i - 2];
        const l1 = s.loArr[i - 1], l2 = s.loArr[i - 2];
        if (!isNaN(hi) && !isNaN(h1) && !isNaN(h2))
          condHi = hi > h1 && h1 <= h2;
        if (!isNaN(lo) && !isNaN(l1) && !isNaN(l2))
          condLo = lo < l1 && l1 >= l2;
      }
      s.flags[0][i] = false;
      s.flags[1][i] = false;
      if (condHi) {
        if (v.count > 0)
          v.count = 0;
        v.count = v.count - 1;
        v.val = b.low;
        v.indx1 = v.indx0;
        v.indx0 = i;
      }
      if (condLo) {
        if (v.count < 0)
          v.count = 0;
        v.count = v.count + 1;
        v.val = b.high;
        v.indx1 = v.indx0;
        v.indx0 = i;
      }
      const val = v.val;
      if (i < warmup || isNaN(val)) {
        v.prevVal = val;
        return;
      }
      const c = b.close;
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const prevVal = v.prevVal;
      const breakdown = !isNaN(prevClose) && !isNaN(prevVal) && prevClose >= prevVal && c < val;
      const breakup = !isNaN(prevClose) && !isNaN(prevVal) && prevClose <= prevVal && c > val;
      const minbars = v.indx1 + minPeriod < v.indx0;
      const maxvalid = i - maxPeriod <= v.indx0;
      const falsebreakoutup = v.count < -1 && breakdown && maxvalid && minbars;
      const falsebreakoutdown = v.count > 1 && breakup && maxvalid && minbars;
      s.flags[0][i] = falsebreakoutup;
      s.flags[1][i] = falsebreakoutdown;
      if (falsebreakoutup)
        s.times[0].push(b.time);
      if (falsebreakoutdown)
        s.times[1].push(b.time);
      if (falsebreakoutup) {
        v.count = 0;
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "triangleDown",
          color: "#f23645",
          text: "False Up"
        });
        s.lines.push({
          time1: bars[v.indx0].time,
          price1: val,
          time2: b.time,
          price2: val,
          color: "#f23645",
          width: 2,
          style: "solid"
        });
      }
      if (falsebreakoutdown) {
        v.count = 0;
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "triangleUp",
          color: "#6ce5a0",
          text: "False Down"
        });
        s.lines.push({
          time1: bars[v.indx0].time,
          price1: val,
          time2: b.time,
          price2: val,
          color: "#6ce5a0",
          width: 2,
          style: "solid"
        });
      }
      v.prevVal = val;
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        lines: s.lines.slice(),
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
  { id: "alert0", title: "False Breakout Up", message: "False Breakout Up" },
  { id: "alert1", title: "False Breakout Down", message: "False Breakout Down" }
];
var FalseBreakout = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  FalseBreakout,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
