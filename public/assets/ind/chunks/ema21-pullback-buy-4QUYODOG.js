import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ema21-pullback-buy.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  emaLen: 21,
  smaLen: 50,
  useTrendFilter: true,
  trendSensitivity: "Strict",
  useEma10Filter: false,
  useMaxTestLimit: true,
  maxTests: 6,
  showTestColor: true,
  showBuySignal: true,
  emaTrendDays: 5,
  smaUpDays: 5
};
var inputConfig = [
  { id: "emaLen", type: "int", title: "EMA length", defval: 21 },
  { id: "smaLen", type: "int", title: "SMA length (trend)", defval: 50 },
  { id: "useTrendFilter", type: "bool", title: "Use trend filter", defval: true },
  { id: "trendSensitivity", type: "string", title: "Trend Sensitivity", defval: "Strict", options: ["Strict", "Moderate", "Loose"] },
  { id: "useEma10Filter", type: "bool", title: "Use EMA10 momentum filter", defval: false },
  { id: "useMaxTestLimit", type: "bool", title: "Limit max number of EMA21 tests", defval: true },
  { id: "maxTests", type: "int", title: "Max number of EMA21 tests in trend", defval: 6, min: 1, max: 20 },
  { id: "showTestColor", type: "bool", title: "Color EMA21 test candles", defval: true },
  { id: "showBuySignal", type: "bool", title: "Show buy signal after test", defval: true },
  { id: "emaTrendDays", type: "int", title: "Min days above EMA21 (strict)", defval: 5, min: 1 },
  { id: "smaUpDays", type: "int", title: "Min days SMA50 rising (strict)", defval: 5, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "EMA21", color: String(color.new(color.gray, 0)), lineWidth: 1 },
  { id: "plot1", title: "SMA50", color: String(color.new(color.silver, 0)), lineWidth: 1 }
];
var metadata = {
  title: "EMA21 Pullback Buy",
  shortTitle: "21 Pullback",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const white = String(color.new(color.white, 0));
  const lime = String(color.new(color.lime, 0));
  return {
    init() {
      const ema10 = taStep.ema(10);
      const ema21 = taStep.ema(cfg.emaLen);
      const sma50 = new WindowSma(cfg.smaLen);
      const bsSma = taStep.barssince();
      const bsEma = taStep.barssince();
      const s = {
        ema10,
        ema21,
        sma50,
        bsSma,
        bsEma,
        e10: [],
        e21: [],
        s50: [],
        plot0: [],
        plot1: [],
        flags: [[], []],
        markers: [],
        barColors: [],
        steps: [ema10, ema21, sma50, bsSma, bsEma],
        vars: { testCount: 0, lastTestHigh: NaN, lastTestBarIndex: NaN, buyTriggered: false },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.barColors];
      s.series = [s.e10, s.e21, s.s50, s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const e10 = s.ema10.step(b.close);
      const e21 = s.ema21.step(b.close);
      const s50 = s.sma50.step(b.close);
      s.e10[i] = e10;
      s.e21[i] = e21;
      s.s50[i] = s50;
      const e10p = i > 0 ? s.e10[i - 1] : NaN;
      const e21p = i > 0 ? s.e21[i - 1] : NaN;
      const s50p = i > 0 ? s.s50[i - 1] : NaN;
      const c1 = i > 0 ? bars[i - 1].close : NaN;
      s.plot0[i] = { time: b.time, value: e21 };
      s.plot1[i] = { time: b.time, value: s50 };
      const bsNotSmaRising = s.bsSma.step(gt(s50, s50p) ? 0 : 1);
      const bsCloseBelowEma = s.bsEma.step(lt(b.close, e21) ? 1 : 0);
      const emaReady = !isNaN(e21) && !isNaN(s50);
      const emaSlopeOk = gt(e21, e21p * 1.001);
      const emaAboveSmaWithMargin = gt(e21, s50 * 1.01);
      const smaRisingRecently = ge(bsNotSmaRising, cfg.smaUpDays);
      const aboveEmaRecently = ge(bsCloseBelowEma, cfg.emaTrendDays);
      const ema10SlopeUp = gt(e10, e10p);
      const strictTrend = emaReady && gt(b.close, e21) && gt(b.close, s50) && emaAboveSmaWithMargin && emaSlopeOk && smaRisingRecently && aboveEmaRecently && (!cfg.useEma10Filter || ema10SlopeUp);
      const moderateTrend = emaReady && gt(b.close, e21) && ge(e21, s50);
      const looseTrend = emaReady && gt(b.close, e21);
      const uptrend = cfg.trendSensitivity === "Strict" && strictTrend || cfg.trendSensitivity === "Moderate" && moderateTrend || cfg.trendSensitivity === "Loose" && looseTrend;
      const trendOk = cfg.useTrendFilter ? uptrend : emaReady;
      const wasAbovePrev = emaReady && gt(c1, e21p);
      const touchesOrUnder = emaReady && le(b.low, e21);
      const closesAbove = emaReady && gt(b.close, e21);
      const isTestCandidate = trendOk && wasAbovePrev && touchesOrUnder && closesAbove;
      if (!trendOk)
        v.testCount = 0;
      else if (isTestCandidate)
        v.testCount += 1;
      const limitOk = !cfg.useMaxTestLimit || v.testCount <= cfg.maxTests;
      const isValidTest = isTestCandidate && limitOk;
      if (isValidTest) {
        v.lastTestHigh = b.high;
        v.lastTestBarIndex = i;
        v.buyTriggered = false;
      }
      if (!trendOk || lt(b.close, e21) || lt(b.close, s50)) {
        v.lastTestHigh = NaN;
        v.lastTestBarIndex = NaN;
        v.buyTriggered = false;
      }
      if (cfg.showTestColor && isValidTest)
        s.barColors.push({ time: b.time, color: white });
      if (isValidTest)
        s.markers.push({ time: b.time, position: "belowBar", shape: "circle", color: white, size: "tiny" });
      const hasTest = !isNaN(v.lastTestHigh) && !isNaN(v.lastTestBarIndex);
      const takesOutHigh = hasTest && gt(b.high, v.lastTestHigh) && i > v.lastTestBarIndex;
      const isBullish = gt(b.close, b.open) && gt(b.open, e21) && gt(b.close, e21);
      const isBuy = cfg.showBuySignal && hasTest && trendOk && !v.buyTriggered && takesOutHigh && isBullish;
      if (isBuy)
        v.buyTriggered = true;
      s.flags[0][i] = isValidTest;
      s.flags[1][i] = isBuy;
      if (isBuy) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "triangleUp",
          color: lime,
          size: "small",
          text: "Buy",
          textColor: color.lime
        });
      }
    },
    result(s, bars) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        // alertcondition(isValidTest, "EMA21 test") / alertcondition(isBuy, "Buy bullish reversal")
        alerts: alertStates(alertConditions, bars, s.flags)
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
  { id: "alert0", title: "EMA21 test", message: "EMA21 test in strong uptrend, price went below ema21 and closed back above." },
  { id: "alert1", title: "Buy bullish reversal", message: "First bullish reversal that takes out high of latest EMA21 test candle in strong uptrend." }
];
var Ema21PullbackBuy = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  Ema21PullbackBuy,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
