import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/chakra-riss-engulfing-candlestick-strategy.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  len: 8,
  len1: 50,
  len2: 50
};
var inputConfig = [
  { id: "len", type: "int", title: "Length", defval: 8, min: 1 },
  { id: "len1", type: "int", title: "UpLevel", defval: 50 },
  { id: "len2", type: "int", title: "DownLevel", defval: 50 }
];
var plotConfig = [
  { id: "plot0", title: "MA", color: color.black, lineWidth: 3 },
  { id: "plot1", title: "Stop Loss (Long)", color: color.red, lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "Take Profit (Long)", color: color.green, lineWidth: 1, style: "linebr" },
  { id: "plot3", title: "Stop Loss (Short)", color: color.green, lineWidth: 1, style: "linebr" },
  { id: "plot4", title: "Take Profit (Short)", color: color.red, lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "CHAKRA RISS ENGULFING CANDLESTICK STRATEGY",
  shortTitle: "CHAKRA RISS",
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
      const up = taStep.rma(cfg.len);
      const down = taStep.rma(cfg.len);
      const sma = new WindowSma(50);
      const s = {
        up,
        down,
        sma,
        rsi: [],
        plots: [[], [], [], [], []],
        markers: [],
        barColors: [],
        steps: [up, down, sma],
        vars: { entryPrice: NaN, inTrade: false },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.barColors];
      s.series = [s.rsi, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const d = i > 0 ? b.close - bars[i - 1].close : NaN;
      const u = s.up.step(isNaN(d) ? NaN : Math.max(d, 0));
      const dn = s.down.step(isNaN(d) ? NaN : -Math.min(d, 0));
      const rsi = 100 - 100 / (1 + u / dn);
      s.rsi[i] = rsi;
      const out = s.sma.step(b.close);
      const isGreen = gt(rsi, cfg.len1);
      const isRed = lt(rsi, cfg.len2);
      if (isGreen)
        s.barColors.push({ time: b.time, color: color.green });
      else if (isRed)
        s.barColors.push({ time: b.time, color: color.red });
      const prevRsi = i > 0 ? s.rsi[i - 1] : NaN;
      const buySignal = isGreen && le(prevRsi, cfg.len1) && gt(b.close, out);
      const sellSignal = isRed && ge(prevRsi, cfg.len2) && lt(b.close, out);
      if (buySignal) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "labelUp",
          color: color.green,
          text: "BUY",
          textColor: "#2962FF",
          size: "auto"
        });
      }
      if (sellSignal) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "SELL",
          textColor: "#2962FF",
          size: "auto"
        });
      }
      const longStopLoss = i > 0 ? bars[i - 1].low : NaN;
      const longTakeProfit = v.entryPrice * 1.03;
      const shortStopLoss = i > 0 ? bars[i - 1].high : NaN;
      const shortTakeProfit = v.entryPrice * 0.97;
      if (buySignal && !v.inTrade) {
        v.entryPrice = b.close;
        v.inTrade = true;
      }
      if (sellSignal && !v.inTrade) {
        v.entryPrice = b.close;
        v.inTrade = true;
      }
      const longExit = le(b.close, longStopLoss) || ge(b.close, longTakeProfit);
      const shortExit = ge(b.close, shortStopLoss) || le(b.close, shortTakeProfit);
      if (longExit || shortExit)
        v.inTrade = false;
      const show = v.inTrade && !isNaN(v.entryPrice);
      const [p0, p1, p2, p3, p4] = s.plots;
      p0[i] = { time: b.time, value: out, color: color.black };
      p1[i] = { time: b.time, value: show ? longStopLoss : NaN, color: color.red };
      p2[i] = { time: b.time, value: show ? longTakeProfit : NaN, color: color.green };
      p3[i] = { time: b.time, value: show ? shortStopLoss : NaN, color: color.green };
      p4[i] = { time: b.time, value: show ? shortTakeProfit : NaN, color: color.red };
    },
    result(s) {
      const [plot0, plot1, plot2, plot3, plot4] = s.plots.map((p) => p.slice());
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0, plot1, plot2, plot3, plot4 },
        markers: s.markers.slice(),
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
var ChakraRissEngulfingCandlestickStrategy = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ChakraRissEngulfingCandlestickStrategy,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
