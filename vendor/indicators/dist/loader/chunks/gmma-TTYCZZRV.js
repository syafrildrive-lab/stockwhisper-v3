import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/gmma.ts
import { taStep, color, timeframe } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  anchor: 0,
  showBreak: true,
  showSwing: true,
  showCon: false,
  uOccSwing: false,
  lookback: 6,
  emaFilter: false,
  t1: 3,
  t2: 5,
  t3: 8,
  t4: 10,
  t5: 12,
  t6: 15,
  i1: 30,
  i2: 35,
  i3: 40,
  i4: 45,
  i5: 50,
  i6: 60
};
var TRADER_KEYS = ["t1", "t2", "t3", "t4", "t5", "t6"];
var INVESTOR_KEYS = ["i1", "i2", "i3", "i4", "i5", "i6"];
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "anchor", type: "int", title: "Use alternate Anchor TimeFrame (0=none, max=1440 (mins,D,W)", defval: 0, min: 0, max: 1440 },
  { id: "showBreak", type: "bool", title: "Show Trend Break Arrow Alerts", defval: true },
  { id: "showSwing", type: "bool", title: "Show Swing Arrow Alerts", defval: true },
  { id: "showCon", type: "bool", title: "Give Only Fast+Slow Confluence Alerts", defval: false },
  { id: "uOccSwing", type: "bool", title: "Add Bar Colour Changes to Swing Alerts", defval: false },
  { id: "lookback", type: "int", title: "Alert Lookback Length", defval: 6 },
  { id: "emaFilter", type: "bool", title: "Filter Alerts with 200ema", defval: false },
  ...TRADER_KEYS.map((id, k) => ({
    id,
    type: "int",
    title: `Trader EMA ${k + 1} length`,
    defval: defaultInputs[id],
    min: 1
  })),
  ...INVESTOR_KEYS.map((id, k) => ({
    id,
    type: "int",
    title: `Investor EMA ${k + 1} length`,
    defval: defaultInputs[id],
    min: 1
  }))
];
var LIME = "#00FF00";
var RED = "#FF0000";
var AQUA = "#00FFFF";
var BLUE = "#0000FF";
var TRANSP = [15, 12, 9, 6, 3, 0];
var plotConfig = [
  ...TRANSP.map((tr, k) => ({ id: `plot${k}`, title: `Trader EMA ${k + 1}`, color: String(color.new(AQUA, tr)), lineWidth: 1 })),
  ...TRANSP.map((tr, k) => ({ id: `plot${k + 6}`, title: `Investor EMA ${k + 1}`, color: String(color.new(RED, tr)), lineWidth: 1 }))
];
var metadata = {
  title: "Guppy Multiple Moving Average",
  shortTitle: "GMMA",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function anchorMultiplier(anchor, tf) {
  if (tf === "")
    return 1;
  const info = timeframe.info(tf);
  const interval = info.multiplier;
  const r = Math.round(anchor / interval);
  if (info.isintraday) {
    return anchor === 0 || interval <= 0 || interval >= anchor || anchor > 1440 ? 1 : r > 1 ? r : 1;
  }
  return anchor === 0 || interval <= 0 || interval >= anchor || anchor > 52 ? 1 : r > 1 ? r : 1;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const { showBreak, showSwing, showCon, uOccSwing, lookback, emaFilter } = cfg;
  const lengths = [...TRADER_KEYS, ...INVESTOR_KEYS].map((k) => cfg[k]);
  const arrowColor = (c) => String(color.new(c, 20));
  const lime = arrowColor(LIME);
  const red = arrowColor(RED);
  const aqua = arrowColor(AQUA);
  const blue = arrowColor(BLUE);
  const sinceStep = (since, prev) => (isNaN(prev) ? 1 : prev) === 1 ? 0 : since + 1;
  const nzPos = (v) => (isNaN(v) ? 0 : v) > 0;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    // the chart timeframe (from the bar spacing without chart.timeframe) gives the Super Guppy length multiplier
    key: (bars, chart) => cfg.anchor === 0 ? "" : chartTimeframe(bars, chart),
    init(bars, chart) {
      const mult = anchorMultiplier(cfg.anchor, cfg.anchor === 0 ? "" : chartTimeframe(bars, chart));
      const byLength = /* @__PURE__ */ new Map();
      const emas = [];
      const ema = (len) => {
        let k = byLength.get(len);
        if (k === void 0) {
          k = emas.length;
          emas.push(taStep.ema(len));
          byLength.set(len, k);
        }
        return k;
      };
      const plotE = lengths.map(ema);
      const fastE = [3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23].map((l) => ema(l * mult));
      const slowE = [25, 28, 31, 34, 37, 40, 43, 46, 49, 52, 55, 58, 61, 64, 67, 70].map((l) => ema(l * mult));
      const ema200 = ema(200 * mult);
      const s = {
        emas,
        values: new Float64Array(emas.length),
        plotE,
        fastE,
        slowE,
        ema200,
        plots: lengths.map(() => []),
        arrows: [],
        steps: emas,
        vars: {
          buy: NaN,
          sell: NaN,
          buyBreak: NaN,
          sellBreak: NaN,
          sinceBuy: NaN,
          sinceSell: NaN,
          sinceBuyBreak: NaN,
          sinceSellBreak: NaN
        },
        lists: [],
        series: []
      };
      s.lists = [s.arrows];
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const t = bar.time;
      const x = value(bar);
      const ev = s.values;
      for (let k = 0; k < s.emas.length; k++)
        ev[k] = s.emas[k].step(x);
      for (let k = 0; k < s.plotE.length; k++)
        s.plots[k][i] = { time: t, value: ev[s.plotE[k]] };
      let sumF = 0;
      let colfastL = true;
      let colfastS = true;
      for (let k = 0; k < s.fastE.length; k++) {
        const e = ev[s.fastE[k]];
        sumF = sumF + e;
        if (k > 0) {
          const prev = ev[s.fastE[k - 1]];
          colfastL = colfastL && gt(prev, e);
          colfastS = colfastS && lt(prev, e);
        }
      }
      let sumS = 0;
      let colslowL = true;
      let colslowS = true;
      for (let k = 0; k < s.slowE.length; k++) {
        const e = ev[s.slowE[k]];
        sumS = sumS + e;
        if (k > 0) {
          const prev = ev[s.slowE[k - 1]];
          colslowL = colslowL && gt(prev, e);
          colslowS = colslowS && lt(prev, e);
        }
      }
      const emafast = sumF / 11;
      const emaslow = sumS / 16;
      const ema200 = ev[s.ema200];
      const v = s.vars;
      let b = gt(emafast, emaslow) && !colslowS && colfastL && (!showCon || colslowL) && (!emaFilter || gt(emafast, ema200)) ? nzPos(v.buy) ? v.buy + 1 : 1 : 0;
      let sl = lt(emafast, emaslow) && !colslowL && colfastS && (!showCon || colslowS) && (!emaFilter || lt(emafast, ema200)) ? nzPos(v.sell) ? v.sell + 1 : 1 : 0;
      const c1 = i > 0 ? bars[i - 1].close : NaN, o1 = i > 0 ? bars[i - 1].open : NaN;
      if (b > 1 && colfastL && uOccSwing && lt(c1, o1) && gt(bar.close, bar.open))
        b = 1;
      if (sl > 1 && colfastS && uOccSwing && gt(c1, o1) && lt(bar.close, bar.open))
        sl = 1;
      const bb = gt(emafast, emaslow) && !colslowS && (!emaFilter || gt(emafast, ema200)) ? nzPos(v.buyBreak) ? v.buyBreak + 1 : 1 : 0;
      const sb = lt(emafast, emaslow) && !colslowL && (!emaFilter || lt(emafast, ema200)) ? nzPos(v.sellBreak) ? v.sellBreak + 1 : 1 : 0;
      v.sinceBuy = sinceStep(v.sinceBuy, v.buy);
      v.sinceSell = sinceStep(v.sinceSell, v.sell);
      v.sinceBuyBreak = sinceStep(v.sinceBuyBreak, v.buyBreak);
      v.sinceSellBreak = sinceStep(v.sinceSellBreak, v.sellBreak);
      v.buy = b;
      v.sell = sl;
      v.buyBreak = bb;
      v.sellBreak = sb;
      if (showSwing && b === 1 && v.sinceBuy > lookback)
        s.arrows.push({ time: t, id: "arrow0", value: 1, color: lime });
      if (showSwing && sl === 1 && v.sinceSell > lookback)
        s.arrows.push({ time: t, id: "arrow1", value: -1, color: red });
      if (showBreak && bb === 1 && v.sinceSellBreak > lookback && v.sinceBuyBreak > lookback) {
        s.arrows.push({ time: t, id: "arrow2", value: 1, color: aqua });
      }
      if (showBreak && sb === 1 && v.sinceBuyBreak > lookback && v.sinceSellBreak > lookback) {
        s.arrows.push({ time: t, id: "arrow3", value: -1, color: blue });
      }
    },
    result(s) {
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        arrows: s.arrows.slice()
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
var GMMA = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  GMMA,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
