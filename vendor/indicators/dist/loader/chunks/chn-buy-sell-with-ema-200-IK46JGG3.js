import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/chn-buy-sell-with-ema-200.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  rsi7Length: 7,
  emaLength: 200,
  rsi7Overbought: 70,
  rsi7Oversold: 30,
  signalCooldown: 5
};
var inputConfig = [
  { id: "rsi7Length", type: "int", title: "RSI 7 Length", defval: 7, min: 1 },
  { id: "emaLength", type: "int", title: "EMA Length", defval: 200, min: 1 },
  { id: "rsi7Overbought", type: "int", title: "RSI 7 Overbought Level", defval: 70, min: 50, max: 100 },
  { id: "rsi7Oversold", type: "int", title: "RSI 7 Oversold Level", defval: 30, min: 0, max: 50 },
  { id: "signalCooldown", type: "int", title: "Signal Cooldown (candles)", defval: 5, min: 1, max: 20 }
];
var plotConfig = [
  { id: "plot0", title: "EMA 200", color: color.blue, lineWidth: 2 }
];
var metadata = {
  title: "CHN BUY SELL with EMA 200",
  shortTitle: "CHN+EMA200",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const rsi = taStep.rsi(cfg.rsi7Length);
      const ema = taStep.ema(cfg.emaLength);
      const s = {
        rsi,
        ema,
        plot0: [],
        barColors: [],
        markers: [],
        flags: [[], [], []],
        times: [[], [], []],
        // var int last_buy_bar = 0, var int last_sell_bar = 0 (bar_index of the last signal)
        steps: [rsi, ema],
        vars: { lastBuyBar: 0, lastSellBar: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.barColors, s.markers, ...s.times];
      s.series = [s.plot0, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const rsi7 = s.rsi.step(b.close);
      const ema200 = s.ema.step(b.close);
      const v = s.vars;
      const isYellow = ge(rsi7, cfg.rsi7Overbought);
      const isPurple = le(rsi7, cfg.rsi7Oversold);
      if (isYellow)
        s.barColors.push({ time: t, color: color.yellow });
      else if (isPurple)
        s.barColors.push({ time: t, color: color.purple });
      const buy = gt(b.close, ema200) && isYellow && i - v.lastBuyBar >= cfg.signalCooldown;
      const sell = lt(b.close, ema200) && isPurple && i - v.lastSellBar >= cfg.signalCooldown;
      if (buy)
        v.lastBuyBar = i;
      if (sell)
        v.lastSellBar = i;
      if (buy) {
        s.markers.push({
          time: t,
          position: "belowBar",
          shape: "labelUp",
          color: color.green,
          text: "BUY",
          textColor: color.white,
          size: "normal"
        });
      }
      if (sell) {
        s.markers.push({
          time: t,
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "SELL",
          textColor: color.white,
          size: "normal"
        });
      }
      s.plot0[i] = { time: t, value: ema200, color: color.blue };
      [buy, sell, buy || sell].forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(t);
      });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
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
  { id: "alert0", title: "BUY Signal", message: "CHN BUY SELL: BUY signal" },
  { id: "alert1", title: "SELL Signal", message: "CHN BUY SELL: SELL signal" },
  { id: "alert2", title: "BUY and SELL", message: "CHN BUY SELL: Trading signal generated" }
];
var ChnBuySellWithEma200 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  ChnBuySellWithEma200,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
