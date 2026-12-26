import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/edward-smart-channel-reversal.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  channelLength: 20,
  emaLength: 100,
  rsiLength: 14
};
var inputConfig = [
  { id: "channelLength", type: "int", title: "Channel Length", defval: 20, min: 5 },
  { id: "emaLength", type: "int", title: "Trend EMA", defval: 100 },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14 }
];
var plotConfig = [
  { id: "plot0", title: "Upper Channel", color: color.red, lineWidth: 2 },
  { id: "plot1", title: "Lower Channel", color: color.green, lineWidth: 2 },
  { id: "plot2", title: "Middle Channel", color: color.orange, lineWidth: 1 },
  { id: "plot3", title: "EMA", color: color.yellow, lineWidth: 2 }
];
var metadata = {
  title: "Edward Smart Channel Reversal",
  shortTitle: "Edward Smart Channel Reversal",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var PINE_TEXT = "#2962FF";
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const fillColor = String(color.new(color.blue, 92));
  return {
    init() {
      const upper = new WindowExtreme(false, cfg.channelLength);
      const lower = new WindowExtreme(true, cfg.channelLength);
      const ema = taStep.ema(cfg.emaLength);
      const rsi = taStep.rsi(cfg.rsiLength);
      const s = {
        upper,
        lower,
        ema,
        rsi,
        plots: [[], [], [], []],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [upper, lower, ema, rsi],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const upper = s.upper.step(b.high);
      const lower = s.lower.step(b.low);
      const ema = s.ema.step(b.close);
      const rsi = s.rsi.step(b.close);
      const mid = (upper + lower) / 2;
      s.plots[0][i] = { time: t, value: fin(upper), color: color.red };
      s.plots[1][i] = { time: t, value: fin(lower), color: color.green };
      s.plots[2][i] = { time: t, value: fin(mid), color: color.orange };
      s.plots[3][i] = { time: t, value: fin(ema), color: color.yellow };
      const bullReversal = le(b.low, lower) && gt(b.close, b.open) && gt(b.close, lower) && lt(rsi, 40);
      const bearReversal = ge(b.high, upper) && lt(b.close, b.open) && lt(b.close, upper) && gt(rsi, 60);
      const buySignal = bullReversal && gt(b.close, ema);
      const sellSignal = bearReversal && lt(b.close, ema);
      if (buySignal) {
        s.markers.push({ time: t, position: "belowBar", shape: "labelUp", color: color.lime, text: "BUY", textColor: PINE_TEXT, size: "auto" });
      }
      if (sellSignal) {
        s.markers.push({ time: t, position: "aboveBar", shape: "labelDown", color: color.red, text: "SELL", textColor: PINE_TEXT, size: "auto" });
      }
      [buySignal, sellSignal].forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(t);
      });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice(), plot3: s.plots[3].slice() },
        fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "Plots Background" }, colors: new Array(n).fill(fillColor) }],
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
  { id: "alert0", title: "Buy Alert", message: "Edward Smart Channel Reversal BUY" },
  { id: "alert1", title: "Sell Alert", message: "Edward Smart Channel Reversal SELL" }
];
var EdwardSmartChannelReversal = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  EdwardSmartChannelReversal,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
