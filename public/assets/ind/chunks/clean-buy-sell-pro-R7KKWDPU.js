import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/clean-buy-sell-pro.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastLength: 20,
  slowLength: 50,
  useRSI: true,
  rsiLength: 14,
  showLabels: true
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "Fast EMA", defval: 20, min: 2, group: "Trend Settings" },
  { id: "slowLength", type: "int", title: "Slow EMA", defval: 50, min: 5, group: "Trend Settings" },
  { id: "useRSI", type: "bool", title: "Use RSI Confirmation", defval: true, group: "Signal Settings" },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14, min: 2, group: "Signal Settings" },
  { id: "showLabels", type: "bool", title: "Show BUY / SELL", defval: true, group: "Signal Settings" }
];
var plotConfig = [];
var metadata = {
  title: "Clean Buy Sell Pro [v6]",
  shortTitle: "CBSP v6",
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
      const rsi = taStep.rsi(cfg.rsiLength);
      const s = {
        fast,
        slow,
        rsi,
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [fast, slow, rsi],
        vars: { buyPrev: false, sellPrev: false },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const c = b.close;
      const fastEMA = s.fast.step(c);
      const slowEMA = s.slow.step(c);
      const rsiValue = s.rsi.step(c);
      const bullTrend = gt(fastEMA, slowEMA);
      const bearTrend = lt(fastEMA, slowEMA);
      const bullMomentum = gt(rsiValue, 50);
      const bearMomentum = lt(rsiValue, 50);
      let buyCondition = bullTrend && gt(c, fastEMA);
      let sellCondition = bearTrend && lt(c, fastEMA);
      if (cfg.useRSI) {
        buyCondition = buyCondition && bullMomentum;
        sellCondition = sellCondition && bearMomentum;
      }
      const buySignal = buyCondition && !v.buyPrev;
      const sellSignal = sellCondition && !v.sellPrev;
      v.buyPrev = buyCondition;
      v.sellPrev = sellCondition;
      s.flags[0][i] = buySignal;
      s.flags[1][i] = sellSignal;
      if (buySignal)
        s.times[0].push(b.time);
      if (sellSignal)
        s.times[1].push(b.time);
      if (cfg.showLabels && buySignal) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "labelUp",
          color: color.lime,
          text: "BUY",
          textColor: color.black,
          size: "tiny"
        });
      }
      if (cfg.showLabels && sellSignal) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "SELL",
          textColor: color.white,
          size: "tiny"
        });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        // alertcondition(buySignal, "BUY Signal") / alertcondition(sellSignal, "SELL Signal")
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
  { id: "alert0", title: "BUY Signal", message: "Clean Buy Sell Pro: BUY signal detected." },
  { id: "alert1", title: "SELL Signal", message: "Clean Buy Sell Pro: SELL signal detected." }
];
var CleanBuySellPro = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  CleanBuySellPro,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
