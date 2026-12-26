import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/swing-trade-signals.ts
import { taStep } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Reversal", message: "Possible Reversal on Swing Signal Alert" },
  { id: "alert1", title: "Buy/Sale Swing Signal", message: "Swing Signal Entry Alert" }
];
var gt = (a, b) => a - b > 1e-10;
var defaultInputs = {
  emaValue: 5,
  smaValue: 50,
  rsiLen: 14,
  overbought: 80,
  oversold: 20,
  src: "close"
};
var inputConfig = [
  { id: "emaValue", type: "int", title: "EMA Length", defval: 5, min: 1 },
  { id: "smaValue", type: "int", title: "SMA Length", defval: 50, min: 1 },
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "overbought", type: "int", title: "Overbought limit of RSI", defval: 80, min: 50, max: 100 },
  { id: "oversold", type: "int", title: "Oversold limit of RSI", defval: 20, min: 0, max: 50 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "Long SMA", color: "#26A69A", lineWidth: 2 }
];
var metadata = {
  title: "Swing Trade Signals",
  shortTitle: "STS",
  overlay: true
};
var over = (v, w, pv, pw) => v > w && pv <= pw;
var under = (v, w, pv, pw) => v < w && pv >= pw;
function study(inputs) {
  const { emaValue, smaValue, rsiLen, overbought, oversold, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const warmup = Math.max(smaValue, rsiLen);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const ema = taStep.ema(emaValue);
      const sma = new WindowSma(smaValue);
      const rsiStep = taStep.rsi(rsiLen);
      const s = {
        ema,
        sma,
        rsiStep,
        ema1: [],
        sma2: [],
        rsi: [],
        plot0: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [ema, sma, rsiStep],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.ema1, s.sma2, s.rsi, s.plot0, ...s.flags];
      return s;
    },
    bar(st, i, bars) {
      const b = bars[i];
      const source = value(b);
      const e = st.ema.step(source);
      const sm = st.sma.step(source);
      const r = st.rsiStep.step(source);
      st.ema1[i] = e;
      st.sma2[i] = sm;
      st.rsi[i] = r;
      const s = sm;
      if (i < warmup || s == null || isNaN(s)) {
        st.plot0[i] = { time: b.time, value: NaN };
      } else {
        const rs = r ?? 50;
        let color;
        if (rs >= 85 || rs <= 15) {
          color = "#FFFF00";
        } else if (b.low > s) {
          color = "#00FF00";
        } else if (b.high < s) {
          color = "#FF0000";
        } else {
          color = "#FFFF00";
        }
        st.plot0[i] = { time: b.time, value: s, color };
      }
      if (i >= warmup + 1) {
        const rs = r ?? 50;
        const prevRs = st.rsi[i - 1] ?? 50;
        const currSma = sm ?? 0;
        const prevSma = st.sma2[i - 1] ?? 0;
        const currEma = e ?? 0;
        const prevEma = st.ema1[i - 1] ?? 0;
        if (prevRs >= overbought && rs < overbought) {
          st.markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: "#008080", text: "\u2193\n\u2193" });
        }
        if (prevRs <= oversold && rs > oversold) {
          st.markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: "#008080", text: "\u2191\n\u2191" });
        }
        if (prevSma >= prevEma && currSma < currEma && b.high > currSma) {
          st.markers.push({ time: b.time, position: "belowBar", shape: "labelUp", color: "#00FFFF", text: "B" });
        }
        if (prevSma <= prevEma && currSma > currEma && b.open > b.close) {
          st.markers.push({ time: b.time, position: "aboveBar", shape: "labelDown", color: "#EF5350", text: "S" });
        }
      }
      const pr = i > 0 ? st.rsi[i - 1] ?? NaN : NaN;
      const ps = i > 0 ? st.sma2[i - 1] ?? NaN : NaN;
      const pe = i > 0 ? st.ema1[i - 1] ?? NaN : NaN;
      const rv = r ?? NaN;
      const sv = sm ?? NaN;
      const ev = e ?? NaN;
      const buyExit = under(rv, overbought, pr, overbought);
      const sellExit = over(rv, oversold, pr, oversold);
      const smaOver = over(sv, ev, ps, pe);
      const smaUnder = under(sv, ev, ps, pe);
      const reversal = buyExit || sellExit;
      const entry = smaOver && gt(b.open, b.close) || smaUnder && gt(b.high, sm ?? NaN);
      st.flags[0][i] = reversal;
      st.flags[1][i] = entry;
      if (reversal)
        st.times[0].push(b.time);
      if (entry)
        st.times[1].push(b.time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice() },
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
var SwingTradeSignals = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  SwingTradeSignals,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
