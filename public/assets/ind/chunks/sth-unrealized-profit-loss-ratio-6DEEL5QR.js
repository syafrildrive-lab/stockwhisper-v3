import {
  WindowSma,
  WindowVwma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/sth-unrealized-profit-loss-ratio.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lookbackPeriod: 150,
  smoothingPeriod: 5,
  maLength: 90,
  maType: "EMA",
  showMA: true,
  showBackground: true,
  backgroundSource: "STH-NUPL"
};
var inputConfig = [
  { id: "lookbackPeriod", type: "int", title: "Realized Value Lookback Length", defval: 150, min: 1 },
  { id: "smoothingPeriod", type: "int", title: "Smoothing Period", defval: 5, min: 1 },
  { id: "maLength", type: "int", title: "MA Lookback Length", defval: 90 },
  { id: "maType", type: "string", title: "MA Type", defval: "EMA", options: ["SMA", "EMA", "HMA", "WMA", "RMA", "VWMA"] },
  { id: "showMA", type: "bool", title: "Show Moving Average?", defval: true },
  { id: "showBackground", type: "bool", title: "Show Background Colors?", defval: true },
  { id: "backgroundSource", type: "string", title: "Background Color Source", defval: "STH-NUPL", options: ["STH-NUPL", "MA"] }
];
var COLOR_BULLISH = "#aaa11a";
var COLOR_BEARISH = "#991717";
var COLOR_NUPL = color.gray;
var MA_BULL = String(color.new(COLOR_BULLISH, 40));
var MA_BEAR = String(color.new(COLOR_BEARISH, 40));
var plotConfig = [
  { id: "plot0", title: "STH-NUPL", color: COLOR_NUPL, lineWidth: 1 },
  // display = showMA ? display.all : display.none
  { id: "plot1", title: "STH-NUPL MA", color: MA_BULL, lineWidth: 1, visible: "showMA" },
  { id: "plot2", title: "Midline", color: COLOR_BULLISH, lineWidth: 1 },
  { id: "plot3", title: "STH-NUPL Trend", color: COLOR_BULLISH, lineWidth: 3, style: "linebr" }
];
var metadata = {
  title: "STH Unrealized Profit/Loss Ratio (STH-NUPL) | [DeV]",
  shortTitle: "STH-NUPL | [DeV]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function maStep(maType, length) {
  switch (maType) {
    case "SMA": {
      const m = new WindowSma(length);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "EMA": {
      const m = taStep.ema(length);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "HMA": {
      const m = taStep.hma(length);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "WMA": {
      const m = taStep.wma();
      return { step: (v) => m.step(v, length), commit: () => m.commit() };
    }
    case "RMA": {
      const m = taStep.rma(length);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "VWMA": {
      const m = new WindowVwma(length);
      return { step: (v, vol) => m.step(v, vol), commit: () => m.commit() };
    }
    default:
      throw new Error(`Unknown MA type ${String(maType)}`);
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const realized = new WindowSma(cfg.lookbackPeriod);
      const ema = taStep.ema(cfg.smoothingPeriod);
      const ma = maStep(cfg.maType, cfg.maLength);
      const s = {
        realized,
        ema,
        ma,
        maNupl: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        bgColors: [],
        steps: [realized, ema, ma],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.maNupl, s.plot0, s.plot1, s.plot2, s.plot3, s.bgColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const c = b.close;
      const raw = (c - s.realized.step(c)) / c;
      const sthNupl = s.ema.step(raw);
      const maNupl = s.ma.step(sthNupl, b.volume ?? NaN);
      s.maNupl[i] = maNupl;
      const colorMA = gt(maNupl, i >= 2 ? s.maNupl[i - 2] : NaN) ? MA_BULL : MA_BEAR;
      const colorMidline = gt(sthNupl, 0) ? COLOR_BULLISH : COLOR_BEARISH;
      const bg = cfg.backgroundSource === "STH-NUPL" ? colorMidline : colorMA;
      s.bgColors[i] = {
        time: t,
        color: cfg.showBackground ? String(color.new(bg, 90)) : String(color.new(color.white, 100))
      };
      s.plot0[i] = { time: t, value: sthNupl, color: COLOR_NUPL };
      s.plot1[i] = { time: t, value: maNupl, color: colorMA };
      s.plot2[i] = { time: t, value: 0, color: colorMidline };
      s.plot3[i] = { time: t, value: sthNupl, color: colorMidline };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice() },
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
var STHUnrealizedProfitLossRatio = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  STHUnrealizedProfitLossRatio,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
