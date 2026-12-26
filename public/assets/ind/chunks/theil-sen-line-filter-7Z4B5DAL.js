import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/theil-sen-line-filter.ts
import { taStep, getSourceSeries, color } from "oakscriptjs";
var defaultInputs = {
  pricesource: "close",
  winLen: 70,
  response: 0.97,
  capMode: "None",
  atrLen: 14,
  capMult: 0.5,
  capPct: 0.2,
  capPts: 5,
  showLine: true,
  paintCandles: true,
  longColor: "#00ff00",
  shortColor: "#ff0000"
};
var inputConfig = [
  { id: "pricesource", type: "source", title: "Price Source", defval: "close" },
  { id: "winLen", type: "int", title: "Window Length", defval: 70, min: 2, max: 300 },
  { id: "response", type: "float", title: "Response", defval: 0.97, min: 0.01, max: 2, step: 0.01 },
  { id: "capMode", type: "string", title: "Slope Cap Mode", defval: "None", options: ["None", "ATR", "Percent", "Points"] },
  { id: "atrLen", type: "int", title: "ATR Length", defval: 14, min: 1 },
  { id: "capMult", type: "float", title: "ATR Mult", defval: 0.5, step: 0.05 },
  { id: "capPct", type: "float", title: "Cap Percent", defval: 0.2, step: 0.05 },
  { id: "capPts", type: "float", title: "Cap Points", defval: 5, step: 0.1 },
  { id: "showLine", type: "bool", title: "Show Filtered Line", defval: true },
  { id: "paintCandles", type: "bool", title: "Paint candles according to slope", defval: true },
  { id: "longColor", type: "color", title: "Long Color", defval: "#00ff00" },
  { id: "shortColor", type: "color", title: "Short Color", defval: "#ff0000" }
];
var plotConfig = [
  { id: "plot0", title: "Theil-Sen", color: String(color.new(color.white, 40)), lineWidth: 4 }
];
var metadata = {
  title: "Theil-Sen Line Filter [BackQuant]",
  shortTitle: "Theil-Sen [BackQuant]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.pricesource);
  const a = [];
  return {
    fullRunReason: () => isBarSource(cfg.pricesource) ? null : "source of another study",
    init(bars) {
      const s = {
        atr: cfg.capMode === "ATR" ? taStep.atr(cfg.atrLen) : null,
        external: isBarSource(cfg.pricesource) ? null : getSourceSeries(bars, cfg.pricesource).toArray().map((v) => v ?? NaN),
        src: [],
        tsf: [],
        change: [],
        plot0: [],
        barColors: [],
        flags: [[], []],
        steps: [],
        vars: { trend: 0, barColour: color.white },
        lists: [],
        series: []
      };
      if (s.atr)
        s.steps = [s.atr];
      s.lists = [s.barColors];
      s.series = [s.src, s.tsf, s.change, s.plot0, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const src = s.src;
      src[i] = s.external ? s.external[i] : value(b);
      const atr = s.atr ? s.atr.step(b.high, b.low, b.close) : NaN;
      a.length = 0;
      for (let k = 1; k <= cfg.winLen; k++) {
        const p = i - k >= 0 ? src[i - k] : NaN;
        if (!isNaN(p))
          a.push((src[i] - p) / k);
      }
      const m = a.length;
      let slope;
      if (m === 0) {
        slope = 0;
      } else {
        a.sort((x, y) => x - y);
        const mid = Math.trunc(m / 2);
        slope = m % 2 === 1 ? a[mid] : (a[mid - 1] + a[mid]) * 0.5;
      }
      const baseCap = cfg.capMode === "ATR" ? atr * cfg.capMult : cfg.capMode === "Percent" ? Math.abs(src[i]) * cfg.capPct * 0.01 : cfg.capMode === "Points" ? cfg.capPts : NaN;
      const slopeCap = baseCap;
      if (!isNaN(slopeCap))
        slope = gt(slope, slopeCap) ? slopeCap : lt(slope, -slopeCap) ? -slopeCap : slope;
      const tsf = s.tsf;
      const prev = i > 0 ? tsf[i - 1] : NaN;
      tsf[i] = isNaN(prev) ? src[i] : prev + cfg.response * slope;
      v.trend = gt(tsf[i], prev) ? 1 : lt(tsf[i], prev) ? -1 : v.trend;
      v.barColour = v.trend === 1 ? cfg.longColor : v.trend === -1 ? cfg.shortColor : v.barColour;
      if (cfg.paintCandles)
        s.barColors.push({ time: b.time, color: v.barColour });
      s.plot0[i] = { time: b.time, value: cfg.showLine ? tsf[i] : NaN, color: String(color.new(v.barColour, 40)) };
      const change = i > 0 ? tsf[i] - tsf[i - 1] : NaN;
      s.change[i] = change;
      const pc = i > 0 ? s.change[i - 1] : NaN;
      s.flags[0][i] = change > 0 && pc <= 0;
      s.flags[1][i] = change < 0 && pc >= 0;
    },
    result(s, bars) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        markers: [],
        barColors: s.barColors.slice(),
        alerts: alertStates(alertConditions, bars, s.flags)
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
  { id: "alert0", title: "Theil-Sen Up Slope", message: "Theil-Sen slope turned up {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "Theil-Sen Down Slope", message: "Theil-Sen slope turned down {{exchange}}:{{ticker}}" }
];
var TheilSenLineFilter = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  TheilSenLineFilter,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
