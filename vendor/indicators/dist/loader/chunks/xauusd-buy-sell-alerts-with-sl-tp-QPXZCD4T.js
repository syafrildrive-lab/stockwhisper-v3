import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/xauusd-buy-sell-alerts-with-sl-tp.ts
import { taStep, color, str } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  emaFastLen: 9,
  emaSlowLen: 21,
  rsiLen: 14,
  stopLossPips: 300,
  takeProfitPips: 1e3
};
var inputConfig = [
  { id: "emaFastLen", type: "int", title: "Fast EMA Length", defval: 9 },
  { id: "emaSlowLen", type: "int", title: "Slow EMA Length", defval: 21 },
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14 },
  { id: "stopLossPips", type: "int", title: "Stop Loss (pips)", defval: 300 },
  { id: "takeProfitPips", type: "int", title: "Take Profit (pips)", defval: 1e3 }
];
var plotConfig = [
  { id: "plot0", title: "Fast EMA", color: color.green, lineWidth: 1 },
  { id: "plot1", title: "Slow EMA", color: color.red, lineWidth: 1 }
];
var metadata = {
  title: "XAUUSD Buy/Sell Alerts with SL & TP",
  shortTitle: "XAUUSD Buy/Sell Alerts with SL & TP",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const pip = 0.01;
  const fmt = (x) => str.tostring(x, "price");
  return {
    init() {
      const fast = taStep.ema(cfg.emaFastLen);
      const slow = taStep.ema(cfg.emaSlowLen);
      const rsi = taStep.rsi(cfg.rsiLen);
      const s = {
        fast,
        slow,
        rsi,
        emaFast: [],
        emaSlow: [],
        plot0: [],
        plot1: [],
        markers: [],
        alertCalls: [],
        flags: [[], []],
        times: [[], []],
        steps: [fast, slow, rsi],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.alertCalls, ...s.times];
      s.series = [s.emaFast, s.emaSlow, s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const emaFast = s.emaFast;
      const emaSlow = s.emaSlow;
      emaFast[i] = s.fast.step(b.close) ?? NaN;
      emaSlow[i] = s.slow.step(b.close) ?? NaN;
      const rsi = s.rsi.step(b.close) ?? NaN;
      s.plot0[i] = { time: b.time, value: emaFast[i] };
      s.plot1[i] = { time: b.time, value: emaSlow[i] };
      let buySignal = false;
      let sellSignal = false;
      if (i >= 1) {
        const crossUp = emaFast[i] > emaSlow[i] && emaFast[i - 1] <= emaSlow[i - 1];
        const crossDown = emaFast[i] < emaSlow[i] && emaFast[i - 1] >= emaSlow[i - 1];
        buySignal = crossUp && lt(rsi, 60);
        sellSignal = crossDown && gt(rsi, 40);
        if (buySignal) {
          s.markers.push({ time: b.time, position: "belowBar", shape: "labelUp", color: color.green, text: "BUY", textColor: color.blue });
        }
        if (sellSignal) {
          s.markers.push({ time: b.time, position: "aboveBar", shape: "labelDown", color: color.red, text: "SELL", textColor: color.blue });
        }
        const c = b.close;
        if (buySignal) {
          s.alertCalls.push({
            time: b.time,
            freq: "once_per_bar_close",
            message: `XAUUSD BUY
Entry: ${fmt(c)}
SL: ${fmt(c - cfg.stopLossPips * pip)}
TP: ${fmt(c + cfg.takeProfitPips * pip)}`
          });
        }
        if (sellSignal) {
          s.alertCalls.push({
            time: b.time,
            freq: "once_per_bar_close",
            message: `XAUUSD SELL
Entry: ${fmt(c)}
SL: ${fmt(c + cfg.stopLossPips * pip)}
TP: ${fmt(c - cfg.takeProfitPips * pip)}`
          });
        }
      }
      s.flags[0][i] = buySignal;
      s.flags[1][i] = sellSignal;
      if (buySignal)
        s.times[0].push(b.time);
      if (sellSignal)
        s.times[1].push(b.time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1])),
        alertCalls: s.alertCalls.slice()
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
  { id: "alert0", title: "Buy Alert", message: "XAUUSD BUY Signal" },
  { id: "alert1", title: "Sell Alert", message: "XAUUSD SELL Signal" }
];
var XauusdBuySellAlertsWithSlTp = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  hasAlertFunction
};
export {
  XauusdBuySellAlertsWithSlTp,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
