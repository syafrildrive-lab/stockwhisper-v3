import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/5-minute-buy-sell-signal.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  macdFastLength: 12,
  macdSlowLength: 26,
  macdSignalSmoothing: 9,
  rsiLength: 14,
  rsiOverbought: 70,
  rsiOversold: 30,
  emaLength: 50,
  volumeLength: 20
};
var inputConfig = [
  { id: "macdFastLength", type: "int", title: "MACD Fast Length", defval: 12 },
  { id: "macdSlowLength", type: "int", title: "MACD Slow Length", defval: 26 },
  { id: "macdSignalSmoothing", type: "int", title: "MACD Signal Smoothing", defval: 9 },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14 },
  { id: "rsiOverbought", type: "int", title: "RSI Overbought Level", defval: 70 },
  { id: "rsiOversold", type: "int", title: "RSI Oversold Level", defval: 30 },
  { id: "emaLength", type: "int", title: "EMA Length", defval: 50 },
  { id: "volumeLength", type: "int", title: "Volume Moving Average Length", defval: 20 }
];
var plotConfig = [
  { id: "plot0", title: "EMA 50", color: color.orange, lineWidth: 1 }
];
var metadata = {
  title: "5-Minute Buy/Sell Signal",
  shortTitle: "5-Minute Buy/Sell Signal",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const macd = taStep.macd(cfg.macdFastLength, cfg.macdSlowLength, cfg.macdSignalSmoothing);
      const rsi = taStep.rsi(cfg.rsiLength);
      const ema = taStep.ema(cfg.emaLength);
      const volMa = new WindowSma(cfg.volumeLength);
      const s = {
        macd,
        rsi,
        ema,
        volMa,
        emaData: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [macd, rsi, ema, volMa],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.emaData, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const c = b.close;
      const volume = b.volume ?? NaN;
      const [macdLine, signalLine] = s.macd.step(c);
      const rsi = s.rsi.step(c);
      const ema50 = s.ema.step(c);
      const volMA = s.volMa.step(volume);
      const macdHist = macdLine - signalLine;
      const buy = gt(macdHist, 0) && lt(rsi, cfg.rsiOversold) && gt(c, ema50) && gt(volume, volMA);
      const sell = lt(macdHist, 0) && gt(rsi, cfg.rsiOverbought) && lt(c, ema50) && gt(volume, volMA);
      if (buy) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "labelUp",
          color: color.green,
          text: "BUY",
          textColor: color.blue,
          size: "small"
        });
      }
      if (sell) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "SELL",
          textColor: color.blue,
          size: "small"
        });
      }
      s.emaData[i] = { time: b.time, value: ema50, color: color.orange };
      [buy, sell].forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(b.time);
      });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.emaData.slice() },
        markers: s.markers.slice(),
        // alertcondition(buySignal, 'Buy Signal', ...) / alertcondition(sellSignal, 'Sell Signal', ...)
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
  { id: "alert0", title: "Buy Signal", message: "Buy Signal: MACD bullish, RSI oversold, price above EMA50" },
  { id: "alert1", title: "Sell Signal", message: "Sell Signal: MACD bearish, RSI overbought, price below EMA50" }
];
var FiveMinuteBuySellSignal = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  FiveMinuteBuySellSignal,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
