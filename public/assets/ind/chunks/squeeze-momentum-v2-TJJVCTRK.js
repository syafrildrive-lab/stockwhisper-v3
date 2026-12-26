import {
  backgroundColorOf,
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  LinregStep,
  PivotStep,
  WindowExtreme,
  WindowSma,
  WindowSum,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/squeeze-momentum-v2.ts
import { taCore, taStep, color } from "oakscriptjs";
var defaultInputs = {
  bbLength: 20,
  bbMult: 2,
  kcLength: 20,
  kcMult: 1.5,
  useTrueRange: true,
  signalPeriod: 5,
  showDiv: true,
  showPriceDiv: true,
  lookbackRight: 5,
  lookbackLeft: 5,
  rangeUpper: 60,
  rangeLower: 5
};
var G_SQZ = "Squeeze Settings";
var G_SIG = "Signal Settings";
var G_DIV = "Divergence Settings";
var inputConfig = [
  { id: "bbLength", type: "int", title: "BB Length", defval: 20, min: 1, group: G_SQZ },
  { id: "bbMult", type: "float", title: "BB MultFactor", defval: 2, min: 0.1, step: 0.1, group: G_SQZ },
  { id: "kcLength", type: "int", title: "KC Length", defval: 20, min: 1, group: G_SQZ },
  { id: "kcMult", type: "float", title: "KC MultFactor", defval: 1.5, min: 0.1, step: 0.1, group: G_SQZ },
  { id: "useTrueRange", type: "bool", title: "Use TrueRange (KC)", defval: true, group: G_SQZ },
  { id: "signalPeriod", type: "int", title: "Signal Length", defval: 5, min: 1, group: G_SIG },
  { id: "showDiv", type: "bool", title: "Show Divergences in Pane", defval: true, group: G_DIV },
  { id: "showPriceDiv", type: "bool", title: "Show Divergences on Price Chart", defval: true, group: G_DIV },
  { id: "lookbackRight", type: "int", title: "Pivot Lookback Right", defval: 5, min: 1, group: G_DIV, tooltip: "Number of bars to the right of a pivot" },
  { id: "lookbackLeft", type: "int", title: "Pivot Lookback Left", defval: 5, min: 1, group: G_DIV, tooltip: "Number of bars to the left of a pivot" },
  { id: "rangeUpper", type: "int", title: "Max Lookback Range", defval: 60, min: 1, group: G_DIV, tooltip: "Maximum bars to look back for divergence" },
  { id: "rangeLower", type: "int", title: "Min Lookback Range", defval: 5, min: 1, group: G_DIV, tooltip: "Minimum bars to look back for divergence" }
];
var BULL_COLOR = "#089981";
var BEAR_COLOR = "#f23645";
var SQZ_ON_COLOR = "#000000";
var SQZ_OFF_COLOR = "#787b86";
var NO_SQZ_COLOR = "#2196f3";
var FG = foregroundColorOf();
var plotConfig = [
  { id: "plot0", title: "Squeeze Dots", color: NO_SQZ_COLOR, lineWidth: 2, style: "cross" },
  { id: "plot1", title: "Momentum", color: BULL_COLOR, lineWidth: 2, style: "columns" },
  { id: "plot2", title: "Zero Line", color: String(color.new(FG, 80)), lineWidth: 1 },
  { id: "plot3", title: "Signal", color: String(color.new(FG, 30)), lineWidth: 1 }
];
var fillConfig = [
  { id: "fill0", plot1: "plot1", plot2: "plot2", title: "Plots Background" }
];
var metadata = {
  title: "Squeeze Momentum V2 with Divergence",
  shortTitle: "SQZ Divergence",
  overlay: false
};
var alertConditions = [
  { id: "alert0", title: "Regular Bullish Divergence", message: "Bullish divergence detected on SQZ" },
  { id: "alert1", title: "Regular Bearish Divergence", message: "Bearish divergence detected on SQZ" },
  { id: "alert2", title: "Squeeze Started", message: "BB has entered KC" },
  { id: "alert3", title: "Squeeze Released", message: "BB has exited KC" }
];
var MAX_LINES = 50;
var MAX_LABELS = 50;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var at = (arr, j) => j >= 0 && j < arr.length ? arr[j] : NaN;
var L = (bars, j) => j >= 0 ? bars[j].low : NaN;
var H = (bars, j) => j >= 0 ? bars[j].high : NaN;
var time = (bars, j) => bars[j].time;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const bullClear = String(color.new(BULL_COLOR, 100));
  const bearClear = String(color.new(BEAR_COLOR, 100));
  const bullFaded = String(color.new(BULL_COLOR, 50));
  const bearFaded = String(color.new(BEAR_COLOR, 50));
  const rb = cfg.lookbackRight;
  const bbLen = Math.floor(cfg.bbLength);
  return {
    init(_bars, chart) {
      const fg = foregroundColorOf(chart);
      taCore.sma([], cfg.bbLength);
      taCore.stdev([], cfg.bbLength);
      const basisSum = new WindowSum(cfg.bbLength);
      const squares = new WindowSum(cfg.bbLength);
      const kcSma = new WindowSma(cfg.kcLength);
      const tr = taStep.tr(false);
      const rangeSma = new WindowSma(cfg.kcLength);
      const hh = new WindowExtreme(false, cfg.kcLength);
      const ll = new WindowExtreme(true, cfg.kcLength);
      const lr = new LinregStep(cfg.kcLength, 0);
      const sigSma = new WindowSma(cfg.signalPeriod);
      const ph = new PivotStep(cfg.lookbackLeft, cfg.lookbackRight, true);
      const pl = new PivotStep(cfg.lookbackLeft, cfg.lookbackRight, false);
      const s = {
        fg,
        bgClear: String(color.new(backgroundColorOf(chart), 100)),
        zeroColor: String(color.new(fg, 80)),
        sigColor: String(color.new(fg, 30)),
        basisSum,
        squares,
        kcSma,
        tr,
        rangeSma,
        hh,
        ll,
        lr,
        sigSma,
        ph,
        pl,
        val: [],
        pTop: [],
        pBot: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        topValue: [],
        bottomValue: [],
        topColor: [],
        bottomColor: [],
        lines: [],
        labels: [],
        markers: [],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [basisSum, squares, kcSma, tr, rangeSma, hh, ll, lr, sigSma, ph, pl],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.lines, s.labels, s.markers, ...s.times];
      s.series = [
        s.val,
        s.pTop,
        s.pBot,
        s.plot0,
        s.plot1,
        s.plot2,
        s.plot3,
        s.topValue,
        s.bottomValue,
        s.topColor,
        s.bottomColor,
        ...s.flags
      ];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const val = s.val;
      const pTop = s.pTop;
      const pBot = s.pBot;
      const c = b.close;
      const basis = s.basisSum.step(c) / bbLen;
      const variance = s.squares.step(Number.isFinite(c) ? c * c : NaN) / bbLen - basis * basis;
      const dev = (Number.isNaN(variance) ? NaN : variance > 0 ? Math.sqrt(variance) : 0) * cfg.bbMult;
      const ma = cfg.kcLength === cfg.bbLength ? basis : s.kcSma.step(b.close);
      const trv = s.tr.step(b.high, b.low, b.close);
      const rangema = s.rangeSma.step(cfg.useTrueRange ? trv : b.high - b.low);
      const upperBB = basis + dev;
      const lowerBB = basis - dev;
      const upperKC = ma + rangema * cfg.kcMult;
      const lowerKC = ma - rangema * cfg.kcMult;
      const sqzOn = gt(lowerBB, lowerKC) && lt(upperBB, upperKC);
      const sqzOff = lt(lowerBB, lowerKC) && gt(upperBB, upperKC);
      const hh = s.hh.step(b.high);
      const ll = s.ll.step(b.low);
      const avgValue = ((hh + ll) / 2 + ma) / 2;
      const v = s.lr.step(b.close - avgValue);
      val[i] = v;
      const sig = s.sigSma.step(v);
      pTop[i] = s.ph.step(i, v);
      pBot[i] = s.pl.step(i, v);
      const addLine = (l) => s.lines.push(l);
      const addLabel = (l) => s.labels.push(l);
      const p = i - rb;
      let bullDiv = false;
      let bearDiv = false;
      let hiddenBullDiv = false;
      let hiddenBearDiv = false;
      if (!isNaN(pBot[i])) {
        for (let k = cfg.rangeLower; k <= cfg.rangeUpper; k++) {
          const q = i - k - rb;
          if (!isNaN(at(pBot, i - k)) && gt(at(val, p), at(val, q)) && lt(L(bars, p), L(bars, q))) {
            bullDiv = true;
            if (cfg.showDiv)
              addLine({ time1: time(bars, q), price1: val[q], time2: time(bars, p), price2: val[p], color: BULL_COLOR, width: 2 });
            if (cfg.showPriceDiv) {
              addLine({ time1: time(bars, q), price1: L(bars, q), time2: time(bars, p), price2: L(bars, p), color: BULL_COLOR, width: 2, forceOverlay: true });
              addLabel({ time: time(bars, p), price: L(bars, p), text: "Bull", color: bullClear, textColor: BULL_COLOR, style: "label_up", size: "small", forceOverlay: true });
            }
            break;
          }
        }
      }
      if (!isNaN(pTop[i])) {
        for (let k = cfg.rangeLower; k <= cfg.rangeUpper; k++) {
          const q = i - k - rb;
          if (!isNaN(at(pTop, i - k)) && lt(at(val, p), at(val, q)) && gt(H(bars, p), H(bars, q))) {
            bearDiv = true;
            if (cfg.showDiv)
              addLine({ time1: time(bars, q), price1: val[q], time2: time(bars, p), price2: val[p], color: BEAR_COLOR, width: 2 });
            if (cfg.showPriceDiv) {
              addLine({ time1: time(bars, q), price1: H(bars, q), time2: time(bars, p), price2: H(bars, p), color: BEAR_COLOR, width: 2, forceOverlay: true });
              addLabel({ time: time(bars, p), price: H(bars, p), text: "Bear", color: bearClear, textColor: BEAR_COLOR, style: "label_down", size: "small", forceOverlay: true });
            }
            break;
          }
        }
      }
      if (!isNaN(pBot[i])) {
        for (let k = cfg.rangeLower; k <= cfg.rangeUpper; k++) {
          const q = i - k - rb;
          if (!isNaN(at(pBot, i - k)) && lt(at(val, p), at(val, q)) && gt(L(bars, p), L(bars, q))) {
            hiddenBullDiv = true;
            if (cfg.showPriceDiv) {
              addLabel({ time: time(bars, p), price: L(bars, p), text: "H-Bull", color: bullClear, textColor: BULL_COLOR, style: "label_up", size: "tiny", forceOverlay: true });
            }
            break;
          }
        }
      }
      if (!isNaN(pTop[i])) {
        for (let k = cfg.rangeLower; k <= cfg.rangeUpper; k++) {
          const q = i - k - rb;
          if (!isNaN(at(pTop, i - k)) && gt(at(val, p), at(val, q)) && lt(H(bars, p), H(bars, q))) {
            hiddenBearDiv = true;
            if (cfg.showPriceDiv) {
              addLabel({ time: time(bars, p), price: H(bars, p), text: "H-Bear", color: bearClear, textColor: BEAR_COLOR, style: "label_down", size: "tiny", forceOverlay: true });
            }
            break;
          }
        }
      }
      s.flags[0][i] = bullDiv;
      s.flags[1][i] = bearDiv;
      s.flags[2][i] = sqzOn;
      s.flags[3][i] = sqzOff;
      if (bullDiv)
        s.times[0].push(time(bars, i));
      if (bearDiv)
        s.times[1].push(time(bars, i));
      if (sqzOn)
        s.times[2].push(time(bars, i));
      if (sqzOff)
        s.times[3].push(time(bars, i));
      if (cfg.showDiv && p >= 0 && !isNaN(val[p])) {
        const t2 = time(bars, p);
        const y = val[p];
        const fg = s.fg;
        if (bullDiv)
          s.markers.push({ id: "shape0", time: t2, position: "atPriceBottom", price: y, shape: "labelUp", color: BULL_COLOR, text: "Bull", textColor: fg, size: "tiny" });
        if (bearDiv)
          s.markers.push({ id: "shape1", time: t2, position: "atPriceTop", price: y, shape: "labelDown", color: BEAR_COLOR, text: "Bear", textColor: fg, size: "tiny" });
        if (hiddenBullDiv)
          s.markers.push({ id: "shape2", time: t2, position: "atPriceMiddle", price: y, shape: "diamond", color: BULL_COLOR, text: "H-Bull", textColor: fg, size: "tiny" });
        if (hiddenBearDiv)
          s.markers.push({ id: "shape3", time: t2, position: "atPriceMiddle", price: y, shape: "diamond", color: BEAR_COLOR, text: "H-Bear", textColor: fg, size: "tiny" });
      }
      const t = time(bars, i);
      const prev = i > 0 && !isNaN(val[i - 1]) ? val[i - 1] : 0;
      const valColor = gt(v, 0) ? gt(v, prev) ? BULL_COLOR : bullFaded : lt(v, prev) ? BEAR_COLOR : bearFaded;
      const noSqz = !sqzOn && !sqzOff;
      const sqzColor = noSqz ? NO_SQZ_COLOR : sqzOn ? SQZ_ON_COLOR : SQZ_OFF_COLOR;
      s.plot0[i] = { time: t, value: 0, color: sqzColor };
      s.plot1[i] = { time: t, value: v, color: valColor };
      s.plot2[i] = { time: t, value: 0, color: s.zeroColor };
      s.plot3[i] = { time: t, value: sig, color: s.sigColor };
      s.topValue[i] = isNaN(v) ? NaN : Math.max(v, 0);
      s.bottomValue[i] = isNaN(v) ? NaN : Math.min(v, 0);
      s.topColor[i] = gt(v, 0) ? BULL_COLOR : s.bgClear;
      s.bottomColor[i] = gt(v, 0) ? s.bgClear : BEAR_COLOR;
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice() },
        fills: [
          {
            id: "fill0",
            plot1: "plot1",
            plot2: "plot2",
            options: { title: "Plots Background" },
            gradient: { topValue: s.topValue.slice(), bottomValue: s.bottomValue.slice(), topColor: s.topColor.slice(), bottomColor: s.bottomColor.slice() }
          }
        ],
        markers: s.markers.slice(),
        labels: s.labels.slice(-MAX_LABELS),
        lines: s.lines.slice(-MAX_LINES),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var SqueezeMomentumV2 = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, fillConfig, alertConditions };
export {
  SqueezeMomentumV2,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig
};
