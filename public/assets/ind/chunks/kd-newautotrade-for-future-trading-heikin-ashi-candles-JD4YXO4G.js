import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/kd-newautotrade-for-future-trading-heikin-ashi-candles.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastLength: 10,
  slowLength: 20,
  rsiLength: 14,
  adxLength: 14,
  adxSmooth: 14,
  adxMin: 25,
  adxFilter: true,
  rsiBuyLvl: 55,
  rsiSellLvl: 45
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "Fast EMA Length", defval: 10 },
  { id: "slowLength", type: "int", title: "Slow EMA Length", defval: 20 },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14 },
  { id: "adxLength", type: "int", title: "ADX Length", defval: 14 },
  { id: "adxSmooth", type: "int", title: "ADX Smooth", defval: 14 },
  { id: "adxMin", type: "int", title: "ADX Min", defval: 25 },
  { id: "adxFilter", type: "bool", title: "Enable ADX Filter", defval: true },
  { id: "rsiBuyLvl", type: "int", title: "RSI Buy Level", defval: 55 },
  { id: "rsiSellLvl", type: "int", title: "RSI Sell Level", defval: 45 }
];
var plotConfig = [
  { id: "plot0", title: "EMA 10", color: String(color.new(color.green, 0)), lineWidth: 2 },
  { id: "plot1", title: "EMA 20", color: String(color.new(color.orange, 0)), lineWidth: 2 }
];
var metadata = {
  title: "KD-NewAuto Trade",
  shortTitle: "KD-NewAuto Trade",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const buyColor = String(color.new(color.green, 0));
  const sellColor = String(color.new(color.red, 0));
  const buyBg = String(color.new(color.green, 85));
  const sellBg = String(color.new(color.red, 85));
  const slowColor = String(color.new(color.orange, 0));
  return {
    init() {
      const emaFast = taStep.ema(cfg.fastLength);
      const emaSlow = taStep.ema(cfg.slowLength);
      const rsi = taStep.rsi(cfg.rsiLength);
      const dmi = taStep.dmi(cfg.adxLength, cfg.adxSmooth);
      const over = taStep.crossover();
      const under = taStep.crossunder();
      const s = {
        emaFast,
        emaSlow,
        rsi,
        dmi,
        over,
        under,
        plot0: [],
        plot1: [],
        flags: [[], []],
        times: [[], []],
        markers: [],
        bgColors: [],
        steps: [emaFast, emaSlow, rsi, dmi, over, under],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [...s.times, s.markers, s.bgColors];
      s.series = [s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const fast = s.emaFast.step(b.close);
      const slow = s.emaSlow.step(b.close);
      const rsi = s.rsi.step(b.close);
      const adx = s.dmi.step(b.high, b.low, b.close)[2];
      const bullishCross = s.over.step(fast, slow);
      const bearishCross = s.under.step(fast, slow);
      const trendStrong = !cfg.adxFilter || gt(adx, cfg.adxMin);
      const longCond = !!bullishCross && gt(rsi, cfg.rsiBuyLvl) && trendStrong;
      const shortCond = !!bearishCross && lt(rsi, cfg.rsiSellLvl) && trendStrong;
      s.flags[0][i] = longCond;
      s.flags[1][i] = shortCond;
      if (longCond)
        s.times[0].push(t);
      if (shortCond)
        s.times[1].push(t);
      if (longCond) {
        s.markers.push({
          time: t,
          position: "belowBar",
          shape: "triangleUp",
          color: buyColor,
          text: "BUY",
          textColor: color.blue,
          size: "large"
        });
      }
      if (shortCond) {
        s.markers.push({
          time: t,
          position: "aboveBar",
          shape: "triangleDown",
          color: sellColor,
          text: "SELL",
          textColor: color.blue,
          size: "large"
        });
      }
      if (longCond)
        s.bgColors.push({ time: t, color: buyBg });
      else if (shortCond)
        s.bgColors.push({ time: t, color: sellBg });
      s.plot0[i] = { time: t, value: fast, color: buyColor };
      s.plot1[i] = { time: t, value: slow, color: slowColor };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
        // alertcondition(longCond, "BUY ALERT") / alertcondition(shortCond, "SELL ALERT")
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
  { id: "alert0", title: "BUY ALERT", message: "BUY: EMA 10 crossed above EMA 20 with RSI & ADX confirmation." },
  { id: "alert1", title: "SELL ALERT", message: "SELL: EMA 10 crossed below EMA 20 with RSI & ADX confirmation." }
];
var KdNewAutoTrade = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  KdNewAutoTrade,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
