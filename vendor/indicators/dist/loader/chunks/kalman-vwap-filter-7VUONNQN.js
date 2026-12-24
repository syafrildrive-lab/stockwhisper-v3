import {
  chartTimeframe,
  hasCalendar,
  periodChanges
} from "./chunk-CWB3MYXU.js";
import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/kalman-vwap-filter.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  pricesource: "close",
  processNoise: 0.01,
  measurementNoise: 3,
  filterOrder: 5,
  vwapMode: "Session",
  vwapLen: 50,
  vwapPriceSrc: "hlc3",
  vwapWeight: 0.35,
  showkalman: true,
  paintCandles: true,
  longColor: "#33ff00",
  shortColor: "#ff0000",
  lineW: 4,
  transp: 40
};
var inputConfig = [
  { id: "pricesource", type: "source", title: "Price Source", defval: "close" },
  { id: "processNoise", type: "float", title: "Process Noise", defval: 0.01, step: 0.01 },
  { id: "measurementNoise", type: "float", title: "Measurement Noise", defval: 3 },
  { id: "filterOrder", type: "int", title: "Filter Order", defval: 5, min: 1 },
  { id: "vwapMode", type: "string", title: "VWAP Mode", defval: "Session", options: ["Session", "Rolling"] },
  { id: "vwapLen", type: "int", title: "Rolling VWAP Length", defval: 50, min: 2 },
  { id: "vwapPriceSrc", type: "source", title: "VWAP Price", defval: "hlc3" },
  { id: "vwapWeight", type: "float", title: "VWAP Weight (0..1)", defval: 0.35, min: 0, max: 1, step: 0.05 },
  { id: "showkalman", type: "bool", title: "Show Filtered Price on chart?", defval: true },
  { id: "paintCandles", type: "bool", title: "Paint candles by trend?", defval: true },
  { id: "longColor", type: "color", title: "Long Color", defval: "#33ff00" },
  { id: "shortColor", type: "color", title: "Short Color", defval: "#ff0000" },
  { id: "lineW", type: "int", title: "Line Width", defval: 4 },
  { id: "transp", type: "int", title: "Line Transparency", defval: 40 }
];
var plotConfig = [
  { id: "plot0", title: "Kalman VWAP", color: String(color.new("#33ff00", 40)), lineWidth: 4 }
];
var metadata = {
  title: "Kalman VWAP Filter [BackQuant]",
  shortTitle: "Kalman VWAP Filter [BackQuant]",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var DAY_MS = 864e5;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const priceOf = barSource(cfg.pricesource);
  const vwapPriceOf = barSource(cfg.vwapPriceSrc);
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
    fullRunReason: () => isBarSource(cfg.pricesource) && isBarSource(cfg.vwapPriceSrc) ? null : "source of another study",
    // the day changes read the chart timeframe of the bar gaps (or the context) and the time unit of the first bar
    key: (bars, chart) => `${chartTimeframe(bars, chart)}|${bars.length > 0 && bars[0].time >= 1e12}`,
    init(bars, chart) {
      ms = bars.length > 0 && bars[0].time >= 1e12;
      const tfName = chartTimeframe(bars, chart);
      calChart = tfName === "" || chart.timeframe ? chart : { ...chart, timeframe: tfName };
      const s = {
        vwN: new WindowSma(cfg.vwapLen),
        vwD: new WindowSma(cfg.vwapLen),
        price: [],
        kalman: [],
        vwapBase: [],
        plot0: [],
        barColors: [],
        flags: Array.from({ length: 6 }, () => []),
        times: Array.from({ length: 6 }, () => []),
        steps: [],
        // var stateEstimate = na, errorCovariance = 100
        vars: { sumPV: NaN, sumV: NaN, x: NaN, P: 100 },
        lists: [],
        series: []
      };
      s.steps = [s.vwN, s.vwD];
      s.lists = [...s.times];
      s.series = [s.price, s.kalman, s.vwapBase, s.plot0, s.barColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const price = priceOf(b);
      const volume = b.volume ?? NaN;
      s.price[i] = price;
      const hlc3 = (b.high + b.low + b.close) / 3;
      if (newDay(bars, i)) {
        v.sumPV = hlc3 * volume;
        v.sumV = volume;
      } else {
        v.sumPV += hlc3 * volume;
        v.sumV += volume;
      }
      const sessionVwap = v.sumV === 0 ? NaN : v.sumPV / v.sumV;
      const vwN = s.vwN.step(vwapPriceOf(b) * volume);
      const vwD = s.vwD.step(volume);
      const rollingVwap = vwN / vwD;
      const vwapBase = cfg.vwapMode === "Session" ? Number.isFinite(sessionVwap) ? sessionVwap : rollingVwap : rollingVwap;
      s.vwapBase[i] = vwapBase;
      const z = (1 - cfg.vwapWeight) * price + cfg.vwapWeight * vwapBase;
      if (!Number.isFinite(v.x)) {
        v.x = z;
        v.P = 1;
      }
      const p = v.P + cfg.processNoise;
      const kg = p / (p + cfg.measurementNoise);
      v.x = v.x + kg * (z - v.x);
      v.P = (1 - kg) * p;
      const k = v.x;
      s.kalman[i] = k;
      const k1 = i > 0 ? s.kalman[i - 1] : NaN;
      const prev = i > 0 && Number.isFinite(k1) ? k1 : k;
      const barCol = gt(k, prev) ? cfg.longColor : cfg.shortColor;
      s.barColors[i] = { time: b.time, color: barCol };
      s.plot0[i] = {
        // a plot draws nothing for +-infinity
        time: b.time,
        value: cfg.showkalman && Number.isFinite(k) ? k : NaN,
        color: String(color.new(barCol, cfg.transp))
      };
      const k2 = i > 1 ? s.kalman[i - 2] : NaN;
      const pp = i > 0 ? s.price[i - 1] : NaN;
      const pb = i > 0 ? s.vwapBase[i - 1] : NaN;
      const f0 = k > k1 && k1 <= k2;
      const f1 = k < k1 && k1 >= k2;
      const f2 = price > k && pp <= k1;
      const f3 = price < k && pp >= k1;
      const f4 = k > vwapBase && k1 <= pb;
      const f5 = k < vwapBase && k1 >= pb;
      const fl = s.flags;
      fl[0][i] = f0;
      fl[1][i] = f1;
      fl[2][i] = f2;
      fl[3][i] = f3;
      fl[4][i] = f4;
      fl[5][i] = f5;
      if (f0)
        s.times[0].push(b.time);
      if (f1)
        s.times[1].push(b.time);
      if (f2)
        s.times[2].push(b.time);
      if (f3)
        s.times[3].push(b.time);
      if (f4)
        s.times[4].push(b.time);
      if (f5)
        s.times[5].push(b.time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: 2 },
        plots: { plot0: s.plot0.slice() },
        barColors: cfg.paintCandles ? s.barColors.slice() : [],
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
  { id: "alert0", title: "Kalman VWAP Slope Up", message: "Kalman VWAP Slope Up {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "Kalman VWAP Slope Down", message: "Kalman VWAP Slope Down {{exchange}}:{{ticker}}" },
  { id: "alert2", title: "Price Crosses Above Kalman VWAP", message: "Price > Kalman VWAP {{exchange}}:{{ticker}}" },
  { id: "alert3", title: "Price Crosses Below Kalman VWAP", message: "Price < Kalman VWAP {{exchange}}:{{ticker}}" },
  { id: "alert4", title: "Kalman VWAP Crosses Above VWAP Base", message: "Kalman VWAP > VWAP Base {{exchange}}:{{ticker}}" },
  { id: "alert5", title: "Kalman VWAP Crosses Below VWAP Base", message: "Kalman VWAP < VWAP Base {{exchange}}:{{ticker}}" }
];
var KalmanVwapFilter = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  KalmanVwapFilter,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
