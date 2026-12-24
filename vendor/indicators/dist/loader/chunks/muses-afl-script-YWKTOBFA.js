import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/muses-afl-script.ts
import { taStep, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Buy Alert", message: "L1 Filter BUY Signal!" },
  { id: "alert1", title: "Sell Alert", message: "L1 Filter SELL Signal!" }
];
var defaultInputs = {
  src: "close",
  atrMult: 1.5,
  mu: 0.6,
  showSignals: true
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "atrMult", type: "float", title: "ATR Mult", defval: 1.5, min: 0, step: 0.1 },
  { id: "mu", type: "float", title: "\u03BC", defval: 0.6, min: 0, max: 1, step: 0.1 },
  { id: "showSignals", type: "bool", title: "Signals", defval: true }
];
var BULL_COLOR = "#089981";
var BEAR_COLOR = "#f23645";
var plotConfig = [
  { id: "plot0", title: "Filter", color: BULL_COLOR, lineWidth: 3 },
  { id: "plot1", title: "Src", color: BULL_COLOR, lineWidth: 1 }
];
var metadata = {
  title: "L1 Filter Sig",
  shortTitle: "L1Filter",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const atr = taStep.atr(200);
      const s = {
        atr,
        z: [],
        trend: [],
        zData: [],
        srcData: [],
        fillColors: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [atr],
        vars: { v: 0, tr: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.z, s.trend, s.zData, s.srcData, s.fillColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const src = value(b);
      const z = s.z;
      const trend = s.trend;
      const st = s.vars;
      const threshold = s.atr.step(b.high, b.low, b.close) * cfg.atrMult;
      if (i === 0)
        z[i] = src;
      else {
        const zPrev = z[i - 1];
        const vPrev = st.v;
        const zPred = zPrev + vPrev;
        const zTemp = zPred + cfg.mu * (src - zPred);
        const diff = zTemp - zPrev;
        if (gt(Math.abs(diff), threshold))
          st.v = Math.sign(diff) * (Math.abs(diff) - threshold);
        else
          st.v = 0;
        z[i] = zPrev + st.v;
      }
      const zp = i > 0 ? z[i - 1] : NaN;
      if (gt(z[i], zp))
        st.tr = 1;
      else if (lt(z[i], zp))
        st.tr = -1;
      trend[i] = st.tr;
      let buy = false;
      let sell = false;
      if (i >= 1 && cfg.showSignals) {
        buy = trend[i] === 1 && trend[i - 1] === -1;
        sell = trend[i] === -1 && trend[i - 1] === 1;
        if (buy) {
          s.markers.push({
            time: b.time,
            position: "belowBar",
            shape: "arrowUp",
            color: BULL_COLOR,
            size: "large",
            text: "BUY",
            textColor: "#2962FF"
          });
        }
        if (sell) {
          s.markers.push({
            time: b.time,
            position: "aboveBar",
            shape: "arrowDown",
            color: BEAR_COLOR,
            size: "large",
            text: "SELL",
            textColor: "#2962FF"
          });
        }
      }
      s.flags[0][i] = buy;
      s.flags[1][i] = sell;
      if (buy)
        s.times[0].push(b.time);
      if (sell)
        s.times[1].push(b.time);
      const zColor = trend[i] === 1 ? BULL_COLOR : BEAR_COLOR;
      s.zData[i] = { time: b.time, value: z[i], color: zColor };
      s.srcData[i] = { time: b.time, value: src, color: String(color.new(zColor, 0)) };
      s.fillColors[i] = String(color.new(zColor, 90));
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.zData.slice(), plot1: s.srcData.slice() },
        fills: [{ plot1: "plot0", plot2: "plot1", colors: s.fillColors.slice() }],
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
var MusesAflScript = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  MusesAflScript,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
