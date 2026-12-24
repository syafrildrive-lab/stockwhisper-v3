import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volatility-adaptive-filtered-trend.ts
import { taStep, color } from "oakscriptjs";
var LONG_COLOR = String(color.rgb(57, 255, 20));
var SHORT_COLOR = String(color.rgb(138, 43, 226));
var defaultInputs = {
  src: "hlc3",
  volLength: 15,
  normalLength: 30,
  minSC: 0.084,
  maxSC: 0.33,
  emaLength: 5,
  ehlersLength: 9,
  ehlersMomentum: 2,
  bandVolLength: 22,
  upperMult: 2,
  lowerMult: 2,
  showBands: true,
  showFill: true,
  showSignals: true,
  colorBars: true,
  longColor: LONG_COLOR,
  shortColor: SHORT_COLOR
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "hlc3" },
  { id: "volLength", type: "int", title: "Volatility Length", defval: 15, min: 2 },
  { id: "normalLength", type: "int", title: "Normalization Length", defval: 30, min: 5 },
  { id: "minSC", type: "float", title: "Minimum Smoothing", defval: 0.084, min: 1e-3, max: 1, step: 1e-3 },
  { id: "maxSC", type: "float", title: "Maximum Smoothing", defval: 0.33, min: 1e-3, max: 1, step: 1e-3 },
  { id: "emaLength", type: "int", title: "EMA Smoothing", defval: 5, min: 1 },
  { id: "ehlersLength", type: "int", title: "Filter Length", defval: 9, min: 2 },
  { id: "ehlersMomentum", type: "int", title: "Momentum Length", defval: 2, min: 1 },
  { id: "bandVolLength", type: "int", title: "Volatility Length", defval: 22, min: 2 },
  { id: "upperMult", type: "float", title: "Upper Multiplier", defval: 2, min: 0.1, step: 0.1 },
  { id: "lowerMult", type: "float", title: "Lower Multiplier", defval: 2, min: 0.1, step: 0.1 },
  { id: "showBands", type: "bool", title: "Show Bands", defval: true },
  { id: "showFill", type: "bool", title: "Show Fill", defval: true },
  { id: "showSignals", type: "bool", title: "Show Signals", defval: true },
  { id: "colorBars", type: "bool", title: "Color Bars", defval: true },
  { id: "longColor", type: "color", title: "Bullish Color", defval: LONG_COLOR },
  { id: "shortColor", type: "color", title: "Bearish Color", defval: SHORT_COLOR }
];
var plotConfig = [
  { id: "plot0", title: "Filtered Adaptive Trend", color: LONG_COLOR, lineWidth: 2 },
  { id: "plot1", title: "Upper Volatility Band", color: String(color.new(LONG_COLOR, 35)), lineWidth: 1 },
  { id: "plot2", title: "Lower Volatility Band", color: String(color.new(SHORT_COLOR, 35)), lineWidth: 1 }
];
var metadata = {
  title: "Volatility Adaptive Filtered Trend",
  shortTitle: "Volatility Adaptive Filtered Trend",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const upperCol = String(color.new(cfg.longColor, 35));
  const lowerCol = String(color.new(cfg.shortColor, 35));
  const longFill = String(color.new(cfg.longColor, 90));
  const shortFill = String(color.new(cfg.shortColor, 90));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        atr: taStep.atr(cfg.volLength),
        atrBaseline: taStep.sma(),
        changeBaseline: taStep.sma(),
        emaTrend: taStep.ema(cfg.emaLength),
        fallback: taStep.sma(),
        sd: taStep.stdev(),
        src: [],
        ema: [],
        sdArr: [],
        sq: [],
        plots: [[], [], []],
        fill: [],
        flags: [[], []],
        times: [[], []],
        markers: [],
        barColors: [],
        steps: [],
        vars: { adaptiveTrend: NaN, SQ: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.atr, s.atrBaseline, s.changeBaseline, s.emaTrend, s.fallback, s.sd];
      s.lists = [s.markers, s.barColors, ...s.times];
      s.series = [s.src, s.ema, s.sdArr, s.sq, ...s.plots, s.fill, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = s.vars;
      const src = value(b);
      s.src[i] = src;
      const atr = s.atr.step(b.high, b.low, b.close);
      const netChange = i - cfg.volLength >= 0 ? Math.abs(src - s.src[i - cfg.volLength]) : NaN;
      const atrBaseline = s.atrBaseline.step(atr, cfg.normalLength);
      const changeBaseline = s.changeBaseline.step(netChange, cfg.normalLength);
      const atrFactor = ne(atrBaseline, 0) ? atr / atrBaseline : 1;
      const changeFactor = ne(changeBaseline, 0) ? netChange / changeBaseline : 1;
      const combined = (atrFactor + changeFactor) * 0.5;
      const normalized = Math.max(0, Math.min(1, combined / 2));
      const sc = cfg.minSC + (cfg.maxSC - cfg.minSC) * normalized;
      const prev = v.adaptiveTrend;
      const adaptiveTrend = isNaN(prev) ? src : prev + sc * (src - prev);
      v.adaptiveTrend = adaptiveTrend;
      const emaTrend = s.emaTrend.step(adaptiveTrend);
      s.ema[i] = emaTrend;
      const fallback = s.fallback.step(emaTrend, cfg.ehlersLength);
      let num = 0;
      let sum = 0;
      for (let k = 0; k < cfg.ehlersLength; k++) {
        const cur = i - k >= 0 ? s.ema[i - k] : NaN;
        const ref = i - k - cfg.ehlersMomentum >= 0 ? s.ema[i - k - cfg.ehlersMomentum] : NaN;
        if (!isNaN(cur) && !isNaN(ref)) {
          const coef = Math.abs(cur - ref);
          num += coef * cur;
          sum += coef;
        }
      }
      const trendMA = gt(sum, 0) ? num / sum : fallback;
      const priceReturn = i > 0 && ne(s.src[i - 1], 0) ? (src - s.src[i - 1]) / s.src[i - 1] : 0;
      s.sdArr[i] = s.sd.step(priceReturn, cfg.bandVolLength);
      const vol = i > 0 ? s.sdArr[i - 1] : NaN;
      const upper = trendMA + cfg.upperMult * vol * trendMA;
      const lower = trendMA - cfg.lowerMult * vol * trendMA;
      if (gt(b.close, upper))
        v.SQ = 1;
      else if (lt(b.close, lower))
        v.SQ = -1;
      const sq = v.SQ;
      s.sq[i] = sq;
      const col = sq === 1 ? cfg.longColor : cfg.shortColor;
      const prevSq = i > 0 ? s.sq[i - 1] : NaN;
      const long = sq === 1 && ne(prevSq, 1);
      const short = sq === -1 && ne(prevSq, -1);
      s.flags[0][i] = long;
      s.flags[1][i] = short;
      if (long)
        s.times[0].push(time);
      if (short)
        s.times[1].push(time);
      if (cfg.showSignals && long) {
        s.markers.push({
          time,
          position: "belowBar",
          shape: "triangleUp",
          color: cfg.longColor,
          size: "small",
          text: "LONG",
          textColor: color.white
        });
      }
      if (cfg.showSignals && short) {
        s.markers.push({
          time,
          position: "aboveBar",
          shape: "triangleDown",
          color: cfg.shortColor,
          size: "small",
          text: "SHORT",
          textColor: color.white
        });
      }
      if (cfg.colorBars)
        s.barColors.push({ time, color: col });
      s.plots[0][i] = { time, value: trendMA, color: col };
      s.plots[1][i] = { time, value: cfg.showBands ? upper : NaN, color: upperCol };
      s.plots[2][i] = { time, value: cfg.showBands ? lower : NaN, color: lowerCol };
      s.fill[i] = cfg.showFill ? sq === 1 ? longFill : shortFill : "transparent";
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice() },
        fills: [{ plot1: "plot1", plot2: "plot2", options: { title: "Volatility Band Fill" }, colors: s.fill.slice() }],
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        // alertcondition(longSignal) / alertcondition(shortSignal)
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
  { id: "alert0", title: "Long Signal", message: "Volatility Adaptive Filtered Trend Long Signal on {{ticker}}" },
  { id: "alert1", title: "Short Signal", message: "Volatility Adaptive Filtered Trend Short Signal on {{ticker}}" }
];
var VolatilityAdaptiveFilteredTrend = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  VolatilityAdaptiveFilteredTrend,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
