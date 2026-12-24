import {
  chartTimeframe,
  hasCalendar,
  periodChanges
} from "./chunk-CWB3MYXU.js";
import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/zero-lag-hma-trend-suite.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 21,
  source: "close",
  atrLength: 14,
  signalMultiplier: 1.5,
  showBuySellSignals: false,
  showReversalSignals: false,
  showVWAP: false,
  slopeIndex: 1
};
var inputConfig = [
  { id: "length", type: "int", title: "HMA Length", defval: 21, min: 1 },
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "atrLength", type: "int", title: "ATR Length", defval: 14, min: 1 },
  { id: "signalMultiplier", type: "float", title: "Signal Multiplier", defval: 1.5, min: 0.1 },
  { id: "showBuySellSignals", type: "bool", title: "Show Buy/Sell Signals", defval: false },
  { id: "showReversalSignals", type: "bool", title: "Show Reversal Signals", defval: false },
  { id: "showVWAP", type: "bool", title: "Show Bull/Bear VWAP Ribbon", defval: false },
  { id: "slopeIndex", type: "int", title: "Slope Index Coloring", defval: 1 }
];
var HMA_LINES = [[2, 0], [3, 20], [4, 40], [5, 60], [7, 80], [10, 85], [14, 90], [16, 95], [20, 97]];
var plotConfig = [
  ...HMA_LINES.map(([w], k) => ({ id: `plot${k}`, title: "Zero Lag HMA", color: "#5CF0D7", lineWidth: w })),
  { id: "plot9", title: "Bullish VWAP", color: String(color.new("#5CF3DA", 70)), lineWidth: 20, style: "linebr" },
  { id: "plot10", title: "Bullish VWAP", color: String(color.new("#5CF3DA", 80)), lineWidth: 60, style: "linebr" },
  { id: "plot11", title: "Bearish VWAP", color: String(color.new("#B029C0", 70)), lineWidth: 20, style: "linebr" },
  { id: "plot12", title: "Bearish VWAP", color: String(color.new("#B029C0", 80)), lineWidth: 60, style: "linebr" }
];
var metadata = {
  title: "Zero Lag HMA Trend Suite",
  shortTitle: "ZL HMA Trend Suite",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
var DAY_MS = 864e5;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length, atrLength, signalMultiplier, showBuySellSignals, showReversalSignals, showVWAP, slopeIndex } = cfg;
  const value = barSource(cfg.source);
  const halfLength = Math.ceil(length / 2);
  const sqrtLength = Math.round(Math.sqrt(length));
  let calChart = {};
  let ms = false;
  const newDay = (bars, i) => {
    if (i === 0)
      return true;
    if (hasCalendar(calChart))
      return periodChanges([bars[i - 1], bars[i]], "1D", calChart)[1];
    const day = (t) => Math.floor((ms ? t : t * 1e3) / DAY_MS);
    return day(bars[i].time) !== day(bars[i - 1].time);
  };
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    // the day changes read the chart timeframe of the bar gaps (or the context) and the time unit of the first bar
    key: (bars, chart) => showVWAP ? `${chartTimeframe(bars, chart)}|${bars.length > 0 && bars[0].time >= 1e12}` : "",
    init(bars, chart) {
      ms = bars.length > 0 && bars[0].time >= 1e12;
      const tfName = chartTimeframe(bars, chart);
      calChart = tfName === "" || chart.timeframe ? chart : { ...chart, timeframe: tfName };
      const s = {
        wma1: taStep.wma(),
        wma2: taStep.wma(),
        wma3: taStep.wma(),
        atr: taStep.atr(atrLength),
        source: [],
        hma: [],
        lower: [],
        upper: [],
        isBullish: [],
        isBearish: [],
        plots: Array.from({ length: 13 }, () => []),
        barColors: [],
        markers: [],
        flags: Array.from({ length: 6 }, () => []),
        times: Array.from({ length: 6 }, () => []),
        steps: [],
        vars: { sumPV: NaN, sumV: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.wma1, s.wma2, s.wma3, s.atr];
      s.lists = [s.markers, ...s.times];
      s.series = [s.source, s.hma, s.lower, s.upper, s.isBullish, s.isBearish, ...s.plots, s.barColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const src = value(b);
      s.source[i] = src;
      const wma1 = s.wma1.step(src, halfLength);
      const wma2 = s.wma2.step(src, length);
      const hma = s.wma3.step(2 * wma1 - wma2, sqrtLength);
      s.hma[i] = hma;
      const hmaBack = i >= slopeIndex ? s.hma[i - slopeIndex] : NaN;
      const slopeColor = gt(hma, hmaBack) ? "#5CF0D7" : "#B32AC3";
      HMA_LINES.forEach(([, transp], k) => {
        s.plots[k][i] = { time: t, value: hma, color: String(color.new(slopeColor, transp)) };
      });
      s.barColors[i] = { time: t, color: slopeColor };
      const atr = s.atr.step(b.high, b.low, b.close);
      const lower = hma - signalMultiplier * atr;
      const upper = hma + signalMultiplier * atr;
      s.lower[i] = lower;
      s.upper[i] = upper;
      const ps = i > 0 ? s.source[i - 1] : NaN;
      const pl = i > 0 ? s.lower[i - 1] : NaN;
      const pu = i > 0 ? s.upper[i - 1] : NaN;
      const buy = i > 0 && src < lower && ps >= pl;
      const sell = i > 0 && src > upper && ps <= pu;
      const revUp = i > 0 && src > lower && ps <= pl;
      const revDown = i > 0 && src < upper && ps >= pu;
      const isBullish = gt(hma, hmaBack);
      const isBearish = lt(hma, hmaBack);
      s.isBullish[i] = isBullish;
      s.isBearish[i] = isBearish;
      const bullStart = isBullish && !(i > 0 && s.isBullish[i - 1]);
      const bearStart = isBearish && !(i > 0 && s.isBearish[i - 1]);
      if (showBuySellSignals && buy) {
        s.markers.push({ time: t, position: "belowBar", shape: "labelUp", color: "#40a998", text: "\u{1D4E4}\u{1D4F9}", textColor: "#FFFFFF" });
      }
      if (showBuySellSignals && sell) {
        s.markers.push({ time: t, position: "aboveBar", shape: "labelDown", color: String(color.new("#B32AC3", 0)), text: "\u{1D4D3}\u{1D4F8}\u{1D500}\u{1D4F7}", textColor: "#FFFFFF" });
      }
      if (showReversalSignals && revUp) {
        s.markers.push({ time: t, position: "belowBar", shape: "circle", color: String(color.new("#58EDD4C3", 0)), text: "B", textColor: "#FFFFFF", size: "small" });
      }
      if (showReversalSignals && revDown) {
        s.markers.push({ time: t, position: "aboveBar", shape: "circle", color: String(color.new("#B129C0C3", 0)), text: "B", textColor: "#FFFFFF", size: "small" });
      }
      const flags = [buy, sell, revUp, revDown, bullStart, bearStart];
      for (let k = 0; k < 6; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(t);
      }
      let vwap = NaN;
      if (showVWAP) {
        const v = s.vars;
        const hlc3 = (b.high + b.low + b.close) / 3;
        const vol = b.volume ?? NaN;
        if (newDay(bars, i)) {
          v.sumPV = hlc3 * vol;
          v.sumV = vol;
        } else {
          v.sumPV += hlc3 * vol;
          v.sumV += vol;
        }
        vwap = v.sumV === 0 ? NaN : v.sumPV / v.sumV;
      }
      const bullish = showVWAP && gt(hma, vwap);
      const bearish = showVWAP && gt(vwap, hma);
      s.plots[9][i] = { time: t, value: showVWAP && bullish ? vwap : NaN, color: String(color.new("#5CF3DAEB", 70)) };
      s.plots[10][i] = { time: t, value: showVWAP && bullish ? vwap : NaN, color: String(color.new("#5CF3DAEB", 80)) };
      s.plots[11][i] = { time: t, value: showVWAP && bearish ? vwap : NaN, color: String(color.new("#B029C0EB", 70)) };
      s.plots[12][i] = { time: t, value: showVWAP && bearish ? vwap : NaN, color: String(color.new("#B029C0EB", 80)) };
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
  { id: "alert0", title: "Buy Signal", message: "Buy Signal: Price crossed below Zero Lag HMA minus ATR threshold." },
  { id: "alert1", title: "Sell Signal", message: "Sell Signal: Price crossed above Zero Lag HMA plus ATR threshold." },
  { id: "alert2", title: "Reversal Up Signal", message: "Reversal Up Signal: Price crossed above Zero Lag HMA minus ATR threshold." },
  { id: "alert3", title: "Reversal Down Signal", message: "Reversal Down Signal: Price crossed below Zero Lag HMA plus ATR threshold." },
  { id: "alert4", title: "Bullish Trend Start", message: "Trend Shift: Bullish trend started." },
  { id: "alert5", title: "Bearish Trend Start", message: "Trend Shift: Bearish trend started." }
];
var ZeroLagHMATrendSuite = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  ZeroLagHMATrendSuite,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
