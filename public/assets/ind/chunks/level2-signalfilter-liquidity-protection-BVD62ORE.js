import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/level2-signalfilter-liquidity-protection.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  signalSource: "close",
  inputMult: 1,
  outputMult: 1,
  useLiqProt: true,
  growLongPct: 101,
  shrinkLongPct: 99,
  growShortPct: 101,
  shrinkShortPct: 99
};
var inputConfig = [
  { id: "signalSource", type: "source", title: "Select L2 Indicator Signal", defval: "close" },
  { id: "inputMult", type: "float", title: "Input multiplier / reverse (-value)", defval: 1 },
  { id: "outputMult", type: "float", title: "Plot/Output multiplier", defval: 1 },
  { id: "useLiqProt", type: "bool", title: "Liquidity Safer active", defval: true },
  { id: "growLongPct", type: "float", title: "Grow for next long", defval: 101 },
  { id: "shrinkLongPct", type: "float", title: "Shrink for next long", defval: 99 },
  { id: "growShortPct", type: "float", title: "Grow for next short", defval: 101 },
  { id: "shrinkShortPct", type: "float", title: "Shrink for next short", defval: 99 }
];
var COL_LONG = "#4C9900";
var COL_SHORT = "#CC0000";
var COL_TRANSPARENT = String(color.new(color.black, 100));
var DEFAULT_PLOT = "#2962FF";
var LVL_OFF_LOW = 0;
var LVL_OFF_HIGH = 1e7;
var plotConfig = [
  { id: "plot0", title: "Signalinput", color: COL_LONG, lineWidth: 1, style: "cross" },
  { id: "plot1", title: "Signaloutput", color: COL_LONG, lineWidth: 1, style: "columns" },
  { id: "plot2", title: "Long release upper", color: DEFAULT_PLOT, lineWidth: 1, style: "cross", display: "none" },
  { id: "plot3", title: "Short release upper", color: DEFAULT_PLOT, lineWidth: 1, style: "cross", display: "none" },
  { id: "plot4", title: "Long release lower", color: DEFAULT_PLOT, lineWidth: 1, style: "cross", display: "none" },
  { id: "plot5", title: "Short release lower", color: DEFAULT_PLOT, lineWidth: 1, style: "cross", display: "none" },
  { id: "plot6", title: "Lock state", color: color.yellow, lineWidth: 1, style: "cross" },
  { id: "plot7", title: "Close (hidden)", color: DEFAULT_PLOT, lineWidth: 1, display: "none" }
];
var metadata = {
  title: "[Mad] Level2 Signalfilter Liquidity Protection",
  shortTitle: "[Mad] L2 Filter LiqProt",
  overlay: false,
  precision: 2,
  format: "price"
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.signalSource);
  const out = cfg.outputMult;
  const fin = (x) => Number.isFinite(x) ? x : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.signalSource) ? null : "source of another study",
    init() {
      const plots = Array.from({ length: 8 }, () => []);
      return {
        plots,
        steps: [],
        lists: [],
        series: plots,
        vars: {
          longUpper: LVL_OFF_LOW,
          longLower: LVL_OFF_HIGH,
          shortUpper: LVL_OFF_LOW,
          shortLower: LVL_OFF_HIGH,
          longActive: false,
          shortActive: false,
          filterBuy: 0,
          filterSell: 0
        }
      };
    },
    bar(s, i, bars) {
      const v = s.vars;
      const close = bars[i].close;
      const weightedSignal = value(bars[i]) * cfg.inputMult;
      const signal = gt(weightedSignal, 0) ? 1 : lt(weightedSignal, 0) ? -1 : 0;
      if (cfg.useLiqProt) {
        if (signal === 1 && !v.longActive) {
          v.longActive = true;
          v.longUpper = close * (cfg.growLongPct / 100);
          v.longLower = close * (cfg.shrinkLongPct / 100);
          v.filterBuy = 1;
        } else if (signal === 1 && v.longActive) {
          v.filterBuy = 0;
        } else if (signal === -1 && !v.shortActive) {
          v.shortActive = true;
          v.shortUpper = close * (cfg.growShortPct / 100);
          v.shortLower = close * (cfg.shrinkShortPct / 100);
          v.filterSell = -1;
        } else if (signal === -1 && v.shortActive) {
          v.filterSell = 0;
        } else if (signal === 0 && (v.shortActive || v.longActive)) {
          v.filterBuy = 0;
          v.filterSell = 0;
        }
      } else if (signal === 1) {
        v.filterBuy = 1;
      } else if (signal === -1) {
        v.filterSell = -1;
      } else {
        v.filterBuy = 0;
        v.filterSell = 0;
      }
      if (v.shortActive && (gt(close, v.shortUpper) || lt(close, v.shortLower))) {
        v.shortUpper = LVL_OFF_LOW;
        v.shortLower = LVL_OFF_HIGH;
        v.shortActive = false;
      }
      if (v.longActive && (gt(close, v.longUpper) || lt(close, v.longLower))) {
        v.longUpper = LVL_OFF_LOW;
        v.longLower = LVL_OFF_HIGH;
        v.longActive = false;
      }
      const filterOut = v.filterBuy > 0 ? 1 : v.filterSell < 0 ? -1 : 0;
      const signalColor = signal > 0 ? COL_LONG : signal < 0 ? COL_SHORT : color.yellow;
      const filterColor = filterOut > 0 ? COL_LONG : filterOut < 0 ? COL_SHORT : COL_TRANSPARENT;
      const t = bars[i].time;
      const p = s.plots;
      p[0][i] = { time: t, value: signal !== 0 ? fin(signal * out) : NaN, color: signalColor };
      p[1][i] = { time: t, value: filterOut !== 0 ? fin(filterOut * out) : 0, color: filterColor };
      p[2][i] = { time: t, value: eq(v.longUpper, LVL_OFF_LOW) ? NaN : fin(v.longUpper) };
      p[3][i] = { time: t, value: eq(v.shortUpper, LVL_OFF_LOW) ? NaN : fin(v.shortUpper) };
      p[4][i] = { time: t, value: eq(v.longLower, LVL_OFF_HIGH) ? NaN : fin(v.longLower) };
      p[5][i] = { time: t, value: eq(v.shortLower, LVL_OFF_HIGH) ? NaN : fin(v.shortLower) };
      p[6][i] = { time: t, value: v.longActive ? 1 : v.shortActive ? -1 : NaN };
      p[7][i] = { time: t, value: fin(close) };
    },
    result(s) {
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      const level = { color: "#787B86", linestyle: "dashed", linewidth: 1 };
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay,
          precision: metadata.precision,
          format: metadata.format
        },
        plots,
        hlines: [
          { value: 1 * out, options: { title: "Level +1", ...level } },
          { value: 0, options: { title: "Level 0", ...level } },
          { value: -1 * out, options: { title: "Level -1", ...level } }
        ]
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
var Level2SignalfilterLiquidityProtection = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  Level2SignalfilterLiquidityProtection,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
