import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ut-bot-trend-volume.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  keyValue: 1,
  atrPeriod: 10
};
var inputConfig = [
  { id: "keyValue", type: "float", title: "Sensitivity (Lower = More Signals)", defval: 1 },
  { id: "atrPeriod", type: "int", title: "ATR Period", defval: 10 }
];
var plotConfig = [];
var metadata = {
  title: "Pure UT Bot - Signals Only",
  shortTitle: "Pure UT Bot - Signals Only",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nz = (x) => Number.isFinite(x) ? x : 0;
var max = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
var min = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.min(a, b);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const buyCol = String(color.new("#26a69a", 0));
  const sellCol = String(color.new("#ef5350", 0));
  return {
    init() {
      const atr = taStep.atr(cfg.atrPeriod);
      const over = taStep.crossover();
      const under = taStep.crossunder();
      const s = {
        atr,
        over,
        under,
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [atr, over, under],
        vars: { prevStop: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = s.flags;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const xATR = s.atr.step(b.high, b.low, b.close) ?? NaN;
      const c = b.close;
      const c1 = i > 0 ? bars[i - 1].close : NaN;
      const nLoss = cfg.keyValue * xATR;
      const p = nz(v.prevStop);
      let ts;
      if (gt(c, p) && gt(c1, p))
        ts = max(p, c - nLoss);
      else if (lt(c, p) && lt(c1, p))
        ts = min(p, c + nLoss);
      else
        ts = gt(c, p) ? c - nLoss : c + nLoss;
      v.prevStop = ts;
      const buySignal = !!s.over.step(c, ts);
      const sellSignal = !!s.under.step(c, ts);
      if (buySignal) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "labelUp",
          color: buyCol,
          text: "BUY",
          textColor: color.white,
          size: "small"
        });
      }
      if (sellSignal) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "labelDown",
          color: sellCol,
          text: "SELL",
          textColor: color.white,
          size: "small"
        });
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
        plots: {},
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
  { id: "alert0", title: "UT Buy Signal", message: "UT Bot BUY" },
  { id: "alert1", title: "UT Sell Signal", message: "UT Bot SELL" }
];
var UtBotTrendVolume = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  UtBotTrendVolume,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
