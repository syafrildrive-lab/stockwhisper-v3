import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/quantum-trend-signal.ts
import { taStep, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Buy Alert", message: "Quantum Trend BUY" },
  { id: "alert1", title: "Sell Alert", message: "Quantum Trend SELL" }
];
var defaultInputs = {
  fastEMA: 21,
  slowEMA: 55,
  rsiLen: 14,
  atrLen: 14,
  atrFilter: 0.8
};
var inputConfig = [
  { id: "fastEMA", type: "int", title: "Fast EMA", defval: 21 },
  { id: "slowEMA", type: "int", title: "Slow EMA", defval: 55 },
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14 },
  { id: "atrLen", type: "int", title: "ATR Length", defval: 14 },
  { id: "atrFilter", type: "float", title: "ATR Filter", defval: 0.8 }
];
var plotConfig = [
  { id: "plot0", title: "Fast EMA", color: color.aqua, lineWidth: 2 },
  { id: "plot1", title: "Slow EMA", color: color.orange, lineWidth: 2 }
];
var metadata = {
  title: "Quantum Trend Signal",
  shortTitle: "Quantum Trend Signal",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const upCol = String(color.new(color.green, 92));
  const downCol = String(color.new(color.red, 92));
  return {
    init() {
      const s = {
        fast: taStep.ema(cfg.fastEMA),
        slow: taStep.ema(cfg.slowEMA),
        rsi: taStep.rsi(cfg.rsiLen),
        atr: taStep.atr(cfg.atrLen),
        atrAvg: new WindowSma(20),
        plot0: [],
        plot1: [],
        markers: [],
        bgColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { prevF: NaN, prevS: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.fast, s.slow, s.rsi, s.atr, s.atrAvg];
      s.lists = [s.markers, s.bgColors, ...s.times];
      s.series = [s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(st, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = st.vars;
      const f = st.fast.step(b.close);
      const s = st.slow.step(b.close);
      const rsi = st.rsi.step(b.close);
      const atr = st.atr.step(b.high, b.low, b.close);
      const atrAvg = st.atrAvg.step(atr);
      const crossUp = f > s && v.prevF <= v.prevS;
      const crossDown = f < s && v.prevF >= v.prevS;
      if (!isNaN(f) && !isNaN(s)) {
        v.prevF = f;
        v.prevS = s;
      }
      const volatilityOK = gt(atr, atrAvg * cfg.atrFilter);
      const buy = crossUp && gt(rsi, 55) && volatilityOK;
      const sell = crossDown && lt(rsi, 45) && volatilityOK;
      if (buy) {
        st.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "triangleUp",
          color: color.lime,
          size: "small",
          text: "BUY",
          textColor: color.blue
        });
      }
      if (sell) {
        st.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "triangleDown",
          color: color.red,
          size: "small",
          text: "SELL",
          textColor: color.blue
        });
      }
      if (gt(f, s))
        st.bgColors.push({ time: b.time, color: upCol });
      else if (lt(f, s))
        st.bgColors.push({ time: b.time, color: downCol });
      st.plot0[i] = { time, value: f };
      st.plot1[i] = { time, value: s };
      st.flags[0][i] = buy;
      st.flags[1][i] = sell;
      if (buy)
        st.times[0].push(time);
      if (sell)
        st.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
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
var QuantumTrendSignal = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  QuantumTrendSignal,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
