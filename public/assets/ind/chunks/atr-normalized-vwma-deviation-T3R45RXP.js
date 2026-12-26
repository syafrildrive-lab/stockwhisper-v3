import {
  WindowExtreme,
  WindowSma,
  WindowVwma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/atr-normalized-vwma-deviation.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lookback: 100,
  atrLen: 100,
  vwmaLen: 100,
  upperBand: 5,
  lowerBand: -5,
  useMad: false,
  madMult: 1
};
var inputConfig = [
  { id: "lookback", type: "int", title: "Lookback (extremes)", defval: 100, min: 10, group: "Core Calculations" },
  { id: "atrLen", type: "int", title: "ATR Length", defval: 100, min: 10, group: "Core Calculations" },
  { id: "vwmaLen", type: "int", title: "VWMA Length", defval: 100, min: 10, group: "Core Calculations" },
  { id: "upperBand", type: "float", title: "Upper Deviation Band", defval: 5, group: "Signal Levels" },
  { id: "lowerBand", type: "float", title: "Lower Deviation Band", defval: -5, group: "Signal Levels" },
  { id: "useMad", type: "bool", title: "Use MAD filter", defval: false, group: "Optional Filters" },
  { id: "madMult", type: "float", title: "MAD multiplier", defval: 1, step: 0.1, group: "Optional Filters" }
];
var DEV_COL = String(color.new("#1C3738", 0));
var MAD_COL = String(color.new("#7D2E68", 0));
var SELL_BG = String(color.new("#F15156", 50));
var BUY_BG = String(color.new("#7FD1B9", 0));
var RANGE_FILL = String(color.new(color.blue, 95));
var plotConfig = [
  { id: "plot0", title: "ATR-Normalized Deviation", color: DEV_COL, lineWidth: 1 },
  { id: "plot1", title: "MAD", color: MAD_COL, lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, title: "Zero", color: color.gray, linestyle: "dashed" },
  { id: "hline_upper", price: 5, title: "Upper Band", color: color.gray, linestyle: "dashed" },
  { id: "hline_lower", price: -5, title: "Lower Band", color: color.gray, linestyle: "dashed" }
];
var fillConfig = [
  { id: "fill_range", plot1: "hline_upper", plot2: "hline_lower", color: RANGE_FILL, title: "Deviation Range" }
];
var metadata = {
  title: "ATR-Normalized VWMA Deviation",
  shortTitle: "ANVD",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const vwma = new WindowVwma(cfg.vwmaLen);
      const atr = taStep.atr(cfg.atrLen);
      const devMean = new WindowSma(cfg.lookback);
      const mad = new WindowSma(cfg.lookback);
      const hiDev = new WindowExtreme(false, cfg.lookback);
      const loDev = new WindowExtreme(true, cfg.lookback);
      const hiHigh = new WindowExtreme(false, cfg.lookback);
      const loLow = new WindowExtreme(true, cfg.lookback);
      const s = {
        vwma,
        atr,
        devMean,
        mad,
        hiDev,
        loDev,
        hiHigh,
        loLow,
        hiDevArr: [],
        loDevArr: [],
        hiHighArr: [],
        loLowArr: [],
        sellSetup: [],
        buySetup: [],
        plot0: [],
        plot1: [],
        bgColors: [],
        steps: [vwma, atr, devMean, mad, hiDev, loDev, hiHigh, loLow],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.bgColors];
      s.series = [s.hiDevArr, s.loDevArr, s.hiHighArr, s.loLowArr, s.sellSetup, s.buySetup, s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const ohlc4 = (b.open + b.high + b.low + b.close) / 4;
      const vwma = s.vwma.step(ohlc4, b.volume ?? NaN);
      const atr = s.atr.step(b.high, b.low, b.close);
      const dev = (ohlc4 - vwma) / atr;
      const devMean = s.devMean.step(fin(dev));
      const mad = s.mad.step(fin(Math.abs(dev - devMean)));
      s.hiDevArr[i] = s.hiDev.step(dev);
      s.loDevArr[i] = s.loDev.step(dev);
      s.hiHighArr[i] = s.hiHigh.step(b.high);
      s.loLowArr[i] = s.loLow.step(b.low);
      const isHighestDev = i > 0 && gt(dev, s.hiDevArr[i - 1]);
      const isLowestDev = i > 0 && lt(dev, s.loDevArr[i - 1]);
      const isHighestPrice = i > 0 && gt(b.high, s.hiHighArr[i - 1]);
      const isLowestPrice = i > 0 && lt(b.low, s.loLowArr[i - 1]);
      const aboveUpper = gt(dev, cfg.upperBand);
      const belowLower = lt(dev, cfg.lowerBand);
      const madOkHigh = !cfg.useMad || gt(dev, mad * cfg.madMult);
      const madOkLow = !cfg.useMad || lt(dev, -mad * cfg.madMult);
      const sellSetup = isHighestDev && isHighestPrice && aboveUpper && madOkHigh;
      const buySetup = isLowestDev && isLowestPrice && belowLower && madOkLow;
      s.sellSetup[i] = sellSetup;
      s.buySetup[i] = buySetup;
      const downCandle = lt(b.close, b.open);
      const upCandle = gt(b.close, b.open);
      const sellSignal = sellSetup && downCandle || i > 0 && s.sellSetup[i - 1] && downCandle;
      const buySignal = buySetup && upCandle || i > 0 && s.buySetup[i - 1] && upCandle;
      if (buySignal)
        s.bgColors.push({ time: b.time, color: BUY_BG });
      else if (sellSignal)
        s.bgColors.push({ time: b.time, color: SELL_BG });
      s.plot0[i] = { time: b.time, value: fin(dev), color: DEV_COL };
      s.plot1[i] = { time: b.time, value: cfg.useMad ? fin(mad) : NaN, color: MAD_COL };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: [
          { value: 0, options: { title: "Zero", color: color.gray, linestyle: "dashed" } },
          { value: cfg.upperBand, options: { title: "Upper Band", color: color.gray, linestyle: "dashed" } },
          { value: cfg.lowerBand, options: { title: "Lower Band", color: color.gray, linestyle: "dashed" } }
        ],
        fills: [
          {
            plot1: "hline_upper",
            plot2: "hline_lower",
            options: { title: "Deviation Range" },
            colors: new Array(n).fill(RANGE_FILL)
          }
        ],
        bgColors: s.bgColors.slice()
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
var ATRNormalizedVWMADeviation = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig
};
export {
  ATRNormalizedVWMADeviation,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
