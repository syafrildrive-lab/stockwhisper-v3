import {
  barInterval
} from "./chunk-KSXRRFTI.js";
import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/asset-risk-metrics.ts
import { taStep, timeframe } from "oakscriptjs";
import { executeScript, ta as scriptTa, hlc3 as scriptHlc3 } from "oakscriptjs/script";
var defaultInputs = {
  riskSource: "high",
  riskSourceShape: "ohlc4",
  rsiSource: "close",
  rsiLength: 14,
  maType: "SMA",
  rsiMALength: 14,
  rsi2Length: 14,
  ma2Type: "SMA",
  ma2Length: 14,
  vwapMode: false,
  maMode: false,
  enableSpots: true,
  insideBar: false,
  enable20: true,
  enable19: true,
  enable18: true,
  enable17: true,
  enable16: true,
  enable15: true,
  enable14: true,
  enable13: true,
  enable12: true,
  enable11: true,
  enable10: true,
  enable09: true,
  enable08: true,
  enable07: true,
  enable06: true,
  enable05: true,
  enable04: true,
  enable03: true,
  enable02: true,
  enable01: true,
  enableATHLine: false
};
var MA_TYPES = ["SMA", "EMA", "SMMA (RMA)", "WMA", "VWMA", "HMA"];
var BANDS = [
  ["enable20", 0.95, "#FF0090"],
  ["enable19", 0.9, "#FF0000"],
  ["enable18", 0.85, "#FF4800"],
  ["enable17", 0.8, "#FF8800"],
  ["enable16", 0.75, "#FFBB00"],
  ["enable15", 0.7, "#FFD900"],
  ["enable14", 0.65, "#FFF700"],
  ["enable13", 0.6, "#D4FF00"],
  ["enable12", 0.55, "#99FF00"],
  ["enable11", 0.5, "#00FF2F"],
  ["enable10", 0.45, "#00FF66"],
  ["enable09", 0.4, "#00FFAE"],
  ["enable08", 0.35, "#00FFF7"],
  ["enable07", 0.3, "#00D5FF"],
  ["enable06", 0.25, "#0099FF"],
  ["enable05", 0.2, "#0062FF"],
  ["enable04", 0.15, "#0022FF"],
  ["enable03", 0.1, "#3700FF"],
  ["enable02", 0.05, "#7B00FF"],
  ["enable01", 0, "#CC00FF"]
];
var inputConfig = [
  { id: "riskSource", type: "source", title: "Risk source", defval: "high" },
  { id: "riskSourceShape", type: "source", title: "Risk metric plotshape position", defval: "ohlc4" },
  { id: "rsiSource", type: "source", title: "RSI Source", defval: "close" },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14 },
  { id: "maType", type: "string", title: "RSI MA Type", defval: "SMA", options: MA_TYPES },
  { id: "rsiMALength", type: "int", title: "RSI MA Length", defval: 14 },
  { id: "rsi2Length", type: "int", title: "VWAP Length", defval: 14, min: 1 },
  { id: "ma2Type", type: "string", title: "VWAP MA Type", defval: "SMA", options: MA_TYPES },
  { id: "ma2Length", type: "int", title: "VWAP MA Length", defval: 14 },
  { id: "vwapMode", type: "bool", title: "Enable VWAP of RSI", defval: false },
  { id: "maMode", type: "bool", title: "Enable MA of RSI", defval: false },
  { id: "enableSpots", type: "bool", title: "Enable colored spots", defval: true },
  { id: "insideBar", type: "bool", title: "Enable colored bars", defval: false },
  ...BANDS.map(([id, th]) => ({ id, type: "bool", title: `Enable ${Math.round(th * 100)}% Risk marker`, defval: true })),
  { id: "enableATHLine", type: "bool", title: "Enable Last ATH Line", defval: false }
];
var ATH_COLOR = "#ffffff60";
var plotConfig = [
  { id: "plot0", title: "Risk since ATH", color: ATH_COLOR, lineWidth: 1 }
];
var metadata = {
  title: "Asset risk metrics",
  shortTitle: "Risk metrics",
  overlay: true,
  precision: 3
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var DAY_SECONDS = 86400;
function intradayVwap(bars, chart) {
  let vwap = [];
  const context = { ...chart, timeframe: chart.timeframe ?? timeframe.from_seconds(barInterval(bars)) };
  executeScript(() => {
    vwap = scriptTa.vwap(scriptHlc3).toArray().map((v) => v ?? NaN);
  }, bars, {}, context);
  return vwap;
}
var isIntraday = (bars) => {
  const interval = barInterval(bars);
  return interval > 0 && interval < DAY_SECONDS;
};
function maStep(length, type) {
  switch (type) {
    case "SMA": {
      const m = new WindowSma(length);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "EMA": {
      const m = taStep.ema(length);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "SMMA (RMA)": {
      const m = taStep.rma(length);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "WMA": {
      const m = taStep.wma();
      return { step: (v) => m.step(v, length), commit: () => m.commit() };
    }
    case "VWMA": {
      const m = taStep.vwma(length);
      return { step: (v, vol) => m.step(v, vol), commit: () => m.commit() };
    }
    case "HMA": {
      const m = taStep.hma(length);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    default:
      return { step: () => NaN, commit: () => {
      } };
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const rsiSource = barSource(cfg.rsiSource);
  const riskSourceOf = barSource(cfg.riskSource);
  const riskShapeOf = barSource(cfg.riskSourceShape);
  const risk = new Array(BANDS.length);
  let fullRuns = 0;
  return {
    fullRunReason: () => [cfg.riskSource, cfg.riskSourceShape, cfg.rsiSource].every(isBarSource) ? null : "source of another study",
    // the timeframe from the bar gaps; on intraday bars the trading days of ta.vwap come from the whole set of bars
    // (the library's session rules): every update is a full run
    key: (bars) => isIntraday(bars) ? `intraday ${++fullRuns}` : "dwm",
    init(bars, chart) {
      const intraday = isIntraday(bars);
      if (intraday && (chart?.timezone === void 0 || chart.session === void 0)) {
        throw new Error(
          "Asset risk metrics supports daily and higher timeframes only: on intraday bars ta.vwap resets on each trading day, which needs the exchange time zone and session."
        );
      }
      for (const length of [cfg.maType === "HMA" ? cfg.rsiMALength : NaN, cfg.ma2Type === "HMA" ? cfg.ma2Length : NaN]) {
        if (length === 1 && bars.length > 0) {
          throw new Error("Invalid value of the 'length' argument (0.0) in the 'wma' function. It must be > 0.");
        }
      }
      const s = {
        intradayVwap: intraday ? intradayVwap(bars, chart) : null,
        rsi: taStep.rsi(cfg.rsiLength),
        rsiMA: maStep(cfg.rsiMALength, cfg.maType),
        rsi2: taStep.rsi(cfg.rsi2Length),
        rsi2MA: maStep(cfg.ma2Length, cfg.ma2Type),
        plot0: [],
        markers: [],
        barColors: [],
        steps: [],
        vars: { lastATH: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.rsi, s.rsiMA, s.rsi2, s.rsi2MA];
      s.lists = [s.markers, s.barColors];
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const vol = b.volume ?? NaN;
      const prev = s.vars.lastATH;
      const lastATH = Math.max(b.high, isNaN(prev) ? 0 : prev);
      s.vars.lastATH = lastATH;
      const rsi = s.rsi.step(rsiSource(b));
      const rsiMA = s.rsiMA.step(rsi, vol);
      const vwap = s.intradayVwap ? s.intradayVwap[i] : (b.high + b.low + b.close) / 3 * vol / vol;
      const rsi2 = s.rsi2.step(vwap);
      const rsi2MA = s.rsi2MA.step(rsi2, vol);
      const metric = cfg.vwapMode ? cfg.maMode ? rsi2MA : rsi2 : cfg.maMode ? rsiMA : rsi;
      const riskFormula = riskSourceOf(b) / lastATH * metric / 100;
      for (let k = 0; k < BANDS.length; k++) {
        risk[k] = gt(riskFormula, BANDS[k][1]) && (k === 0 || !risk[k - 1]);
      }
      let riskColor = null;
      for (let k = 0; k < BANDS.length; k++) {
        if (risk[k]) {
          riskColor = cfg[BANDS[k][0]] ? BANDS[k][2] : null;
          break;
        }
      }
      s.plot0[i] = { time: t, value: cfg.enableATHLine ? lastATH : NaN, color: ATH_COLOR };
      const riskShape = riskShapeOf(b);
      if (cfg.enableSpots && riskColor !== null && !isNaN(riskShape)) {
        s.markers.push({
          time: t,
          position: "atPriceMiddle",
          price: riskShape,
          shape: "circle",
          color: riskColor,
          size: "tiny"
        });
      }
      if (cfg.insideBar && riskColor !== null)
        s.barColors.push({ time: t, color: riskColor });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: metadata.precision },
        plots: { plot0: s.plot0.slice() },
        markers: s.markers.slice(),
        barColors: s.barColors.slice()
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
var AssetRiskMetrics = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AssetRiskMetrics,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
