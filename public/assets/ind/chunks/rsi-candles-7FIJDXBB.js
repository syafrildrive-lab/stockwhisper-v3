import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-candles.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 14
};
var inputConfig = [
  { id: "length", type: "int", title: "RSI Length", defval: 14, min: 1 }
];
var plotConfig = [];
var plotCandleConfig = [
  { id: "rsi", title: "RSI Candles" }
];
var hlineConfig = [
  { id: "hline_ob", price: 70, color: "#787B86", linestyle: "dashed", title: "Overbought" },
  { id: "hline_mid", price: 50, color: "#787B86", linestyle: "dashed", title: "Middle" },
  { id: "hline_os", price: 30, color: "#787B86", linestyle: "dashed", title: "Oversold" }
];
var metadata = {
  title: "RSI Candles",
  shortTitle: "RSIC",
  overlay: false
};
function study(inputs) {
  const { length } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const rsiOpen = taStep.rsi(length);
      const rsiHigh = taStep.rsi(length);
      const rsiLow = taStep.rsi(length);
      const rsiClose = taStep.rsi(length);
      const s = {
        rsiOpen,
        rsiHigh,
        rsiLow,
        rsiClose,
        candles: [],
        barColors: [],
        steps: [rsiOpen, rsiHigh, rsiLow, rsiClose],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.candles];
      s.lists = [s.barColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const o = s.rsiOpen.step(b.open);
      const h = s.rsiHigh.step(b.high);
      const l = s.rsiLow.step(b.low);
      const c = s.rsiClose.step(b.close);
      if (o == null || c == null || h == null || l == null) {
        s.candles[i] = { time, open: NaN, high: NaN, low: NaN, close: NaN };
      } else {
        const col = c >= o ? "#26A69A" : "#EF5350";
        s.candles[i] = { time, open: o, high: h, low: l, close: c, color: col, borderColor: col, wickColor: col };
      }
      if (c != null) {
        if (c > 70)
          s.barColors.push({ time, color: "#26A69A" });
        else if (c < 30)
          s.barColors.push({ time, color: "#EF5350" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        plotCandles: { rsi: s.candles.slice() },
        barColors: s.barColors.slice()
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
var RSICandles = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, plotCandleConfig, hlineConfig };
export {
  RSICandles,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
