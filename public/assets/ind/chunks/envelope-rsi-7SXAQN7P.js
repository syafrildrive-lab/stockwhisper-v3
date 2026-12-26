import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/envelope-rsi.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  envelopeLen: 8,
  envelopePct: 0.22,
  exponential: false,
  rsiLen: 8,
  overboughtRSI: 80,
  oversoldRSI: 25,
  tpPercent: 0.15,
  slPercent: 0.15
};
var inputConfig = [
  { id: "envelopeLen", type: "int", title: "Envelope Length", defval: 8, min: 1 },
  { id: "envelopePct", type: "float", title: "Envelope Percent", defval: 0.22, min: 0.01, step: 0.01 },
  { id: "exponential", type: "bool", title: "Exponential", defval: false },
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 8, min: 1 },
  { id: "overboughtRSI", type: "float", title: "RSI Overbought", defval: 80, min: 50, max: 100 },
  { id: "oversoldRSI", type: "float", title: "RSI Oversold", defval: 25, min: 0, max: 50 },
  { id: "tpPercent", type: "float", title: "TP %", defval: 0.15, min: 0.01, step: 0.01 },
  { id: "slPercent", type: "float", title: "SL %", defval: 0.15, min: 0.01, step: 0.01 }
];
var plotConfig = [
  { id: "basis", title: "Basis", color: "#ED7300", lineWidth: 1 },
  { id: "upper", title: "Upper", color: "#FF2424", lineWidth: 1 },
  { id: "lower", title: "Lower", color: "#24FF24", lineWidth: 1 },
  { id: "sellSig", title: "Sell Signal", color: "transparent", lineWidth: 0 },
  { id: "buySig", title: "Buy Signal", color: "transparent", lineWidth: 0 },
  { id: "tpSig", title: "TP", color: "transparent", lineWidth: 0 },
  { id: "slSig", title: "SL", color: "transparent", lineWidth: 0 }
];
var metadata = {
  title: "Envelope RSI",
  shortTitle: "EnvRSI",
  overlay: true
};
function cross(prevA, curA, prevB, curB) {
  return prevA <= prevB && curA > curB || prevA >= prevB && curA < curB;
}
var tpFillColor = "rgba(29, 188, 96, 0.70)";
var slFillColor = "rgba(247, 74, 88, 0.70)";
var transparentColor = "rgba(0, 0, 0, 0)";
function study(inputs) {
  const { envelopeLen, envelopePct, exponential, rsiLen, overboughtRSI, oversoldRSI, tpPercent, slPercent } = { ...defaultInputs, ...inputs };
  const k = envelopePct / 100;
  const warmup = envelopeLen;
  return {
    init() {
      const basis = exponential ? taStep.ema(envelopeLen) : new WindowSma(envelopeLen);
      const rsi = taStep.rsi(rsiLen);
      const s = {
        basis,
        rsi,
        upperArr: [],
        lowerArr: [],
        crossBuyArr: [],
        crossSellArr: [],
        basisPlot: [],
        upperPlot: [],
        lowerPlot: [],
        sellSigPlot: [],
        buySigPlot: [],
        tpSigPlot: [],
        slSigPlot: [],
        sellSigFillColors: [],
        buySigFillColors: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [basis, rsi],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [
        s.upperArr,
        s.lowerArr,
        s.crossBuyArr,
        s.crossSellArr,
        s.basisPlot,
        s.upperPlot,
        s.lowerPlot,
        s.sellSigPlot,
        s.buySigPlot,
        s.tpSigPlot,
        s.slSigPlot,
        s.sellSigFillColors,
        s.buySigFillColors,
        ...s.flags
      ];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const time = bar.time;
      const hl2 = (bar.high + bar.low) / 2;
      const b = s.basis.step(hl2);
      const rsiVal = s.rsi.step(hl2);
      let curUpper = NaN;
      let curLower = NaN;
      if (b != null) {
        curUpper = b * (1 + k);
        curLower = b * (1 - k);
      }
      s.upperArr[i] = curUpper;
      s.lowerArr[i] = curLower;
      let crossBuy = false;
      let crossSell = false;
      let condBuy = false;
      let condSell = false;
      if (i >= 1) {
        const prev = bars[i - 1];
        const curClose = bar.close;
        const prevClose = prev.close;
        const prevUpper = s.upperArr[i - 1];
        const prevLower = s.lowerArr[i - 1];
        crossBuy = prevClose <= prevLower && curClose > curLower;
        crossSell = prevClose >= prevUpper && curClose < curUpper;
        if (rsiVal != null) {
          const lo = bar.low, prevLo = prev.low;
          const hi = bar.high, prevHi = prev.high;
          const op = bar.open, prevOp = prev.open;
          if (rsiVal < oversoldRSI) {
            condBuy = cross(prevLo, lo, prevLower, curLower) || cross(prevClose, curClose, prevLower, curLower) || cross(prevHi, hi, prevLower, curLower) || cross(prevOp, op, prevLower, curLower);
          }
          if (rsiVal > overboughtRSI) {
            condSell = cross(prevLo, lo, prevUpper, curUpper) || cross(prevClose, curClose, prevUpper, curUpper) || cross(prevHi, hi, prevUpper, curUpper) || cross(prevOp, op, prevUpper, curUpper);
          }
        }
      }
      s.crossBuyArr[i] = crossBuy;
      s.crossSellArr[i] = crossSell;
      s.basisPlot[i] = { time, value: b == null || i < warmup ? NaN : b };
      s.upperPlot[i] = { time, value: i < warmup || isNaN(curUpper) ? NaN : curUpper };
      s.lowerPlot[i] = { time, value: i < warmup || isNaN(curLower) ? NaN : curLower };
      const ohlc4 = (bar.open + bar.high + bar.low + bar.close) / 4;
      s.sellSigPlot[i] = { time, value: crossSell ? bar.high : NaN };
      s.buySigPlot[i] = { time, value: crossBuy ? ohlc4 : NaN };
      let tp = NaN;
      let sl = NaN;
      if (condSell) {
        tp = ohlc4 - ohlc4 * (tpPercent / 100);
        sl = ohlc4 + ohlc4 * (slPercent / 100);
      } else if (condBuy) {
        tp = ohlc4 + ohlc4 * (tpPercent / 100);
        sl = ohlc4 - ohlc4 * (slPercent / 100);
      }
      s.tpSigPlot[i] = { time, value: tp };
      s.slSigPlot[i] = { time, value: sl };
      if (i >= warmup) {
        if (crossSell && condSell) {
          s.markers.push({ time, position: "aboveBar", shape: "labelDown", color: "#FF0000", text: "Sell" });
        }
        if (crossBuy && condBuy) {
          s.markers.push({ time, position: "belowBar", shape: "labelUp", color: "#00FF00", text: "Buy" });
        }
      }
      const recentSignal = i >= 1 && s.crossSellArr[i - 1] || i >= 2 && s.crossSellArr[i - 2] || i >= 1 && s.crossBuyArr[i - 1] || i >= 2 && s.crossBuyArr[i - 2];
      s.sellSigFillColors[i] = recentSignal ? tpFillColor : transparentColor;
      s.buySigFillColors[i] = recentSignal ? slFillColor : transparentColor;
      const flags = [crossBuy && condBuy, crossSell && condSell];
      for (let j = 0; j < 2; j++) {
        s.flags[j][i] = flags[j];
        if (flags[j])
          s.times[j].push(time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          "basis": s.basisPlot.slice(),
          "upper": s.upperPlot.slice(),
          "lower": s.lowerPlot.slice(),
          "sellSig": s.sellSigPlot.slice(),
          "buySig": s.buySigPlot.slice(),
          "tpSig": s.tpSigPlot.slice(),
          "slSig": s.slSigPlot.slice()
        },
        fills: [
          // fill(u, l) - envelope background
          { plot1: "upper", plot2: "lower", options: { color: "rgba(33, 150, 243, 0.05)" } },
          // fill(sell_sig, tp_sig, tpColor) and fill(buy_sig, tp_sig, tpColor)
          { plot1: "sellSig", plot2: "tpSig", options: { color: tpFillColor }, colors: s.sellSigFillColors.slice() },
          { plot1: "buySig", plot2: "tpSig", options: { color: tpFillColor }, colors: s.buySigFillColors.slice() },
          // fill(buy_sig, sl_sig, slColor) and fill(sell_sig, sl_sig, slColor)
          { plot1: "buySig", plot2: "slSig", options: { color: slFillColor }, colors: s.buySigFillColors.slice() },
          { plot1: "sellSig", plot2: "slSig", options: { color: slFillColor }, colors: s.sellSigFillColors.slice() }
        ],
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
  { id: "alert0", title: "Envelope RSI Buy signal!", message: "Buy signal" },
  { id: "alert1", title: "Envelope RSI Sell signal!", message: "Sell signal" }
];
var EnvelopeRSI = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  EnvelopeRSI,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
