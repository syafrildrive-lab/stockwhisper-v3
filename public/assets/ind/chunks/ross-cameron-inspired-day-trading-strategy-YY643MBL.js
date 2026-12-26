import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ross-cameron-inspired-day-trading-strategy.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  gapPercentage: 4,
  rsiLength: 14,
  overBought: 70,
  overSold: 30,
  emaLength: 20,
  smaLength: 50,
  confirmationPeriod: 3
};
var inputConfig = [
  { id: "gapPercentage", type: "float", title: "Gap Percentage", defval: 4 },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14 },
  { id: "overBought", type: "int", title: "Over Bought", defval: 70 },
  { id: "overSold", type: "int", title: "Over Sold", defval: 30 },
  { id: "emaLength", type: "int", title: "EMA Length", defval: 20 },
  { id: "smaLength", type: "int", title: "SMA Length", defval: 50 },
  { id: "confirmationPeriod", type: "int", title: "Confirmation Period", defval: 3 }
];
var plotConfig = [
  { id: "plot0", title: "EMA", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "SMA", color: color.orange, lineWidth: 1 }
];
var metadata = {
  title: "Ross Cameron-Inspired Day Trading Strategy",
  shortTitle: "RC_Day_Trader",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const gapPercentage = cfg.gapPercentage / 100;
  const occ = cfg.confirmationPeriod;
  const keep = Math.max(occ + 1, 1);
  const confirmed = (closes, close, up) => {
    closes.push(close);
    while (closes.length > keep)
      closes.shift();
    const k = closes.length - 1 - occ;
    const earlier = k >= 0 && k < closes.length ? closes[k] : NaN;
    return up ? gt(close, earlier) : lt(close, earlier);
  };
  return {
    init() {
      const rsi = taStep.rsi(cfg.rsiLength);
      const ema = taStep.ema(cfg.emaLength);
      const sma = new WindowSma(cfg.smaLength);
      const over = taStep.crossover();
      const under = taStep.crossunder();
      const s = {
        rsi,
        ema,
        sma,
        over,
        under,
        plot0: [],
        plot1: [],
        markers: [],
        steps: [rsi, ema, sma, over, under],
        vars: { momBuyCloses: [], momSellCloses: [], mrBuyCloses: [], mrSellCloses: [] },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.plot0, s.plot1];
      return s;
    },
    copyVars: (v) => ({
      momBuyCloses: v.momBuyCloses.slice(),
      momSellCloses: v.momSellCloses.slice(),
      mrBuyCloses: v.mrBuyCloses.slice(),
      mrSellCloses: v.mrSellCloses.slice()
    }),
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time;
      const rsi = s.rsi.step(b.close);
      const ema = s.ema.step(b.close);
      const sma = s.sma.step(b.close);
      const rsiOverOversold = s.over.step(rsi, cfg.overSold);
      const rsiUnderOverbought = s.under.step(rsi, cfg.overBought);
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const gap = (b.open - prevClose) / prevClose;
      const gapUp = ge(gap, gapPercentage);
      const gapDown = le(gap, -gapPercentage);
      const momentumBuy = rsiOverOversold && gt(b.close, ema);
      const momentumBuyConfirmed = momentumBuy && confirmed(v.momBuyCloses, b.close, true);
      const momentumSell = rsiUnderOverbought || lt(b.close, ema);
      const momentumSellConfirmed = momentumSell && confirmed(v.momSellCloses, b.close, false);
      const meanReversionBuy = rsiUnderOverbought && lt(b.close, sma);
      const meanReversionBuyConfirmed = meanReversionBuy && confirmed(v.mrBuyCloses, b.close, false);
      const meanReversionSell = rsiOverOversold && gt(b.close, sma);
      const meanReversionSellConfirmed = meanReversionSell && confirmed(v.mrSellCloses, b.close, true);
      const longCondition = gapUp || momentumBuyConfirmed || meanReversionBuyConfirmed;
      const shortCondition = gapDown || momentumSellConfirmed || meanReversionSellConfirmed;
      if (longCondition) {
        s.markers.push({ time: t, position: "belowBar", shape: "labelUp", color: color.green, text: "BUY", textColor: color.blue, size: "small" });
      }
      if (shortCondition) {
        s.markers.push({ time: t, position: "aboveBar", shape: "labelDown", color: color.red, text: "SELL", textColor: color.blue, size: "small" });
      }
      s.plot0[i] = { time: t, value: ema };
      s.plot1[i] = { time: t, value: sma };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: [
          { value: cfg.overBought, options: { title: "Over Bought", color: color.red, linestyle: "dashed" } },
          { value: cfg.overSold, options: { title: "Over Sold", color: color.green, linestyle: "dashed" } }
        ],
        markers: s.markers.slice()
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
var RossCameronInspiredDayTradingStrategy = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RossCameronInspiredDayTradingStrategy,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
