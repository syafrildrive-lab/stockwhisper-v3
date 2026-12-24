import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rrr-ema-ignition-buy-sell.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  len9: 9,
  len21: 21,
  len55: 55,
  adxLen: 14,
  adxMin: 20,
  atrLen: 14,
  atrMul: 0.6,
  src: "close"
};
var inputConfig = [
  { id: "len9", type: "int", title: "EMA 9", defval: 9 },
  { id: "len21", type: "int", title: "EMA 21", defval: 21 },
  { id: "len55", type: "int", title: "EMA 55", defval: 55 },
  { id: "adxLen", type: "int", title: "ADX Length", defval: 14 },
  { id: "adxMin", type: "float", title: "Min ADX", defval: 20 },
  { id: "atrLen", type: "int", title: "ATR Length", defval: 14 },
  { id: "atrMul", type: "float", title: "ATR Distance Multiplier", defval: 0.6 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "EMA 9", color: color.red, lineWidth: 2 },
  { id: "plot1", title: "EMA 21", color: color.green, lineWidth: 2 },
  { id: "plot2", title: "EMA 55", color: color.blue, lineWidth: 2 }
];
var metadata = {
  title: "RRR EMA Ignition BUY & SELL (Sideways-Proof)",
  shortTitle: "RRR_EMA_IGNITION",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        e9: taStep.ema(cfg.len9),
        e21: taStep.ema(cfg.len21),
        e55: taStep.ema(cfg.len55),
        dmi: taStep.dmi(cfg.adxLen, cfg.adxLen),
        atr: taStep.atr(cfg.atrLen),
        up: taStep.crossover(),
        down: taStep.crossunder(),
        ema55: [],
        plot0: [],
        plot1: [],
        plot2: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        lists: [],
        series: [],
        vars: { bullTrend: false, bearTrend: false, buyDone: false, sellDone: false }
      };
      s.steps = [s.e9, s.e21, s.e55, s.dmi, s.atr, s.up, s.down];
      s.lists = [s.markers, ...s.times];
      s.series = [s.ema55, s.plot0, s.plot1, s.plot2, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = s.vars;
      const x = value(b);
      const ema9 = s.e9.step(x);
      const ema21 = s.e21.step(x);
      const ema55 = s.e55.step(x);
      s.ema55[i] = ema55;
      const adx = s.dmi.step(b.high, b.low, b.close)[2];
      const atr = s.atr.step(b.high, b.low, b.close);
      const crossUp = s.up.step(ema21, ema55);
      const crossDown = s.down.step(ema21, ema55);
      const e55prev2 = i >= 2 ? s.ema55[i - 2] : NaN;
      const ema55Up = gt(ema55, e55prev2);
      const ema55Down = lt(ema55, e55prev2);
      const farFromEMA55 = ge(Math.abs(b.close - ema55), atr * cfg.atrMul);
      const adxOk = gt(adx, cfg.adxMin);
      if (crossUp && ema55Up && adxOk) {
        v.bullTrend = true;
        v.bearTrend = false;
        v.buyDone = false;
      }
      if (crossDown && ema55Down && adxOk) {
        v.bearTrend = true;
        v.bullTrend = false;
        v.sellDone = false;
      }
      if (gt(b.close, ema55) && gt(ema9, ema21) && ema55Up && adxOk) {
        v.bullTrend = true;
        v.sellDone = false;
      }
      if (lt(b.close, ema55) && lt(ema9, ema21) && ema55Down && adxOk) {
        v.bearTrend = true;
        v.buyDone = false;
      }
      const buySignal = v.bullTrend && !v.buyDone && gt(b.close, ema55) && gt(ema9, ema21) && gt(b.close, b.open) && ema55Up && adxOk && farFromEMA55;
      if (buySignal) {
        v.buyDone = true;
        v.sellDone = false;
      }
      const sellSignal = v.bearTrend && !v.sellDone && lt(b.close, ema55) && lt(ema9, ema21) && lt(b.close, b.open) && ema55Down && adxOk && farFromEMA55;
      if (sellSignal) {
        v.sellDone = true;
        v.buyDone = false;
      }
      s.flags[0][i] = buySignal;
      s.flags[1][i] = sellSignal;
      if (buySignal)
        s.times[0].push(time);
      if (sellSignal)
        s.times[1].push(time);
      if (buySignal) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "labelUp",
          color: color.green,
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
          color: color.red,
          text: "SELL",
          textColor: color.white,
          size: "small"
        });
      }
      s.plot0[i] = { time, value: ema9, color: color.red };
      s.plot1[i] = { time, value: ema21, color: color.green };
      s.plot2[i] = { time, value: ema55, color: color.blue };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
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
var alertConditions = [
  { id: "alert0", title: "BUY Alert", message: "RRR EMA Ignition BUY" },
  { id: "alert1", title: "SELL Alert", message: "RRR EMA Ignition SELL" }
];
var RrrEmaIgnitionBuySell = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  RrrEmaIgnitionBuySell,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
