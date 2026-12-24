import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ssl-hybrid-scalper.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastLength: 8,
  slowLength: 21,
  rsiLength: 14,
  rsiOverbought: 70,
  rsiOversold: 30,
  trendFilterLength: 50
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "Fast EMA Length", defval: 8 },
  { id: "slowLength", type: "int", title: "Slow EMA Length", defval: 21 },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14 },
  { id: "rsiOverbought", type: "int", title: "RSI Overbought Level", defval: 70 },
  { id: "rsiOversold", type: "int", title: "RSI Oversold Level", defval: 30 },
  { id: "trendFilterLength", type: "int", title: "Trend Filter EMA Length", defval: 50 }
];
var plotConfig = [
  { id: "plot0", title: "Fast EMA", color: color.orange, lineWidth: 1 },
  { id: "plot1", title: "Slow EMA", color: color.blue, lineWidth: 1 },
  { id: "plot2", title: "Trend EMA", color: color.silver, lineWidth: 2 }
];
var metadata = {
  title: "Gold Scalping Strategy v6",
  shortTitle: "Gold Scalping Strategy v6",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const fast = taStep.ema(cfg.fastLength);
      const slow = taStep.ema(cfg.slowLength);
      const trend = taStep.ema(cfg.trendFilterLength);
      const rsi = taStep.rsi(cfg.rsiLength);
      const s = {
        fast,
        slow,
        trend,
        rsi,
        fastData: [],
        slowData: [],
        trendData: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [fast, slow, trend, rsi],
        vars: { prevF: NaN, prevS: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.fastData, s.slowData, s.trendData, ...s.flags];
      return s;
    },
    bar(st, i, bars) {
      const b = bars[i];
      const c = b.close;
      const f = st.fast.step(c);
      const s = st.slow.step(c);
      const trendEMA = st.trend.step(c);
      const rsi = st.rsi.step(c);
      const v = st.vars;
      const both = !isNaN(f) && !isNaN(s);
      const crossUp = both && f > s && v.prevF <= v.prevS;
      const crossDown = both && f < s && v.prevF >= v.prevS;
      if (both) {
        v.prevF = f;
        v.prevS = s;
      }
      const trendUp = gt(c, trendEMA);
      const trendDown = lt(c, trendEMA);
      const buySignal = crossUp && lt(rsi, cfg.rsiOverbought) && trendUp;
      const sellSignal = crossDown && gt(rsi, cfg.rsiOversold) && trendDown;
      const t = b.time;
      if (buySignal)
        st.markers.push({ time: t, position: "belowBar", shape: "labelUp", color: color.green, size: "small" });
      if (sellSignal)
        st.markers.push({ time: t, position: "aboveBar", shape: "labelDown", color: color.red, size: "small" });
      [buySignal, sellSignal].forEach((flag, k) => {
        st.flags[k][i] = flag;
        if (flag)
          st.times[k].push(t);
      });
      st.fastData[i] = { time: t, value: f, color: color.orange };
      st.slowData[i] = { time: t, value: s, color: color.blue };
      st.trendData[i] = { time: t, value: trendEMA, color: color.silver };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.fastData.slice(), plot1: s.slowData.slice(), plot2: s.trendData.slice() },
        markers: s.markers.slice(),
        // alertcondition(buySignal, "Buy Alert") / alertcondition(sellSignal, "Sell Alert")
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
  { id: "alert0", title: "Buy Alert", message: "Bullish signal detected" },
  { id: "alert1", title: "Sell Alert", message: "Bearish signal detected" }
];
var SslHybridScalper = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SslHybridScalper,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
