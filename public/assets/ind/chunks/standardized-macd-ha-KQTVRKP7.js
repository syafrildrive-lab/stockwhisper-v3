import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/standardized-macd-ha.ts
import { taStep, color } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  src: "close",
  fast: 12,
  slow: 26,
  signalSrc: "close",
  signalLength: 9,
  reversionThreshold: 100,
  barColoring: "None",
  hollow: true
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "fast", type: "int", title: "Fast Length", defval: 12, min: 1 },
  { id: "slow", type: "int", title: "Slow Length", defval: 26, min: 1 },
  { id: "signalSrc", type: "string", title: "Signal Source", defval: "close", options: ["open", "high", "low", "close", "hl2", "hlc3", "ohlc4", "hlcc4"] },
  { id: "signalLength", type: "int", title: "Signal Length", defval: 9, min: 1 },
  { id: "reversionThreshold", type: "float", title: "Reversion Threshold", defval: 100, min: 0, step: 10 },
  { id: "barColoring", type: "string", title: "Bar Coloring", defval: "None", options: ["None", "MidLine", "Candles", "Sig Cross", "Extremities", "Reversions"] },
  { id: "hollow", type: "bool", title: "Hollow Candles", defval: true }
];
var plotConfig = [
  { id: "signal", title: "Signal", color: "#787B86", lineWidth: 1 },
  { id: "histogram", title: "Histogram", color: "#8ac3f5", lineWidth: 1, style: "columns" }
];
var plotCandleConfig = [
  { id: "candle0", title: "HA MACD Candle" }
];
var metadata = {
  title: "Standardized MACD HA",
  shortTitle: "SMACDHA",
  overlay: false
};
var pick = (o, h, l, c, which) => {
  switch (which) {
    case "open":
      return o;
    case "high":
      return h;
    case "low":
      return l;
    case "oc2":
      return (o + c) / 2;
    case "hl2":
      return (h + l) / 2;
    case "hlc3":
      return (h + l + c) / 3;
    case "ohlc4":
      return (o + h + l + c) / 4;
    case "hlcc4":
      return (h + l + c + c) / 4;
    default:
      return c;
  }
};
function study(inputs) {
  const { src, fast, slow, signalSrc, signalLength, reversionThreshold, barColoring, hollow } = { ...defaultInputs, ...inputs };
  const upColor = "#00bcd4";
  const downColor = "#fc1f1f";
  const histColors = ["#8ac3f5", "#ffa7b6"].map((c) => [String(color.new(c, 20)), String(color.new(c, 30))]);
  return {
    fullRunReason: () => isBarSource(src) || src === "oc2" ? null : "source of another study",
    init(_bars, chart) {
      const s = {
        emaFast: taStep.ema(fast),
        emaSlow: taStep.ema(slow),
        emaRange: taStep.ema(slow),
        emaSignal: taStep.ema(signalLength),
        neutralBar: barColoring !== "None" ? String(color.new(foregroundColorOf(chart), 25)) : "",
        macd: [],
        haOpen: [],
        haClose: [],
        signal: [],
        hist: [],
        candles: [],
        signalPlot: [],
        histPlot: [],
        markers: [],
        barColors: [],
        alertCalls: [],
        flags: Array.from({ length: 8 }, () => []),
        times: Array.from({ length: 8 }, () => []),
        steps: [],
        vars: { prevOpen: NaN, lastOc2: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.emaFast, s.emaSlow, s.emaRange, s.emaSignal];
      s.lists = [s.markers, s.barColors, s.alertCalls, ...s.times];
      s.series = [s.macd, s.haOpen, s.haClose, s.signal, s.hist, s.candles, s.signalPlot, s.histPlot, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = s.vars;
      const x = pick(b.open, b.high, b.low, b.close, src);
      const f = s.emaFast.step(x);
      const sl = s.emaSlow.step(x);
      const r = s.emaRange.step(b.high - b.low);
      const mv = (f - sl) / r * 100;
      const m = Number.isFinite(mv) ? mv : NaN;
      s.macd[i] = m;
      const m1 = i > 0 ? s.macd[i - 1] : NaN;
      const zo = m1, zh = Math.max(m, m1), zl = Math.min(m, m1), zc = m;
      const c = (zo + zh + zl + zc) / 4;
      const prevOpen = v.prevOpen;
      let o;
      if (!Number.isFinite(prevOpen)) {
        o = (zo + zc) / 2;
        v.lastOc2 = NaN;
      } else {
        o = Number.isFinite(v.lastOc2) ? v.lastOc2 : 0;
        v.lastOc2 = (prevOpen + c) / 2;
      }
      const haOpen = Number.isFinite(o) ? o : NaN;
      const haHigh = Math.max(zh, Math.max(prevOpen, c));
      const haLow = Math.min(zl, Math.min(prevOpen, c));
      const haClose = Number.isFinite(c) ? c : NaN;
      v.prevOpen = haOpen;
      s.haOpen[i] = haOpen;
      s.haClose[i] = haClose;
      const signal = s.emaSignal.step(pick(haOpen, haHigh, haLow, haClose, signalSrc));
      const hist = haClose - signal;
      s.signal[i] = signal;
      s.hist[i] = hist;
      if (![haOpen, haHigh, haLow, haClose].every(Number.isFinite)) {
        s.candles[i] = { time, open: NaN, high: NaN, low: NaN, close: NaN };
      } else {
        const col = haClose > haOpen ? upColor : haClose < haOpen ? downColor : "transparent";
        s.candles[i] = {
          time,
          open: haOpen,
          high: haHigh,
          low: haLow,
          close: haClose,
          color: hollow && haClose > haOpen ? "transparent" : col,
          borderColor: col,
          wickColor: col
        };
      }
      s.signalPlot[i] = { time: b.time, value: Number.isFinite(signal) ? signal : NaN };
      const rising = i > 0 && hist > s.hist[i - 1];
      s.histPlot[i] = { time: b.time, value: Number.isFinite(hist) ? hist : NaN, color: histColors[hist > 0 ? 0 : 1][rising ? 0 : 1] };
      const pc = i > 0 ? s.haClose[i - 1] : NaN;
      const po = i > 0 ? s.haOpen[i - 1] : NaN;
      const under = haClose < haOpen && pc >= po;
      const over = haClose > haOpen && pc <= po;
      const obSignal = under && haHigh > reversionThreshold;
      const osSignal = over && haLow < -reversionThreshold;
      if (obSignal) {
        s.markers.push({ id: "shape0", time, position: "atPriceMiddle", price: haHigh + 40, shape: "triangleDown", color: downColor, size: "tiny" });
      }
      if (osSignal) {
        s.markers.push({ id: "shape1", time, position: "atPriceMiddle", price: haLow - 40, shape: "triangleUp", color: upColor, size: "tiny" });
      }
      if (barColoring !== "None") {
        const neutralBar = s.neutralBar;
        let col;
        switch (barColoring) {
          case "MidLine":
            col = haClose > 0 ? upColor : downColor;
            break;
          case "Candles":
            col = haClose > haOpen ? upColor : downColor;
            break;
          case "Sig Cross":
            col = signal > haClose ? downColor : upColor;
            break;
          case "Extremities":
            col = haClose > reversionThreshold ? downColor : haClose < -reversionThreshold ? upColor : neutralBar;
            break;
          case "Reversions":
            col = osSignal ? downColor : obSignal ? upColor : neutralBar;
            break;
          default:
            col = null;
        }
        if (col !== null)
          s.barColors.push({ id: "barcolor0", time, color: col });
      }
      const ps = i > 0 ? s.signal[i - 1] : NaN;
      const fl = s.flags;
      fl[0][i] = under && haHigh > reversionThreshold;
      fl[1][i] = over && haLow < -reversionThreshold;
      fl[2][i] = haClose > 0 && pc <= 0;
      fl[3][i] = haClose < 0 && pc >= 0;
      fl[4][i] = under && !(haHigh > reversionThreshold);
      fl[5][i] = over && !(haLow < -reversionThreshold);
      fl[6][i] = haClose > signal && pc <= ps;
      fl[7][i] = haClose < signal && pc >= ps;
      let first = -1;
      for (let k = 0; k < 8; k++) {
        if (fl[k][i]) {
          s.times[k].push(time);
          if (first < 0)
            first = k;
        }
      }
      if (first >= 0)
        s.alertCalls.push({ time, message: alertConditions[first].message, freq: "once_per_bar_close" });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { signal: s.signalPlot.slice(), histogram: s.histPlot.slice() },
        plotCandles: { candle0: s.candles.slice() },
        hlines: [
          { value: 0, options: { color: "#787B86", linestyle: "dashed", title: "Zero" } }
        ],
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1])),
        alertCalls: s.alertCalls.slice()
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var alertConditions = [
  { id: "alert0", title: "Overbought", message: "OB Signal" },
  { id: "alert1", title: "Oversold  ", message: "OS Signal" },
  { id: "alert2", title: "Midline Crossover ", message: "Bullish Trend" },
  { id: "alert3", title: "Midline Crossunder", message: "Bearish Trend" },
  { id: "alert4", title: "Positive Heikin-Ashi", message: "Heikin-Ashi Uptrend  " },
  { id: "alert5", title: "Negative Heikin-Ashi", message: "Heikin-Ashi Downtrend" },
  { id: "alert6", title: "MACD Bull Cross", message: "MACD Bullish Cross" },
  { id: "alert7", title: "MACD Bear Cross", message: "MACD Bearish Cross" }
];
var StandardizedMacdHA = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, plotCandleConfig, alertConditions, hasAlertFunction };
export {
  StandardizedMacdHA,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
