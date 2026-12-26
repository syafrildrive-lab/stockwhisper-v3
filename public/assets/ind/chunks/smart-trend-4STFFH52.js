import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/smart-trend.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  atrLength: 25,
  multiplier: 3.2,
  useFilter: true,
  filterLen: 500,
  showBg: true,
  useVol: true,
  volPctTarget: 40
};
var inputConfig = [
  { id: "atrLength", type: "int", title: "ATR Period", defval: 25 },
  { id: "multiplier", type: "float", title: "Volatility Multiplier", defval: 3.2, step: 0.1 },
  { id: "useFilter", type: "bool", title: "Enable Main Trend Filter?", defval: true },
  { id: "filterLen", type: "int", title: "Main Trend Smoothness (HMA)", defval: 500 },
  { id: "showBg", type: "bool", title: "Show Background Bias Tint?", defval: true },
  { id: "useVol", type: "bool", title: "Require Volume Confirmation?", defval: true },
  { id: "volPctTarget", type: "int", title: "Volume Percentile Rank (%)", defval: 40, min: 1, max: 100 }
];
var BULL = String(color.new("#00ffbb", 0));
var BEAR = String(color.new("#ff0055", 0));
var GREY = String(color.new(color.gray, 50));
var BG_BULL = String(color.new("#00ffbb", 95));
var BG_BEAR = String(color.new("#ff0055", 95));
var REF_COLOR = String(color.new(color.white, 80));
var plotConfig = [
  { id: "plot0", title: "Trend Line", color: BULL, lineWidth: 2, style: "linebr" },
  { id: "plot1", title: "Main Trend Reference", color: REF_COLOR, lineWidth: 1 }
];
var metadata = {
  title: "Smart Trend [Zofesu]",
  shortTitle: "Zofesu - SmartTrend",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const atr = taStep.atr(cfg.atrLength);
      const vRank = taStep.percentrank(500);
      const hma = cfg.filterLen === 1 ? null : taStep.hma(cfg.filterLen);
      const s = {
        atr,
        vRank,
        hma,
        trendLine: [],
        trendDir: [],
        plot0: [],
        plot1: [],
        bgColors: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: hma ? [atr, vRank, hma] : [atr, vRank],
        vars: { line: NaN, dir: 1 },
        lists: [],
        series: []
      };
      s.lists = [s.bgColors, s.markers, ...s.times];
      s.series = [s.trendLine, s.trendDir, s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const atrV = s.atr.step(b.high, b.low, b.close);
      const vRank = s.vRank.step(b.volume ?? NaN);
      if (!s.hma) {
        throw new Error("Invalid value of the 'length' argument (0.0) in the 'wma' function. It must be > 0.");
      }
      const mainTrendMa = s.hma.step(b.close);
      const close = b.close;
      const mainTrendBull = gt(close, mainTrendMa);
      const mainTrendBear = lt(close, mainTrendMa);
      const upperBand = b.high - atrV * cfg.multiplier;
      const lowerBand = b.low + atrV * cfg.multiplier;
      const volConfirmed = !cfg.useVol || gt(vRank, cfg.volPctTarget);
      const prevLine = i > 0 ? s.trendLine[i - 1] : NaN;
      let line = v.line;
      let dir = v.dir;
      if (isNaN(line))
        line = upperBand;
      if (dir === 1) {
        if (lt(close, line) && volConfirmed) {
          dir = -1;
          line = lowerBand;
        } else {
          line = Math.max(isNaN(prevLine) ? 0 : prevLine, upperBand);
        }
      } else if (gt(close, line) && volConfirmed) {
        dir = 1;
        line = upperBand;
      } else {
        line = Math.min(isNaN(prevLine) ? 0 : prevLine, lowerBand);
      }
      v.line = line;
      v.dir = dir;
      s.trendLine[i] = line;
      s.trendDir[i] = dir;
      if (cfg.showBg)
        s.bgColors.push({ time: b.time, color: mainTrendBull ? BG_BULL : BG_BEAR });
      const lineColor = dir === 1 ? BULL : BEAR;
      const finalLineCol = cfg.useFilter ? dir === 1 && !mainTrendBull ? GREY : dir === -1 && !mainTrendBear ? GREY : lineColor : lineColor;
      s.plot0[i] = { time: b.time, value: line, color: finalLineCol };
      s.plot1[i] = { time: b.time, value: cfg.useFilter ? mainTrendMa : NaN, color: REF_COLOR };
      const prevDir = i > 0 ? s.trendDir[i - 1] : NaN;
      const showLong = dir === 1 && prevDir === -1 && (!cfg.useFilter || mainTrendBull);
      const showShort = dir === -1 && prevDir === 1 && (!cfg.useFilter || mainTrendBear);
      s.flags[0][i] = showLong;
      s.flags[1][i] = showShort;
      if (showLong)
        s.times[0].push(b.time);
      if (showShort)
        s.times[1].push(b.time);
      if (showLong) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "triangleUp",
          color: BULL,
          text: "BUY",
          textColor: color.white,
          size: "small"
        });
      }
      if (showShort) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "triangleDown",
          color: BEAR,
          text: "SELL",
          textColor: color.white,
          size: "small"
        });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
        // alertcondition(show_long, ...) / alertcondition(show_short, ...)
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
  { id: "alert0", title: "Smart Trend: BUY Signal", message: "Smart Trend Buy Signal on {{ticker}}" },
  { id: "alert1", title: "Smart Trend: SELL Signal", message: "Smart Trend Sell Signal on {{ticker}}" }
];
var SmartTrend = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SmartTrend,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
