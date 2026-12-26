import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ema-macd-strategy-with-sl-tp.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  emaShortLen: 15,
  emaLongLen: 200,
  macdFast: 12,
  macdSlow: 26,
  macdSignal: 9,
  lookbackPeriod: 3,
  rewardRatio: 1.5
};
var inputConfig = [
  { id: "emaShortLen", type: "int", title: "EMA\u30C1\u30E3\u30CD\u30EB\u671F\u9593", defval: 15, min: 1 },
  { id: "emaLongLen", type: "int", title: "\u9577\u671FEMA(\u74B0\u5883\u8A8D\u8B58)\u671F\u9593", defval: 200, min: 1 },
  { id: "macdFast", type: "int", title: "MACD \u77ED\u671F(Fast)", defval: 12, min: 1 },
  { id: "macdSlow", type: "int", title: "MACD \u9577\u671F(Slow)", defval: 26, min: 1 },
  { id: "macdSignal", type: "int", title: "MACD \u30B7\u30B0\u30CA\u30EB", defval: 9, min: 1 },
  { id: "lookbackPeriod", type: "int", title: "\u6761\u4EF6\u6210\u7ACB\u306E\u6709\u52B9\u671F\u9650 (\u672C\u6570)", defval: 3, min: 0 },
  { id: "rewardRatio", type: "float", title: "\u30EA\u30B9\u30AF\u30EA\u30EF\u30FC\u30C9\u6BD4 (\u5229\u78BA/\u640D\u5207)", defval: 1.5, step: 0.1 }
];
var CHANNEL_COL = String(color.new(color.blue, 50));
var FILL_COL = String(color.new(color.blue, 90));
var SL_COL = String(color.new(color.red, 0));
var TP_COL = String(color.new(color.green, 0));
var plotConfig = [
  { id: "plot0", title: "EMA High", color: CHANNEL_COL, lineWidth: 1 },
  { id: "plot1", title: "EMA Low", color: CHANNEL_COL, lineWidth: 1 },
  { id: "plot2", title: "EMA 200", color: color.red, lineWidth: 2 },
  { id: "plot3", title: "Stop Loss", color: SL_COL, lineWidth: 2, style: "linebr" },
  { id: "plot4", title: "Take Profit", color: TP_COL, lineWidth: 2, style: "linebr" }
];
var metadata = {
  title: "EMA & MACD Strategy with SL/TP",
  shortTitle: "EMA_MACD_SLTP",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lb = cfg.lookbackPeriod;
  return {
    init() {
      const s = {
        emaHigh: taStep.ema(cfg.emaShortLen),
        emaLow: taStep.ema(cfg.emaShortLen),
        ema200: taStep.ema(cfg.emaLongLen),
        macd: taStep.macd(cfg.macdFast, cfg.macdSlow, cfg.macdSignal),
        priceUnderLow: taStep.crossunder(),
        priceOverHigh: taStep.crossover(),
        histUnderZero: taStep.crossunder(),
        histOverZero: taStep.crossover(),
        sincePriceLow: taStep.barssince(),
        sincePriceHigh: taStep.barssince(),
        sinceHistLow: taStep.barssince(),
        sinceHistHigh: taStep.barssince(),
        plots: [[], [], [], [], []],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { sl: NaN, tp: NaN },
        lists: [],
        series: []
      };
      s.steps = [
        s.emaHigh,
        s.emaLow,
        s.ema200,
        s.macd,
        s.priceUnderLow,
        s.priceOverHigh,
        s.histUnderZero,
        s.histOverZero,
        s.sincePriceLow,
        s.sincePriceHigh,
        s.sinceHistLow,
        s.sinceHistHigh
      ];
      s.lists = [s.markers, ...s.times];
      s.series = [...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const close = b.close;
      const emaHigh = s.emaHigh.step(b.high);
      const emaLow = s.emaLow.step(b.low);
      const ema200 = s.ema200.step(close);
      const macdHist = s.macd.step(close)[2];
      const priceCrossUnderLow = s.priceUnderLow.step(close, emaLow);
      const priceCrossOverHigh = s.priceOverHigh.step(close, emaHigh);
      const histCrossUnderZero = s.histUnderZero.step(macdHist, 0);
      const histCrossOverZero = s.histOverZero.step(macdHist, 0);
      const barsSincePriceLow = s.sincePriceLow.step(priceCrossUnderLow);
      const barsSincePriceHigh = s.sincePriceHigh.step(priceCrossOverHigh);
      const barsSinceHistLow = s.sinceHistLow.step(histCrossUnderZero);
      const barsSinceHistHigh = s.sinceHistHigh.step(histCrossOverZero);
      const isAbove200 = gt(emaLow, ema200);
      const isBelow200 = lt(emaHigh, ema200);
      const longCondition = isAbove200 && gt(macdHist, 0) && le(barsSincePriceHigh, lb) && le(barsSinceHistHigh, lb) && (priceCrossOverHigh || histCrossOverZero);
      const shortCondition = isBelow200 && lt(macdHist, 0) && le(barsSincePriceLow, lb) && le(barsSinceHistLow, lb) && (priceCrossUnderLow || histCrossUnderZero);
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      if (longCondition) {
        v.sl = emaLow;
        v.tp = close + (close - v.sl) * cfg.rewardRatio;
      } else if (shortCondition) {
        v.sl = emaHigh;
        v.tp = close - (v.sl - close) * cfg.rewardRatio;
      } else if (lt(b.low, v.sl) && gt(prevClose, v.sl) || gt(b.high, v.sl) && lt(prevClose, v.sl)) {
        v.sl = NaN;
        v.tp = NaN;
      }
      const time = b.time;
      s.plots[0][i] = { time, value: emaHigh, color: CHANNEL_COL };
      s.plots[1][i] = { time, value: emaLow, color: CHANNEL_COL };
      s.plots[2][i] = { time, value: ema200, color: color.red };
      s.plots[3][i] = { time, value: v.sl, color: SL_COL };
      s.plots[4][i] = { time, value: v.tp, color: TP_COL };
      if (longCondition) {
        s.markers.push({
          time,
          position: "belowBar",
          shape: "triangleUp",
          color: color.green,
          size: "small",
          text: "BUY",
          textColor: color.blue
        });
      }
      if (shortCondition) {
        s.markers.push({
          time,
          position: "aboveBar",
          shape: "triangleDown",
          color: color.red,
          size: "small",
          text: "SELL",
          textColor: color.blue
        });
      }
      s.flags[0][i] = longCondition;
      s.flags[1][i] = shortCondition;
      if (longCondition)
        s.times[0].push(time);
      if (shortCondition)
        s.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice(),
          plot4: s.plots[4].slice()
        },
        // fill(p_high, p_low, color = color.new(color.blue, 90), title = 'Channel Fill')
        fills: [{ plot1: "plot0", plot2: "plot1", options: { color: FILL_COL, title: "Channel Fill" } }],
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
  { id: "alert0", title: "Buy Alert", message: "EMA\u30C1\u30E3\u30CD\u30EB: \u8CB7\u3044\u30B5\u30A4\u30F3 (SL: {{plot_4}}, TP: {{plot_5}})" },
  { id: "alert1", title: "Sell Alert", message: "EMA\u30C1\u30E3\u30CD\u30EB: \u58F2\u308A\u30B5\u30A4\u30F3 (SL: {{plot_4}}, TP: {{plot_5}})" }
];
var EmaMacdStrategyWithSlTp = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  EmaMacdStrategyWithSlTp,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
