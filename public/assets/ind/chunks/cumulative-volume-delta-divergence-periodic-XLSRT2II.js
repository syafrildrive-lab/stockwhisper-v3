import {
  PivotStep,
  WindowSum,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cumulative-volume-delta-divergence-periodic.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  n: 2,
  period: 21,
  cumMode: "Periodic",
  ultraData: false,
  market: "Forex",
  showLabel: "Yes"
};
var inputConfig = [
  { id: "n", type: "int", title: "Divergence Fractal Periods", defval: 2, min: 1, group: "Logic Setting" },
  { id: "period", type: "int", title: "CVD Period", defval: 21, group: "Logic Setting" },
  { id: "cumMode", type: "string", title: "Cumulative Mode", defval: "Periodic", options: ["Periodic", "EMA"], group: "Logic Setting" },
  { id: "ultraData", type: "bool", title: "", defval: false, inline: "Data", group: "Logic Setting" },
  { id: "market", type: "string", title: "Market Ultra Data", defval: "Forex", options: ["Forex", "Crypto", "Stock"], inline: "Data", group: "Logic Setting" },
  { id: "showLabel", type: "string", title: "Show Label", defval: "Yes", options: ["Yes", "No"], group: "display Setting" }
];
var UP = "rgba(76, 175, 79, 0.5)";
var DOWN = "rgba(255, 82, 82, 0.5)";
var BULL_LINE = "rgb(21, 151, 25)";
var BEAR_LINE = "rgb(212, 44, 44)";
var GREEN = "#4CAF50";
var RED = "#FF5252";
var plotConfig = [
  { id: "plot0", title: "Show Cumulative Vol Delta", color: UP, lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "Cumulative Volume Delta Divergence [TradingFinder] Periodic EMA",
  shortTitle: "CVD Divergence Oscillator",
  overlay: false
};
var MAX_OBJECTS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function newObject(list, held, l) {
  list.push(l);
  if (list.length > MAX_OBJECTS + 5) {
    for (let k = 0; k < list.length && list.length > MAX_OBJECTS; ) {
      if (held.has(list[k]))
        k++;
      else
        list.splice(k, 1);
    }
  }
  return l;
}
function hold(held, before, now) {
  if (before)
    held.delete(before);
  held.add(now);
  return now;
}
var histAt = (hist, k) => !isNaN(k) && k >= 0 && Number.isFinite(hist[k]) ? hist[k] : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = Math.trunc(cfg.n);
  const truthy = (v) => !isNaN(v) && v !== 0;
  const withLabels = cfg.showLabel === "Yes";
  return {
    init() {
      if (cfg.ultraData) {
        throw new Error('Cumulative Volume Delta Divergence: "Ultra Data" needs the volume of the same ticker on other exchanges (other symbols), which the chart bars do not have');
      }
      const s = {
        sum: cfg.cumMode === "Periodic" ? new WindowSum(cfg.period) : null,
        histEma: cfg.cumMode === "EMA" ? taStep.ema(cfg.period) : null,
        ema: taStep.ema(50),
        upPivot: new PivotStep(n, n, true),
        downPivot: new PivotStep(n, n, false),
        hist: [],
        plot0: [],
        steps: [],
        vars: {
          lines: [],
          labels: [],
          held: /* @__PURE__ */ new Set(),
          buLine: null,
          buLineOnChart: null,
          beLine: null,
          beLineOnChart: null,
          buLabel: null,
          buLabelOnChart: null,
          beLabel: null,
          beLabelOnChart: null,
          highLast: NaN,
          highPer: NaN,
          lowLast: NaN,
          lowPer: NaN
        },
        lists: [],
        series: []
      };
      for (const m of [s.sum, s.histEma, s.ema, s.upPivot, s.downPivot])
        if (m)
          s.steps.push(m);
      s.series = [s.hist, s.plot0];
      return s;
    },
    copyVars: (v) => ({ ...v, lines: v.lines.slice(), labels: v.labels.slice(), held: new Set(v.held) }),
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const volume = b.volume ?? NaN;
      const buying = volume * ((b.close - b.low) / (b.high - b.low));
      const selling = volume * ((b.high - b.close) / (b.high - b.low));
      const delta = buying - selling;
      const hist = s.sum ? s.sum.step(delta) : s.histEma ? s.histEma.step(delta) : NaN;
      s.hist[i] = hist;
      const ema = s.ema.step(b.close);
      const upPivot = s.upPivot.step(i, b.high);
      const downPivot = s.downPivot.step(i, b.low);
      const closeN = i >= n ? bars[i - n].close : NaN;
      const upFractal = truthy(upPivot) && gt(closeN, ema);
      const downFractal = truthy(downPivot) && lt(closeN, ema);
      if (upFractal) {
        v.highPer = v.highLast;
        v.highLast = i - n;
      }
      if (downFractal) {
        v.lowPer = v.lowLast;
        v.lowLast = i - n;
      }
      const { highLast, highPer, lowLast, lowPer } = v;
      const highLastHist = histAt(s.hist, highLast);
      const highPerHist = histAt(s.hist, highPer);
      const bearish = gt(highLastHist, 0) && gt(highPerHist, 0) && gt(highLast + 30, i) && lt(highLast - highPer, 30) ? gt(bars[highLast].high, bars[highPer].high) && lt(highLastHist, highPerHist) : false;
      const lowLastHist = histAt(s.hist, lowLast);
      const lowPerHist = histAt(s.hist, lowPer);
      const bullish = lt(lowLastHist, 0) && lt(lowPerHist, 0) && gt(lowLast + 30, i) && lt(lowLast - lowPer, 30) ? lt(bars[lowLast].low, bars[lowPer].low) && gt(lowLastHist, lowPerHist) : false;
      if (bullish) {
        v.buLine = hold(v.held, v.buLine, newObject(v.lines, v.held, { x1: lowPer, y1: lowPerHist, x2: lowLast, y2: lowLastHist, color: BULL_LINE, overlay: false }));
        if (withLabels)
          v.buLabel = hold(v.held, v.buLabel, newObject(v.labels, v.held, { x: lowLast, y: lowLastHist, bull: true, overlay: false }));
        v.buLineOnChart = hold(v.held, v.buLineOnChart, newObject(v.lines, v.held, {
          x1: lowPer,
          y1: bars[lowPer].low,
          x2: lowLast,
          y2: bars[lowLast].low,
          color: BULL_LINE,
          overlay: true
        }));
        if (withLabels)
          v.buLabelOnChart = hold(v.held, v.buLabelOnChart, newObject(v.labels, v.held, { x: lowLast, y: bars[lowLast].low, bull: true, overlay: true }));
      }
      if (bearish) {
        v.beLine = hold(v.held, v.beLine, newObject(v.lines, v.held, { x1: highPer, y1: highPerHist, x2: highLast, y2: highLastHist, color: BEAR_LINE, overlay: false }));
        if (withLabels)
          v.beLabel = hold(v.held, v.beLabel, newObject(v.labels, v.held, { x: highLast, y: highLastHist, bull: false, overlay: false }));
        v.beLineOnChart = hold(v.held, v.beLineOnChart, newObject(v.lines, v.held, {
          x1: highPer,
          y1: bars[highPer].high,
          x2: highLast,
          y2: bars[highLast].high,
          color: BEAR_LINE,
          overlay: true
        }));
        if (withLabels)
          v.beLabelOnChart = hold(v.held, v.beLabelOnChart, newObject(v.labels, v.held, { x: highLast, y: bars[highLast].high, bull: false, overlay: true }));
      }
      const value = histAt(s.hist, i);
      s.plot0[i] = { time: b.time, value, color: gt(value, 0) ? UP : lt(value, 0) ? DOWN : "transparent" };
    },
    result(s, bars) {
      const T = (index) => bars[index].time;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        lines: s.vars.lines.map((l) => ({
          time1: T(l.x1),
          price1: l.y1,
          time2: T(l.x2),
          price2: l.y2,
          color: l.color,
          width: 2,
          ...l.overlay ? { forceOverlay: true } : {}
        })),
        labels: s.vars.labels.map((l) => ({
          time: T(l.x),
          price: l.y,
          text: l.bull ? "+RD" : "-RD",
          color: l.bull ? GREEN : RED,
          textColor: "#FFFFFF",
          size: "tiny",
          style: l.bull ? "label_up" : "label_down",
          ...l.overlay ? { forceOverlay: true } : {}
        }))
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
var CumulativeVolumeDeltaDivergencePeriodic = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CumulativeVolumeDeltaDivergencePeriodic,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
