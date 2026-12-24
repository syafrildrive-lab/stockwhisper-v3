import {
  PivotStep,
  WindowExtreme,
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/macd-divergence.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  fastLength: 12,
  slowLength: 26,
  signalLength: 9,
  oscMaType: "EMA",
  signalMaType: "EMA",
  pivotLookback: 5,
  pivotLookbackLeft: 5,
  rangeUpper: 60,
  rangeLower: 5,
  dontTouchZero: true,
  plotBull: true,
  plotBear: true,
  plotHiddenBull: false,
  plotHiddenBear: false,
  src: "close"
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "Fast Length", defval: 12 },
  { id: "slowLength", type: "int", title: "Slow Length", defval: 26 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "signalLength", type: "int", title: "Signal Smoothing", defval: 9, min: 1, max: 50 },
  { id: "oscMaType", type: "string", title: "Oscillator MA Type", defval: "EMA", options: ["SMA", "EMA"] },
  { id: "signalMaType", type: "string", title: "Signal Line MA Type", defval: "EMA", options: ["SMA", "EMA"] },
  { id: "dontTouchZero", type: "bool", title: "Don't touch the zero line?", defval: true },
  { id: "pivotLookback", type: "int", title: "Pivot Lookback Right", defval: 5 },
  { id: "pivotLookbackLeft", type: "int", title: "Pivot Lookback Left", defval: 5 },
  { id: "rangeUpper", type: "int", title: "Max of Lookback Range", defval: 60 },
  { id: "rangeLower", type: "int", title: "Min of Lookback Range", defval: 5 },
  { id: "plotBull", type: "bool", title: "Plot Bullish", defval: true },
  { id: "plotBear", type: "bool", title: "Plot Bearish", defval: true },
  { id: "plotHiddenBull", type: "bool", title: "Plot Hidden Bullish", defval: false },
  { id: "plotHiddenBear", type: "bool", title: "Plot Hidden Bearish", defval: false }
];
var BULL_COLOR = "#4CAF50";
var BEAR_COLOR = "#FF5252";
var HIDDEN_BULL_COLOR = "rgba(76,175,80,0.20)";
var HIDDEN_BEAR_COLOR = "rgba(255,82,82,0.20)";
var NONE_COLOR = "rgba(255,255,255,0)";
var TEXT_COLOR = "#FFFFFF";
var plotConfig = [
  { id: "plot0", title: "MACD", color: "#2962FF", lineWidth: 1 },
  { id: "plot1", title: "Signal", color: "#FF6D00", lineWidth: 1 },
  { id: "plot2", title: "Histogram", color: "#26A69A", lineWidth: 4, style: "columns" },
  { id: "regBull", title: "Regular Bullish", color: BULL_COLOR, lineWidth: 2 },
  { id: "regBear", title: "Regular Bearish", color: BEAR_COLOR, lineWidth: 2 },
  { id: "hidBull", title: "Hidden Bullish", color: HIDDEN_BULL_COLOR, lineWidth: 2 },
  { id: "hidBear", title: "Hidden Bearish", color: HIDDEN_BEAR_COLOR, lineWidth: 2 }
];
var metadata = {
  title: "MACD Divergence",
  shortTitle: "MACDDiv",
  overlay: false
};
function study(inputs) {
  const {
    fastLength,
    slowLength,
    signalLength,
    oscMaType,
    signalMaType,
    pivotLookback,
    pivotLookbackLeft,
    rangeUpper,
    rangeLower,
    dontTouchZero,
    plotBull,
    plotBear,
    plotHiddenBull,
    plotHiddenBear,
    src
  } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const lbR = pivotLookback;
  const lbL = pivotLookbackLeft;
  const maStep = (type, length) => type === "SMA" ? new WindowSma(length) : taStep.ema(length);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const s = {
        // Pine: fast_ma / slow_ma with sma_source, signal with sma_signal
        fast: maStep(oscMaType, fastLength),
        slow: maStep(oscMaType, slowLength),
        sig: maStep(signalMaType, signalLength),
        pl: new PivotStep(lbL, lbR, false),
        ph: new PivotStep(lbL, lbR, true),
        // Pine: priceHHZero = highest(osc, lbL+lbR+5), priceLLZero = lowest(osc, lbL+lbR+5)
        hh: new WindowExtreme(false, lbL + lbR + 5),
        ll: new WindowExtreme(true, lbL + lbR + 5),
        macdArr: [],
        hist: [],
        plFound: [],
        phFound: [],
        macdPlot: [],
        sigPlot: [],
        histPlot: [],
        regBullPlot: [],
        regBearPlot: [],
        hidBullPlot: [],
        hidBearPlot: [],
        markers: [],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        // bull, bear, hidden bull, hidden bear
        steps: [],
        vars: { plBars: NaN, phBars: NaN, plLastOsc: NaN, plLastLow: NaN, phLastOsc: NaN, phLastHigh: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.fast, s.slow, s.sig, s.pl, s.ph, s.hh, s.ll];
      s.lists = [s.markers, ...s.times];
      s.series = [
        s.macdArr,
        s.hist,
        s.plFound,
        s.phFound,
        s.macdPlot,
        s.sigPlot,
        s.histPlot,
        s.regBullPlot,
        s.regBearPlot,
        s.hidBullPlot,
        s.hidBearPlot,
        ...s.flags
      ];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const t = b.time;
      const x = value(b);
      const macd = s.fast.step(x) - s.slow.step(x);
      const signal = s.sig.step(macd);
      const h = macd - signal;
      s.macdArr[i] = macd;
      s.hist[i] = h;
      s.macdPlot[i] = { time: t, value: macd };
      s.sigPlot[i] = { time: t, value: signal };
      const prev = i > 0 ? s.hist[i - 1] : NaN;
      const grow = prev < h;
      const color = h >= 0 ? grow ? "#26A69A" : "#B2DFDB" : grow ? "#FFCDD2" : "#FF5252";
      s.histPlot[i] = { time: t, value: h, color };
      const plFound = !Number.isNaN(s.pl.step(i, macd));
      const phFound = !Number.isNaN(s.ph.step(i, macd));
      s.plFound[i] = plFound;
      s.phFound[i] = phFound;
      const hhZero = s.hh.step(macd);
      const llZero = s.ll.step(macd);
      const na = { time: t, value: NaN };
      s.regBullPlot[i] = na;
      s.regBearPlot[i] = na;
      s.hidBullPlot[i] = na;
      s.hidBearPlot[i] = na;
      const p = i - lbR;
      if (p >= 0 && p < i) {
        const back = { time: bars[p].time, value: NaN };
        s.regBullPlot[p] = back;
        s.regBearPlot[p] = back;
        s.hidBullPlot[p] = back;
        s.hidBearPlot[p] = back;
      }
      if (i > 0 && s.plFound[i - 1])
        v.plBars = 0;
      else if (!Number.isNaN(v.plBars))
        v.plBars++;
      if (i > 0 && s.phFound[i - 1])
        v.phBars = 0;
      else if (!Number.isNaN(v.phBars))
        v.phBars++;
      const plInRange = rangeLower <= v.plBars && v.plBars <= rangeUpper;
      const phInRange = rangeLower <= v.phBars && v.phBars <= rangeUpper;
      let bullCond = false;
      let hiddenBullCond = false;
      let bearCond = false;
      let hiddenBearCond = false;
      if (plFound) {
        const osc = s.macdArr[p];
        const low = bars[p].low;
        const oscHL = osc > v.plLastOsc && plInRange && osc < 0;
        const priceLL = low < v.plLastLow;
        const blowzero = dontTouchZero ? hhZero < 0 : true;
        bullCond = plotBull && priceLL && oscHL && blowzero;
        const oscLL = osc < v.plLastOsc && plInRange;
        const priceHL = low > v.plLastLow;
        hiddenBullCond = plotHiddenBull && priceHL && oscLL;
        s.regBullPlot[p] = { time: bars[p].time, value: osc, color: bullCond ? BULL_COLOR : NONE_COLOR };
        s.hidBullPlot[p] = { time: bars[p].time, value: osc, color: hiddenBullCond ? HIDDEN_BULL_COLOR : NONE_COLOR };
        if (bullCond)
          s.markers.push({ time: bars[p].time, position: "atPriceBottom", price: osc, shape: "labelUp", color: BULL_COLOR, text: " Bull ", textColor: TEXT_COLOR, id: "shape0" });
        if (hiddenBullCond)
          s.markers.push({ time: bars[p].time, position: "atPriceBottom", price: osc, shape: "labelUp", color: BULL_COLOR, text: " H Bull ", textColor: TEXT_COLOR, id: "shape1" });
        v.plLastOsc = osc;
        v.plLastLow = low;
      }
      if (phFound) {
        const osc = s.macdArr[p];
        const high = bars[p].high;
        const oscLH = osc < v.phLastOsc && phInRange && osc > 0;
        const priceHH = high > v.phLastHigh;
        const bearzero = dontTouchZero ? llZero > 0 : true;
        bearCond = plotBear && priceHH && oscLH && bearzero;
        const oscHH = osc > v.phLastOsc && phInRange;
        const priceLH = high < v.phLastHigh;
        hiddenBearCond = plotHiddenBear && priceLH && oscHH;
        s.regBearPlot[p] = { time: bars[p].time, value: osc, color: bearCond ? BEAR_COLOR : NONE_COLOR };
        s.hidBearPlot[p] = { time: bars[p].time, value: osc, color: hiddenBearCond ? HIDDEN_BEAR_COLOR : NONE_COLOR };
        if (bearCond)
          s.markers.push({ time: bars[p].time, position: "atPriceTop", price: osc, shape: "labelDown", color: BEAR_COLOR, text: " Bear ", textColor: TEXT_COLOR, id: "shape2" });
        if (hiddenBearCond)
          s.markers.push({ time: bars[p].time, position: "atPriceTop", price: osc, shape: "labelDown", color: BEAR_COLOR, text: " H Bear ", textColor: TEXT_COLOR, id: "shape3" });
        v.phLastOsc = osc;
        v.phLastHigh = high;
      }
      const flags = s.flags;
      flags[0][i] = bullCond;
      flags[1][i] = bearCond;
      flags[2][i] = hiddenBullCond;
      flags[3][i] = hiddenBearCond;
      if (bullCond)
        s.times[0].push(t);
      if (bearCond)
        s.times[1].push(t);
      if (hiddenBullCond)
        s.times[2].push(t);
      if (hiddenBearCond)
        s.times[3].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          "plot0": s.macdPlot.slice(),
          "plot1": s.sigPlot.slice(),
          "plot2": s.histPlot.slice(),
          "regBull": s.regBullPlot.slice(),
          "regBear": s.regBearPlot.slice(),
          "hidBull": s.hidBullPlot.slice(),
          "hidBear": s.hidBearPlot.slice()
        },
        markers: s.markers.slice(),
        // alertcondition(bullCond / bearCond / hiddenBullCond / hiddenBearCond)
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
  { id: "alert0", title: "Bull", message: "Regular Bull Div {{ticker}} XXmin" },
  { id: "alert1", title: "Bear", message: "Regular Bear Div {{ticker}} XXmin" },
  { id: "alert2", title: "H Bull", message: "Hidden Bull Div {{ticker}} XXmin" },
  { id: "alert3", title: "H Bear", message: "Hidden Bear Div {{ticker}} XXmin" }
];
var MACDDivergence = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  MACDDivergence,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
