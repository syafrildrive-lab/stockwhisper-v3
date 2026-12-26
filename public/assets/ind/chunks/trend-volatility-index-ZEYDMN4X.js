import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trend-volatility-index.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  tickStep: 1,
  mode: "Candle",
  colorMode: "Candle",
  atrLen: 14,
  rangeLen: 14
};
var inputConfig = [
  { id: "src", type: "source", title: "Base Price", defval: "close" },
  { id: "tickStep", type: "float", title: "Step Factor", defval: 1 },
  { id: "mode", type: "string", title: "mode", defval: "Candle", options: ["Candle", "Heikin-Ashi"] },
  { id: "colorMode", type: "string", title: "colorMode", defval: "Candle", options: ["Candle", "Heikin-Ashi"] },
  { id: "atrLen", type: "int", title: "ATR_len", defval: 14 },
  { id: "rangeLen", type: "int", title: "Range_len", defval: 14 }
];
var ATR_COL = String(color.new(color.red, 70));
var RANGE_COL = String(color.new(color.black, 80));
var plotConfig = [
  { id: "plot0", title: "ATR (28)", color: ATR_COL, lineWidth: 1, style: "area" },
  { id: "plot1", title: "High-Low Range MA (28)", color: RANGE_COL, lineWidth: 1, style: "area" }
];
var metadata = {
  title: "Trend Volatility Index (TVI)",
  shortTitle: "Trend Volatility Index (TVI)",
  overlay: false
};
var gt = (a, b) => a - b > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const up = "#009076";
  const down = "#F8213D";
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        sma1: new WindowSma(10),
        sma4: new WindowSma(20),
        sma6: new WindowSma(40),
        sma9: new WindowSma(70),
        atr: taStep.atr(cfg.atrLen),
        hlRange: new WindowSma(cfg.rangeLen),
        tvi: [],
        plots: [[], []],
        candles: [],
        steps: [],
        vars: { haOp: NaN, haCl: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.sma1, s.sma4, s.sma6, s.sma9, s.atr, s.hlRange];
      s.lists = [s.candles];
      s.series = [s.tvi, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const src = value(b);
      const sma1 = s.sma1.step(src);
      const sma4 = s.sma4.step(src);
      const sma6 = s.sma6.step(src);
      const sma9 = s.sma9.step(src);
      const atr = s.atr.step(b.high, b.low, b.close);
      const hlRange = s.hlRange.step(b.high - b.low);
      const d = [sma1 - sma4, sma1 - sma6, sma1 - sma9, sma4 - sma6, sma4 - sma9, sma6 - sma9];
      const cl = d.reduce((acc, x) => acc + Math.abs(Math.pow(x, 1)), 0) / 6;
      s.tvi[i] = cl;
      const lowerTVI = Math.floor(cl / cfg.tickStep) * cfg.tickStep;
      const upperTVI = Math.ceil(cl / cfg.tickStep) * cfg.tickStep;
      const op = i > 0 ? s.tvi[i - 1] : NaN;
      const hi = Math.max(op, upperTVI, cl);
      const lo = Math.min(op, lowerTVI, cl);
      if (isNaN(v.haOp)) {
        v.haCl = (op + hi + lo + cl) / 4;
        v.haOp = (op + cl) / 2;
      } else {
        v.haOp = (v.haOp + v.haCl) / 2;
        v.haCl = (op + hi + lo + cl) / 4;
      }
      const haOp = v.haOp;
      const haCl = v.haCl;
      const haHi = Math.max(hi, haOp, haCl);
      const haLo = Math.min(lo, haOp, haCl);
      const candle = cfg.mode === "Candle" ? [op, hi, lo, cl] : [haOp, haHi, haLo, haCl];
      const col = cfg.colorMode === "Candle" ? gt(cl, op) ? up : down : gt(haCl, haOp) ? up : down;
      if (candle.every((x) => !isNaN(x))) {
        const [o, h, l, c] = candle;
        s.candles.push({ time: b.time, open: o, high: h, low: l, close: c, color: col, wickColor: col, borderColor: col });
      }
      s.plots[0][i] = { time: b.time, value: atr, color: ATR_COL };
      s.plots[1][i] = { time: b.time, value: hlRange, color: RANGE_COL };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice() },
        markers: [],
        plotCandles: { tviCandles: s.candles.slice() }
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
var TrendVolatilityIndex = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TrendVolatilityIndex,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
