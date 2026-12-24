import {
  barInterval
} from "./chunk-KSXRRFTI.js";
import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/vwap-dual-ma-ribbon-tracker-pro.ts
import { taStep, color, timeframe } from "oakscriptjs";
import { executeScript, ta as scriptTa, hlc3 as scriptHlc3 } from "oakscriptjs/script";
var defaultInputs = {
  maType: "EMA",
  ma1Length: 4,
  ma2Length: 9,
  useEfiFilter: true,
  efiLength: 2,
  useAtrFilter: true,
  atrLength: 14,
  atrMultiplier: 0.2
};
var inputConfig = [
  { id: "maType", type: "string", title: "MA Type", defval: "EMA", options: ["EMA", "SMA"] },
  { id: "ma1Length", type: "int", title: "MA 1 Length", defval: 4 },
  { id: "ma2Length", type: "int", title: "MA 2 Length", defval: 9 },
  { id: "useEfiFilter", type: "bool", title: "Filter out weak Elder Force Index?", defval: true },
  { id: "efiLength", type: "int", title: "EFI EMA Smoothing Length (Elder Classic = 2)", defval: 2 },
  { id: "useAtrFilter", type: "bool", title: "Use ATR Cushion Filter?", defval: true },
  { id: "atrLength", type: "int", title: "ATR Length", defval: 14 },
  { id: "atrMultiplier", type: "float", title: "ATR Multiplier Cushion", defval: 0.2, step: 0.1 }
];
var plotConfig = [
  { id: "plot0", title: "Trend Ribbon Pro", color: color.blue, lineWidth: 4, style: "histogram" }
];
var metadata = {
  title: "VWAP & Dual MA Ribbon Tracker Pro",
  shortTitle: "VWAP & Dual MA Ribbon Tracker Pro",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var DAY_SECONDS = 86400;
function intradayVwap(bars, chart) {
  let vwap = [];
  const context = { ...chart, timeframe: chart.timeframe ?? timeframe.from_seconds(barInterval(bars)) };
  executeScript(() => {
    vwap = scriptTa.vwap(scriptHlc3).toArray().map((v) => v ?? NaN);
  }, bars, {}, context);
  return vwap;
}
var hasSessionContext = (chart) => chart?.timezone !== void 0 && chart.session !== void 0;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const isIntraday = (bars) => {
    const interval = barInterval(bars);
    return interval > 0 && interval < DAY_SECONDS;
  };
  const ma = (len) => cfg.maType === "EMA" ? taStep.ema(len) : new WindowSma(len);
  return {
    // the chart timeframe from the bar gaps (intraday or not)
    key: (bars) => String(isIntraday(bars)),
    // the trading days of the intraday ta.vwap come from the exchange calendar of the whole bar set
    fullRunReason: (chart) => hasSessionContext(chart) ? "exchange calendar trading days" : null,
    init(bars, chart) {
      const intraday = isIntraday(bars);
      if (intraday && !hasSessionContext(chart)) {
        throw new Error(
          "VWAP & Dual MA Ribbon Tracker Pro supports daily and higher timeframes only: on intraday bars ta.vwap resets on each trading day, which needs the exchange time zone and session."
        );
      }
      const ma1 = ma(cfg.ma1Length);
      const ma2 = ma(cfg.ma2Length);
      const efi = taStep.ema(cfg.efiLength);
      const atr = taStep.atr(cfg.atrLength);
      const s = {
        vwap: intraday ? intradayVwap(bars, chart) : null,
        ma1,
        ma2,
        efi,
        atr,
        plot0: [],
        steps: [ma1, ma2, efi, atr],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const vol = b.volume ?? NaN;
      const vwap = s.vwap ? s.vwap[i] : (b.high + b.low + b.close) / 3 * vol / vol;
      const ma1 = s.ma1.step(b.close);
      const ma2 = s.ma2.step(b.close);
      const efi = s.efi.step(i > 0 ? (b.close - bars[i - 1].close) * vol : NaN);
      const atr = s.atr.step(b.high, b.low, b.close);
      const efiLongValid = !cfg.useEfiFilter || gt(efi, 0);
      const efiShortValid = !cfg.useEfiFilter || lt(efi, 0);
      const cushion = cfg.useAtrFilter ? atr * cfg.atrMultiplier : 0;
      const isGreen = gt(ma1, vwap + cushion) && gt(ma1, ma2 + cushion) && efiLongValid;
      const isRed = lt(ma1, vwap - cushion) && lt(ma1, ma2 - cushion) && efiShortValid;
      const c = isGreen ? color.green : isRed ? color.red : color.blue;
      s.plot0[i] = { time: b.time, value: 1, color: c };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() }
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
var VwapDualMaRibbonTrackerPro = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VwapDualMaRibbonTrackerPro,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
