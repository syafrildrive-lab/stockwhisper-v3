import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/macd-liquidity-tracker-system.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastMA: 12,
  slowMA: 26,
  systemChoice: "Normal",
  maType: "EMA",
  maLength: 50,
  vidyaVolatilityLength: 9,
  signalDisplay: "Both",
  showText: true
};
var inputConfig = [
  { id: "fastMA", type: "int", title: "FMA", defval: 12, min: 7, group: "MACD S" },
  { id: "slowMA", type: "int", title: "SMA", defval: 26, min: 7, group: "MACD S" },
  { id: "systemChoice", type: "string", title: "System Type", defval: "Normal", options: ["Fast", "Normal", "Safe"], group: "System Logic" },
  { id: "maType", type: "string", title: "MA Type", defval: "EMA", options: ["SMA", "EMA", "WMA", "HMA", "RMA", "LSMA", "DEMA", "TEMA", "VIDYA"], group: "Trend MA Settings" },
  { id: "maLength", type: "int", title: "MA Length", defval: 50, min: 1, group: "Trend MA Settings" },
  { id: "vidyaVolatilityLength", type: "int", title: "VIDYA Volatility Length", defval: 9, min: 1, group: "Trend MA Settings" },
  { id: "signalDisplay", type: "string", title: "Show Signals", defval: "Both", options: ["Both", "Long Only", "Short Only", "None"], group: "Signal Display" },
  { id: "showText", type: "bool", title: "Show Signal Text", defval: true, group: "Signal Display" }
];
var BRIGHT_BLUE = String(color.rgb(0, 169, 230));
var DARK_BLUE_TRANSP = String(color.rgb(2, 25, 225, 31));
var BRIGHT_MAGENTA = String(color.rgb(255, 0, 238));
var DARK_MAGENTA_TRANSP = String(color.rgb(178, 0, 169, 17));
var plotConfig = [
  { id: "plot0", title: "MACD Histogram", color: BRIGHT_BLUE, lineWidth: 3, style: "histogram" },
  // Pine force_overlay = true: the trend MA is drawn on the price pane
  { id: "plot1", title: "Trend MA", color: color.gray, lineWidth: 1, forceOverlay: true }
];
var metadata = {
  title: "MACD Liquidity Tracker System",
  shortTitle: "LqdtyTrckr -> MACD Version",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var VidyaStep = class {
  prev = NaN;
  // vidyaValue[1]
  next = NaN;
  sd;
  sdSd;
  alpha;
  constructor(len, vl) {
    this.sd = new WindowStdev(vl);
    this.sdSd = new WindowStdev(vl);
    this.alpha = 2 / (len + 1);
  }
  step(close) {
    const sd = this.sd.step(close);
    const sdSd = this.sdSd.step(sd);
    let k = sd / sdSd;
    k = gt(k, 1) ? 1 : lt(k, 0) ? 0 : k;
    const alpha = this.alpha;
    this.next = alpha * k * close + (1 - alpha * k) * (isNaN(this.prev) ? close : this.prev);
    return this.next;
  }
  commit() {
    this.sd.commit();
    this.sdSd.commit();
    this.prev = this.next;
  }
};
var EmaChain = class {
  constructor(len, levels) {
    this.levels = levels;
    this.emas = Array.from({ length: levels }, () => taStep.ema(len));
  }
  emas;
  step(close) {
    const ema1 = this.emas[0].step(close);
    const ema2 = this.emas[1].step(ema1);
    if (this.levels === 2)
      return 2 * ema1 - ema2;
    const ema3 = this.emas[2].step(ema2);
    return 3 * ema1 - 3 * ema2 + ema3;
  }
  commit() {
    for (const e of this.emas)
      e.commit();
  }
};
function maStep(cfg) {
  const len = cfg.maLength;
  switch (cfg.maType) {
    case "SMA":
      return new WindowSma(len);
    case "WMA": {
      const m = taStep.wma();
      return { step: (v) => m.step(v, len), commit: () => m.commit() };
    }
    case "HMA":
      return taStep.hma(len);
    case "RMA":
      return taStep.rma(len);
    case "LSMA":
      return taStep.linreg(len, 0);
    case "DEMA":
      return new EmaChain(len, 2);
    case "TEMA":
      return new EmaChain(len, 3);
    case "VIDYA":
      return new VidyaStep(len, cfg.vidyaVolatilityLength);
    case "EMA":
    default:
      return taStep.ema(len);
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const showLong = cfg.signalDisplay === "Both" || cfg.signalDisplay === "Long Only";
  const showShort = cfg.signalDisplay === "Both" || cfg.signalDisplay === "Short Only";
  return {
    init() {
      const ma = maStep(cfg);
      const cur = taStep.macd(cfg.fastMA, cfg.slowMA, 9);
      const prev = taStep.macd(cfg.fastMA, cfg.slowMA, 9);
      const s = {
        ma,
        cur,
        prev,
        plot0: [],
        plot1: [],
        candles: [],
        markers: [],
        flags: Array.from({ length: 8 }, () => []),
        times: Array.from({ length: 8 }, () => []),
        steps: [ma, cur, prev],
        // var bool longSignal = false, var bool shortSignal = false
        vars: { longSignal: false, shortSignal: false },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.plot0, s.plot1, s.candles, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const cur = s.cur.step(b.close)[0];
      const prev = s.prev.step(i > 0 ? bars[i - 1].close : NaN)[0];
      const ma = s.ma.step(b.close);
      let plotColor = null;
      if (gt(cur, 0))
        plotColor = gt(cur, prev) ? BRIGHT_BLUE : DARK_BLUE_TRANSP;
      else if (le(cur, 0))
        plotColor = lt(cur, prev) ? BRIGHT_MAGENTA : DARK_MAGENTA_TRANSP;
      const isBrightBlue = plotColor === BRIGHT_BLUE;
      const isDarkBlueTransp = plotColor === DARK_BLUE_TRANSP;
      const isBrightMagenta = plotColor === BRIGHT_MAGENTA;
      const isDarkMagentaTransp = plotColor === DARK_MAGENTA_TRANSP;
      const prevLong = v.longSignal;
      const prevShort = v.shortSignal;
      let longSignal = prevLong;
      let shortSignal = prevShort;
      if (cfg.systemChoice === "Fast") {
        longSignal = isBrightBlue || isDarkMagentaTransp;
        shortSignal = isDarkBlueTransp || isBrightMagenta;
      } else if (cfg.systemChoice === "Normal") {
        longSignal = gt(cur, 0);
        shortSignal = lt(cur, 0);
      } else if (cfg.systemChoice === "Safe") {
        longSignal = isBrightBlue;
        shortSignal = isDarkBlueTransp || isBrightMagenta || isDarkMagentaTransp;
      }
      v.longSignal = longSignal;
      v.shortSignal = shortSignal;
      const candleColor = longSignal ? BRIGHT_BLUE : shortSignal ? BRIGHT_MAGENTA : "transparent";
      s.plot0[i] = { time: b.time, value: Number.isFinite(cur) ? cur : NaN, ...plotColor ? { color: plotColor } : {} };
      s.plot1[i] = { time: b.time, value: Number.isFinite(ma) ? ma : NaN };
      const longEntry = longSignal && !prevLong;
      const shortEntry = shortSignal && !prevShort;
      if (showLong && longEntry) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "triangleUp",
          color: candleColor,
          size: "small",
          ...cfg.showText ? { text: "Long", textColor: candleColor } : {},
          forceOverlay: true,
          id: cfg.showText ? "shape0" : "shape2"
        });
      }
      if (showShort && shortEntry) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "triangleDown",
          color: candleColor,
          size: "small",
          ...cfg.showText ? { text: "Short", textColor: candleColor } : {},
          forceOverlay: true,
          id: cfg.showText ? "shape1" : "shape3"
        });
      }
      [
        isDarkBlueTransp,
        isDarkMagentaTransp,
        isDarkMagentaTransp || isDarkBlueTransp || isBrightMagenta,
        isBrightBlue,
        gt(b.close, ma),
        lt(b.close, ma),
        longEntry,
        shortEntry
      ].forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(b.time);
      });
      s.candles[i] = {
        time: b.time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: candleColor,
        wickColor: candleColor,
        borderColor: candleColor,
        forceOverlay: true
      };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: [{ value: 0, options: { title: "Zero line", color: color.gray, linestyle: "dashed" } }],
        markers: s.markers.slice(),
        plotCandles: { coloredCandles: s.candles.slice() },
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
  { id: "alert0", title: "Color: Dark Blue Transp", message: "Dark Blue Transp color detected." },
  { id: "alert1", title: "Color: Dark Magenta Transp", message: "Dark Magenta Transp color detected." },
  { id: "alert2", title: "Color: No Leverage Colors", message: "Indicator shows Dark Blue T, Dark Magenta T, or Bright Magenta." },
  { id: "alert3", title: "Color: Bright Blue", message: "Bright Blue (Leverage) color detected." },
  { id: "alert4", title: "Price Above MA", message: "Price is above the selected MA." },
  { id: "alert5", title: "Price Below MA", message: "Price is below the selected MA." },
  { id: "alert6", title: "Long Entry Signal Trigger", message: "Long entry signal (triangle) detected." },
  { id: "alert7", title: "Short Entry Signal Trigger", message: "Short entry signal (triangle) detected." }
];
var MacdLiquidityTrackerSystem = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  MacdLiquidityTrackerSystem,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
