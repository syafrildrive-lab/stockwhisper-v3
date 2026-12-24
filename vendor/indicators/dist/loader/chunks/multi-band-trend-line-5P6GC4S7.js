import {
  WindowExtreme,
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/multi-band-trend-line.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  bandType: "Bollinger Bands",
  period: 20,
  source: "close",
  useAtrFilter: true,
  atrPeriod: 14,
  bbStd: 2,
  kcMultiplier: 2,
  maPercentage: 2,
  atrMultiplier: 2
};
var inputConfig = [
  { id: "bandType", type: "string", title: "Band Type", defval: "Bollinger Bands", options: ["Bollinger Bands", "Keltner Channels", "Donchian Channels", "Moving Average Envelopes", "ATR Bands"] },
  { id: "period", type: "int", title: "Period", defval: 20, min: 1 },
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "useAtrFilter", type: "bool", title: "Use ATR Filter", defval: true },
  { id: "atrPeriod", type: "int", title: "ATR Period", defval: 14, min: 1 },
  { id: "bbStd", type: "float", title: "BB Standard Deviation", defval: 2, min: 0.1, step: 0.1 },
  { id: "kcMultiplier", type: "float", title: "KC ATR Multiplier", defval: 2, min: 0.1, step: 0.1 },
  { id: "maPercentage", type: "float", title: "MA Envelope %", defval: 2, min: 0.1, step: 0.1 },
  { id: "atrMultiplier", type: "float", title: "ATR Multiplier", defval: 2, min: 0.1, step: 0.1 }
];
var BAND_COL = String(color.new(color.gray, 70));
var plotConfig = [
  { id: "plot0", title: "Upper Band", color: BAND_COL, lineWidth: 1 },
  { id: "plot1", title: "Lower Band", color: BAND_COL, lineWidth: 1 },
  { id: "plot2", title: "Trend Line", color: color.green, lineWidth: 2 }
];
var metadata = {
  title: "Multi-Band Trend Line",
  shortTitle: "Multi-Band Trend Line",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var nz = (x) => isNaN(x) ? 0 : x;
var max = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
var min = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.min(a, b);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.source);
  const type = cfg.bandType;
  const kc = type === "Keltner Channels";
  const dc = type === "Donchian Channels";
  const env = type === "Moving Average Envelopes";
  const atrBands = type === "ATR Bands";
  const bb = !kc && !dc && !env && !atrBands;
  const buyCol = String(color.new(color.green, 60));
  const sellCol = String(color.new(color.red, 60));
  const bgUp = String(color.new(color.green, 95));
  const bgDn = String(color.new(color.red, 95));
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const s = {
        atr: taStep.atr(cfg.atrPeriod),
        ema: kc ? taStep.ema(cfg.period) : null,
        tr: kc ? taStep.tr(false) : null,
        rangeEma: kc ? taStep.ema(cfg.period) : null,
        hi: dc ? new WindowExtreme(false, cfg.period) : null,
        lo: dc ? new WindowExtreme(true, cfg.period) : null,
        sma: env || atrBands || bb ? new WindowSma(cfg.period) : null,
        dev: bb ? new WindowStdev(cfg.period) : null,
        bandAtr: atrBands ? taStep.atr(cfg.period) : null,
        plot0: [],
        plot1: [],
        plot2: [],
        markers: [],
        bgColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { tl: NaN, trend: 0, prevHi: NaN, prevLo: NaN },
        lists: [],
        series: []
      };
      for (const m of [s.atr, s.ema, s.tr, s.rangeEma, s.hi, s.lo, s.sma, s.dev, s.bandAtr])
        if (m)
          s.steps.push(m);
      s.lists = [s.markers, s.bgColors, ...s.times];
      s.series = [s.plot0, s.plot1, s.plot2, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const src = value(b);
      const atrValue = s.atr.step(b.high, b.low, b.close);
      let upper;
      let lower;
      if (kc) {
        const middle = s.ema.step(src);
        const rangeEma = s.rangeEma.step(s.tr.step(b.high, b.low, b.close));
        upper = middle + rangeEma * cfg.kcMultiplier;
        lower = middle - rangeEma * cfg.kcMultiplier;
      } else if (dc) {
        upper = i > 0 ? v.prevHi : NaN;
        lower = i > 0 ? v.prevLo : NaN;
        v.prevHi = s.hi.step(b.high);
        v.prevLo = s.lo.step(b.low);
      } else if (env) {
        const m = s.sma.step(src);
        upper = m + m * cfg.maPercentage / 100;
        lower = m - m * cfg.maPercentage / 100;
      } else if (atrBands) {
        const m = s.sma.step(src);
        const atr = s.bandAtr.step(b.high, b.low, b.close);
        upper = m + atr * cfg.atrMultiplier;
        lower = m - atr * cfg.atrMultiplier;
      } else {
        const basis = s.sma.step(src);
        const dev = s.dev.step(src);
        upper = basis + cfg.bbStd * dev;
        lower = basis - cfg.bbStd * dev;
      }
      const prev = nz(v.tl);
      const signal = gt(b.close, upper) ? 1 : gt(lower, b.close) ? -1 : 0;
      let tl;
      if (signal === 1)
        tl = max(cfg.useAtrFilter ? b.low - atrValue : b.low, prev);
      else if (signal === -1)
        tl = min(cfg.useAtrFilter ? b.high + atrValue : b.high, prev);
      else
        tl = prev;
      const prevTrend = v.trend;
      if (gt(tl, prev))
        v.trend = 1;
      else if (gt(prev, tl))
        v.trend = -1;
      v.tl = tl;
      const trend = v.trend;
      const t = b.time;
      const buy = i > 0 && prevTrend < 0 && trend > 0;
      const sell = i > 0 && prevTrend > 0 && trend < 0;
      if (buy) {
        s.markers.push({ time: t, position: "belowBar", shape: "labelUp", color: buyCol, text: "BUY", textColor: color.teal, size: "small" });
      }
      if (sell) {
        s.markers.push({ time: t, position: "aboveBar", shape: "labelDown", color: sellCol, text: "SELL", textColor: color.red, size: "small" });
      }
      if (trend !== 0)
        s.bgColors.push({ time: t, color: trend > 0 ? bgUp : bgDn });
      s.flags[0][i] = buy;
      s.flags[1][i] = sell;
      if (buy)
        s.times[0].push(t);
      if (sell)
        s.times[1].push(t);
      s.plot0[i] = { time: t, value: upper, color: BAND_COL };
      s.plot1[i] = { time: t, value: lower, color: BAND_COL };
      s.plot2[i] = { time: t, value: tl, color: trend > 0 ? color.green : color.red };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
        // alertcondition(buy_condition, "Buy Alert") / alertcondition(sell_condition, "Sell Alert")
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
  { id: "alert0", title: "Buy Alert", message: "Buy Signal Generated" },
  { id: "alert1", title: "Sell Alert", message: "Sell Signal Generated" }
];
var MultiBandTrendLine = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  MultiBandTrendLine,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
