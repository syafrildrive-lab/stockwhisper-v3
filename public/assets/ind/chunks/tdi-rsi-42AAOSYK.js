import {
  PivotStep,
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/tdi-rsi.ts
import { taStep, str } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  rsiPeriod: 21,
  bandLength: 34,
  fastMALength: 7,
  slowMALength: 2,
  lbR: 5,
  lbL: 5,
  rangeUpper: 60,
  rangeLower: 5,
  plotBull: true,
  plotHiddenBull: false,
  plotBear: true,
  plotHiddenBear: false
};
var inputConfig = [
  { id: "rsiPeriod", type: "int", title: "RSI Period", defval: 21, min: 1 },
  { id: "bandLength", type: "int", title: "Band Length", defval: 34, min: 1 },
  { id: "fastMALength", type: "int", title: "Fast MA on RSI", defval: 7, min: 0 },
  { id: "slowMALength", type: "int", title: "Slow MA on RSI", defval: 2, min: 1 },
  { id: "lbR", type: "int", title: "Pivot Lookback Right", defval: 5 },
  { id: "lbL", type: "int", title: "Pivot Lookback Left", defval: 5 },
  { id: "rangeUpper", type: "int", title: "Max of Lookback Range", defval: 60 },
  { id: "rangeLower", type: "int", title: "Min of Lookback Range", defval: 5 },
  { id: "plotBull", type: "bool", title: "Plot Bullish", defval: true },
  { id: "plotHiddenBull", type: "bool", title: "Plot Hidden Bullish", defval: false },
  { id: "plotBear", type: "bool", title: "Plot Bearish", defval: true },
  { id: "plotHiddenBear", type: "bool", title: "Plot Hidden Bearish", defval: false }
];
var WHITE = "#FFFFFF";
var YELLOW = "#FFEB3B";
var AQUA = "#00BCD4";
var RED = "#FF5252";
var GREEN = "#4CAF50";
var BLUE = "#2196F3";
var HIDDEN_BULL_COLOR = "rgba(76, 175, 80, 0.2)";
var HIDDEN_BEAR_COLOR = "rgba(255, 82, 82, 0.2)";
var NONE_COLOR = "rgba(255, 255, 255, 0)";
var HLINE_COLOR = "#787B86";
var plotConfig = [
  { id: "plot0", title: "Upper Band", color: WHITE, lineWidth: 1 },
  { id: "plot1", title: "Lower Band", color: WHITE, lineWidth: 1 },
  { id: "plot2", title: "Middle of Bands", color: YELLOW, lineWidth: 1 },
  { id: "plot3", title: "Slow MA", color: AQUA, lineWidth: 2 },
  { id: "plot4", title: "Fast MA", color: RED, lineWidth: 1 },
  // the divergence plots are coloured per point (divergence colour or transparent); offset -lbR applied in the data
  { id: "plot5", title: "Regular Bullish", color: BLUE, lineWidth: 2 },
  { id: "plot6", title: "Hidden Bullish", color: BLUE, lineWidth: 2 },
  { id: "plot7", title: "Regular Bearish", color: BLUE, lineWidth: 2 },
  { id: "plot8", title: "Hidden Bearish", color: BLUE, lineWidth: 2 }
];
var hlineConfig = [
  { id: "hline_20", price: 20, title: "Level", color: HLINE_COLOR, linestyle: "dashed" },
  { id: "hline_80", price: 80, title: "Level", color: HLINE_COLOR, linestyle: "dashed" },
  { id: "hline_mid", price: 50, title: "Middle Line", color: HLINE_COLOR, linestyle: "dotted" },
  { id: "hline_ob", price: 70, title: "Overbought", color: HLINE_COLOR, linestyle: "dotted" },
  { id: "hline_os", price: 30, title: "Oversold", color: HLINE_COLOR, linestyle: "dotted" }
];
var BACKGROUND_FILL = "rgba(153, 21, 255, 0.02)";
var fillConfig = [
  { id: "fill_background", plot1: "hline_ob", plot2: "hline_os", color: BACKGROUND_FILL, title: "Background" }
];
var metadata = {
  title: "TDI - Traders Dynamic Index [Goldminds]",
  shortTitle: "TDIGM DIV Alerts",
  overlay: false
};
var alertConditions = [
  { id: "alert0", title: "Regular Bullish", message: "Long  @ {{close}}" },
  { id: "alert1", title: "Hidden Bullish", message: "Long  @ {{close}}" },
  { id: "alert2", title: "Regular Bearish", message: "Short  @ {{close}}" },
  { id: "alert3", title: "Hidden Bearish", message: "Short  @ {{close}}" }
];
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { lbR, lbL, rangeUpper, rangeLower } = cfg;
  const fastValid = Math.floor(cfg.fastMALength) > 0;
  return {
    init() {
      const s = {
        rsi: taStep.rsi(cfg.rsiPeriod),
        ma: new WindowSma(cfg.bandLength),
        sd: new WindowStdev(cfg.bandLength),
        fast: new WindowSma(cfg.fastMALength),
        slow: new WindowSma(cfg.slowMALength),
        pl: new PivotStep(lbL, lbR, false),
        ph: new PivotStep(lbL, lbR, true),
        osc: [],
        plFound: [],
        phFound: [],
        lines: Array.from({ length: 5 }, () => []),
        regBull: [],
        hidBull: [],
        regBear: [],
        hidBear: [],
        markers: [],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        alertCalls: [],
        steps: [],
        vars: { plBars: NaN, phBars: NaN, plLastOsc: NaN, plLastLow: NaN, phLastOsc: NaN, phLastHigh: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.rsi, s.ma, s.sd, s.fast, s.slow, s.pl, s.ph];
      s.lists = [s.markers, s.alertCalls, ...s.times];
      s.series = [s.osc, s.plFound, s.phFound, ...s.lines, s.regBull, s.hidBull, s.regBear, s.hidBear, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const t = bars[i].time;
      const r = s.rsi.step(bars[i].close);
      const ma = s.ma.step(r);
      const sd = s.sd.step(r);
      const up = ma + 1.6185 * sd;
      const dn = ma - 1.6185 * sd;
      const mid = (up + dn) / 2;
      const fastMA = fastValid ? s.fast.step(r) : taStep.sma().step(r, cfg.fastMALength);
      const osc = s.slow.step(r);
      s.osc[i] = osc;
      const time = bars[i].time;
      s.lines[0][i] = { time, value: up };
      s.lines[1][i] = { time, value: dn };
      s.lines[2][i] = { time, value: mid };
      s.lines[3][i] = { time, value: osc };
      s.lines[4][i] = { time, value: fastMA };
      const plFound = !isNaN(s.pl.step(i, osc));
      const phFound = !isNaN(s.ph.step(i, osc));
      s.plFound[i] = plFound;
      s.phFound[i] = phFound;
      s.regBull[i] = { time: t, value: NaN };
      s.hidBull[i] = { time: t, value: NaN };
      s.regBear[i] = { time: t, value: NaN };
      s.hidBear[i] = { time: t, value: NaN };
      const p = i - lbR;
      if (p >= 0 && p < i) {
        const pt = bars[p].time;
        s.regBull[p] = { time: pt, value: NaN };
        s.hidBull[p] = { time: pt, value: NaN };
        s.regBear[p] = { time: pt, value: NaN };
        s.hidBear[p] = { time: pt, value: NaN };
      }
      if (i > 0 && s.plFound[i - 1])
        v.plBars = 0;
      else if (!isNaN(v.plBars))
        v.plBars++;
      if (i > 0 && s.phFound[i - 1])
        v.phBars = 0;
      else if (!isNaN(v.phBars))
        v.phBars++;
      const plInRange = rangeLower <= v.plBars && v.plBars <= rangeUpper;
      const phInRange = rangeLower <= v.phBars && v.phBars <= rangeUpper;
      const closeStr = () => str.tostring(bars[i].close);
      let bullCond = false, hiddenBullCond = false, bearCond = false, hiddenBearCond = false;
      if (plFound) {
        const o = s.osc[p];
        const low = bars[p].low;
        bullCond = cfg.plotBull && lt(low, v.plLastLow) && gt(o, v.plLastOsc) && plInRange;
        hiddenBullCond = cfg.plotHiddenBull && gt(low, v.plLastLow) && lt(o, v.plLastOsc) && plInRange;
        s.regBull[p] = { time: bars[p].time, value: o, color: bullCond ? GREEN : NONE_COLOR };
        s.hidBull[p] = { time: bars[p].time, value: o, color: hiddenBullCond ? HIDDEN_BULL_COLOR : NONE_COLOR };
        if (bullCond && !isNaN(o)) {
          s.markers.push({
            time: bars[p].time,
            id: "shape0",
            position: "atPriceBottom",
            price: o,
            shape: "labelUp",
            color: GREEN,
            text: " Bull ",
            textColor: WHITE
          });
        }
        if (hiddenBullCond && !isNaN(o)) {
          s.markers.push({
            time: bars[p].time,
            id: "shape1",
            position: "atPriceBottom",
            price: o,
            shape: "labelUp",
            color: GREEN,
            text: " H Bull ",
            textColor: WHITE
          });
        }
        v.plLastOsc = o;
        v.plLastLow = low;
      }
      if (phFound) {
        const o = s.osc[p];
        const high = bars[p].high;
        bearCond = cfg.plotBear && gt(high, v.phLastHigh) && lt(o, v.phLastOsc) && phInRange;
        hiddenBearCond = cfg.plotHiddenBear && lt(high, v.phLastHigh) && gt(o, v.phLastOsc) && phInRange;
        s.regBear[p] = { time: bars[p].time, value: o, color: bearCond ? RED : NONE_COLOR };
        s.hidBear[p] = { time: bars[p].time, value: o, color: hiddenBearCond ? HIDDEN_BEAR_COLOR : NONE_COLOR };
        if (bearCond && !isNaN(o)) {
          s.markers.push({
            time: bars[p].time,
            id: "shape2",
            position: "atPriceTop",
            price: o,
            shape: "labelDown",
            color: RED,
            text: " Bear ",
            textColor: WHITE
          });
        }
        if (hiddenBearCond && !isNaN(o)) {
          s.markers.push({
            time: bars[p].time,
            id: "shape3",
            position: "atPriceTop",
            price: o,
            shape: "labelDown",
            color: RED,
            text: " H Bear ",
            textColor: WHITE
          });
        }
        v.phLastOsc = o;
        v.phLastHigh = high;
      }
      const f = s.flags;
      f[0][i] = bullCond;
      f[1][i] = hiddenBullCond;
      f[2][i] = bearCond;
      f[3][i] = hiddenBearCond;
      for (let k = 0; k < 4; k++)
        if (f[k][i])
          s.times[k].push(t);
      if (bullCond)
        s.alertCalls.push({ time: t, message: "Regular Bullish. Price " + closeStr(), freq: "once_per_bar" });
      if (hiddenBullCond)
        s.alertCalls.push({ time: t, message: "Hidden Bullish. Price " + closeStr(), freq: "once_per_bar" });
      if (bearCond)
        s.alertCalls.push({ time: t, message: "Regular Bearish. Price " + closeStr(), freq: "once_per_bar" });
      if (hiddenBearCond)
        s.alertCalls.push({ time: t, message: "Hidden Bearish. Price " + closeStr(), freq: "once_per_bar" });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.lines[0].slice(),
          plot1: s.lines[1].slice(),
          plot2: s.lines[2].slice(),
          plot3: s.lines[3].slice(),
          plot4: s.lines[4].slice(),
          plot5: s.regBull.slice(),
          plot6: s.hidBull.slice(),
          plot7: s.regBear.slice(),
          plot8: s.hidBear.slice()
        },
        hlines: hlineConfig.map((h) => ({ id: h.id, value: h.price, options: { title: h.title, color: h.color, linestyle: h.linestyle } })),
        fills: [{ plot1: "hline_ob", plot2: "hline_os", options: { title: "Background", color: BACKGROUND_FILL } }],
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1])),
        alertCalls: s.alertCalls.slice()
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
var TdiRsi = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, hlineConfig, fillConfig, alertConditions, hasAlertFunction };
export {
  TdiRsi,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hasAlertFunction,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
