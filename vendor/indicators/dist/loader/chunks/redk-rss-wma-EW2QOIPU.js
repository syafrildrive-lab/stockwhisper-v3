import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/redk-rss-wma.ts
import { taCore, taStep } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  length: 15,
  showSig: false,
  sigMulti: 1
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "length", type: "int", title: "Combined Smoothness", defval: 15, min: 1 },
  { id: "showSig", type: "bool", title: "Up/Dn Swing Signal?", defval: false },
  { id: "sigMulti", type: "float", title: "Signal Locator %", defval: 1, step: 0.2, min: 0, max: 20 }
];
var C_UP = "#33ff00";
var C_DN = "#ff1111";
var plotConfig = [
  { id: "plot0", title: "SS_WMA Line", color: "#2196F3", lineWidth: 3 },
  { id: "plot1", title: "WMA", color: "#9C27B0", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "RedK RSS_WMA",
  shortTitle: "RSS",
  overlay: true
};
var pineRound = (v) => Math.sign(v) * Math.round(Math.abs(v));
function lazyLine(data, length) {
  if (length <= 2)
    return data.slice();
  const w2 = pineRound(length / 3);
  const w1 = pineRound((length - w2) / 2);
  const w3 = Math.trunc((length - w2) / 2);
  return taCore.wma(taCore.wma(taCore.wma(data, w1), w2), w3);
}
function study(inputs) {
  const { src, length, showSig, sigMulti } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const w2 = pineRound(length / 3);
  const w1 = pineRound((length - w2) / 2);
  const w3 = Math.trunc((length - w2) / 2);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const passes = length <= 2 ? null : [taStep.wma(), taStep.wma(), taStep.wma()];
      const wma = taStep.wma();
      const s = {
        passes,
        wma,
        ll: [],
        uptrend: [],
        plot0: [],
        plot1: [],
        markers: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [...passes ?? [], wma],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.ll, s.uptrend, s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const price = value(b) ?? NaN;
      const p = s.passes;
      const ll = p ? p[2].step(p[1].step(p[0].step(price, w1), w2), w3) : price;
      const wma = s.wma.step(price, length);
      s.ll[i] = ll;
      const uptrend = i > 0 && ll > s.ll[i - 1];
      s.uptrend[i] = uptrend;
      const prevUp = i > 0 && s.uptrend[i - 1];
      const swingUp = uptrend && !prevUp;
      const swingDn = prevUp && !uptrend;
      s.plot0[i] = { time: b.time, value: Number.isFinite(ll) ? ll : NaN, color: uptrend ? C_UP : C_DN };
      s.plot1[i] = { time: b.time, value: Number.isFinite(wma) ? wma : NaN };
      if (showSig) {
        const d = sigMulti / 100 * ll;
        if (swingDn && Number.isFinite(ll + d)) {
          s.markers.push({ id: "shape0", time: b.time, position: "atPriceMiddle", price: ll + d, shape: "triangleDown", color: C_DN, size: "small" });
        }
        if (swingUp && Number.isFinite(ll - d)) {
          s.markers.push({ id: "shape1", time: b.time, position: "atPriceMiddle", price: ll - d, shape: "triangleUp", color: C_UP, size: "small" });
        }
      }
      const flags = [swingUp, swingDn, swingUp || swingDn];
      for (let k = 0; k < 3; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(b.time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice() },
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => !!f[n - 1]))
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
  { id: "alert0", title: "RSS_WMA Swing Up", message: "RSS_WMA Swing Up Detected!" },
  { id: "alert1", title: "RSS_WMA Swing Down", message: "RSS_WMA Swing Down Detected!" },
  { id: "alert2", title: "RSS_WMA Swing", message: "RSS_WMA Up/Down Swing Detected!" }
];
var RedKRSSWMA = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  RedKRSSWMA,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  lazyLine,
  metadata,
  plotConfig
};
