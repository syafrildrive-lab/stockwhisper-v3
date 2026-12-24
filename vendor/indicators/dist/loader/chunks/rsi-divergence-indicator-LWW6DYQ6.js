import {
  PivotStep,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/rsi-divergence-indicator.ts
import {
  taStep,
  compare
} from "oakscriptjs";
var defaultInputs = {
  len: 14,
  src: "close",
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
  { id: "len", type: "int", title: "RSI Period", defval: 14, min: 1 },
  { id: "src", type: "source", title: "RSI Source", defval: "close" },
  { id: "lbR", type: "int", title: "Pivot Lookback Right", defval: 5, display: "data_window" },
  { id: "lbL", type: "int", title: "Pivot Lookback Left", defval: 5, display: "data_window" },
  { id: "rangeUpper", type: "int", title: "Max of Lookback Range", defval: 60, display: "data_window" },
  { id: "rangeLower", type: "int", title: "Min of Lookback Range", defval: 5, display: "data_window" },
  { id: "plotBull", type: "bool", title: "Plot Bullish", defval: true, display: "data_window" },
  { id: "plotHiddenBull", type: "bool", title: "Plot Hidden Bullish", defval: false, display: "data_window" },
  { id: "plotBear", type: "bool", title: "Plot Bearish", defval: true, display: "data_window" },
  { id: "plotHiddenBear", type: "bool", title: "Plot Hidden Bearish", defval: false, display: "data_window" }
];
var BULL_COLOR = "#4CAF50";
var BEAR_COLOR = "#F23645";
var HIDDEN_BULL_COLOR = "#4CAF5033";
var HIDDEN_BEAR_COLOR = "#F2364533";
var NONE_COLOR = "#FFFFFF00";
var TEXT_COLOR = "#FFFFFF";
var plotConfig = [
  { id: "plot0", title: "RSI", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "Regular Bullish", color: BULL_COLOR, lineWidth: 2, display: "pane" },
  { id: "plot2", title: "Hidden Bullish", color: HIDDEN_BULL_COLOR, lineWidth: 2, display: "pane" },
  { id: "plot3", title: "Regular Bearish", color: BEAR_COLOR, lineWidth: 2, display: "pane" },
  { id: "plot4", title: "Hidden Bearish", color: HIDDEN_BEAR_COLOR, lineWidth: 2, display: "pane" }
];
var hlineConfig = [
  { id: "hline_mid", price: 50, title: "Middle Line", color: "#787B86", linestyle: "dotted", linewidth: 1 },
  { id: "hline_ob", price: 70, title: "Overbought", color: "#787B86", linestyle: "dotted", linewidth: 1 },
  { id: "hline_os", price: 30, title: "Oversold", color: "#787B86", linestyle: "dotted", linewidth: 1 }
];
var fillConfig = [
  { id: "fill_background", plot1: "hline_ob", plot2: "hline_os", color: "#2196F31A", title: "Background" }
];
var metadata = {
  title: "RSI Divergence Indicator",
  shortTitle: "RSI Divergence Indicator",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { lbR, lbL, rangeUpper, rangeLower } = cfg;
  const value = barSource(cfg.src);
  const inRange = (since) => compare.le(rangeLower, since) && compare.le(since, rangeUpper);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const rsi = taStep.rsi(cfg.len);
      const pl = new PivotStep(lbL, lbR, false);
      const ph = new PivotStep(lbL, lbR, true);
      const vw = [0, 1, 2, 3].map(() => taStep.valuewhen(1));
      const s = {
        rsi,
        pl,
        ph,
        vw,
        osc: [],
        plFound: [],
        phFound: [],
        plots: [[], [], [], [], []],
        markers: [],
        labels: [[], [], [], []],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [rsi, pl, ph, ...vw],
        vars: { plSince: NaN, phSince: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.labels, ...s.times];
      s.series = [s.osc, s.plFound, s.phFound, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const o = s.rsi.step(value(b));
      s.osc[i] = o;
      s.plots[0][i] = { time: b.time, value: o };
      const plFound = !Number.isNaN(s.pl.step(i, o));
      const phFound = !Number.isNaN(s.ph.step(i, o));
      s.plFound[i] = plFound;
      s.phFound[i] = phFound;
      v.plSince = i > 0 && s.plFound[i - 1] ? 0 : Number.isNaN(v.plSince) ? NaN : v.plSince + 1;
      v.phSince = i > 0 && s.phFound[i - 1] ? 0 : Number.isNaN(v.phSince) ? NaN : v.phSince + 1;
      const inRangePl = inRange(v.plSince);
      const inRangePh = inRange(v.phSince);
      const oscR = i >= lbR ? s.osc[i - lbR] : NaN;
      const lowR = i >= lbR ? bars[i - lbR].low : NaN;
      const highR = i >= lbR ? bars[i - lbR].high : NaN;
      const prevOscPl = s.vw[0].step(plFound, oscR);
      const prevLowPl = s.vw[1].step(plFound, lowR);
      const prevOscPh = s.vw[2].step(phFound, oscR);
      const prevHighPh = s.vw[3].step(phFound, highR);
      const oscHL = compare.gt(oscR, prevOscPl) && inRangePl;
      const priceLL = compare.lt(lowR, prevLowPl);
      const bullCond = cfg.plotBull && priceLL && oscHL && plFound;
      const oscLL = compare.lt(oscR, prevOscPl) && inRangePl;
      const priceHL = compare.gt(lowR, prevLowPl);
      const hiddenBullCond = cfg.plotHiddenBull && priceHL && oscLL && plFound;
      const oscLH = compare.lt(oscR, prevOscPh) && inRangePh;
      const priceHH = compare.gt(highR, prevHighPh);
      const bearCond = cfg.plotBear && priceHH && oscLH && phFound;
      const oscHH = compare.gt(oscR, prevOscPh) && inRangePh;
      const priceLH = compare.lt(highR, prevHighPh);
      const hiddenBearCond = cfg.plotHiddenBear && priceLH && oscHH && phFound;
      const at = b.time;
      const flags = [priceLL && oscHL && plFound, priceHL && oscLL && plFound, priceHH && oscLH && phFound, priceLH && oscHH && phFound];
      for (let k = 0; k < 4; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(at);
      }
      if (Number.isFinite(oscR)) {
        if (bullCond)
          s.labels[0].push({ time: at, value: oscR });
        if (hiddenBullCond)
          s.labels[1].push({ time: at, value: oscR });
        if (bearCond)
          s.labels[2].push({ time: at, value: oscR });
        if (hiddenBearCond)
          s.labels[3].push({ time: at, value: oscR });
      }
      const p = s.plots;
      for (let k = 1; k <= 4; k++)
        p[k][i] = { time: b.time, value: NaN };
      const j = i - lbR;
      if (j < 0 || j >= bars.length)
        return;
      const time = bars[j].time;
      const plValue = plFound ? oscR : NaN;
      const phValue = phFound ? oscR : NaN;
      p[1][j] = { time, value: plValue, color: bullCond ? BULL_COLOR : NONE_COLOR };
      p[2][j] = { time, value: plValue, color: hiddenBullCond ? HIDDEN_BULL_COLOR : NONE_COLOR };
      p[3][j] = { time, value: phValue, color: bearCond ? BEAR_COLOR : NONE_COLOR };
      p[4][j] = { time, value: phValue, color: hiddenBearCond ? HIDDEN_BEAR_COLOR : NONE_COLOR };
      if (!Number.isFinite(oscR))
        return;
      if (bullCond) {
        s.markers.push({ time, position: "atPriceBottom", price: oscR, shape: "labelUp", color: BULL_COLOR, text: " Bull ", textColor: TEXT_COLOR, id: "bullLabel" });
      }
      if (hiddenBullCond) {
        s.markers.push({ time, position: "atPriceBottom", price: oscR, shape: "labelUp", color: BULL_COLOR, text: " H Bull ", textColor: TEXT_COLOR, id: "hiddenBullLabel" });
      }
      if (bearCond) {
        s.markers.push({ time, position: "atPriceTop", price: oscR, shape: "labelDown", color: BEAR_COLOR, text: " Bear ", textColor: TEXT_COLOR, id: "bearLabel" });
      }
      if (hiddenBearCond) {
        s.markers.push({ time, position: "atPriceTop", price: oscR, shape: "labelDown", color: BEAR_COLOR, text: " H Bear ", textColor: TEXT_COLOR, id: "hiddenBearLabel" });
      }
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice()
        },
        markers: s.markers.slice(),
        outputValues: {
          bullLabel: s.labels[0].slice(),
          hiddenBullLabel: s.labels[1].slice(),
          bearLabel: s.labels[2].slice(),
          hiddenBearLabel: s.labels[3].slice()
        },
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
  { id: "alert0", title: "Regular Bullish Divergence", message: "Regular bullish divergence at the pivot `Pivot Lookback Right` bars before this bar" },
  { id: "alert1", title: "Hidden Bullish Divergence", message: "Hidden bullish divergence at the pivot `Pivot Lookback Right` bars before this bar" },
  { id: "alert2", title: "Regular Bearish Divergence", message: "Regular bearish divergence at the pivot `Pivot Lookback Right` bars before this bar" },
  { id: "alert3", title: "Hidden Bearish Divergence", message: "Hidden bearish divergence at the pivot `Pivot Lookback Right` bars before this bar" }
];
var outputs = [
  { kind: "plot", id: "plot0" },
  { kind: "plot", id: "plot1" },
  { kind: "shape", id: "bullLabel", title: "Regular Bullish Label" },
  { kind: "plot", id: "plot2" },
  { kind: "shape", id: "hiddenBullLabel", title: "Hidden Bullish Label" },
  { kind: "plot", id: "plot3" },
  { kind: "shape", id: "bearLabel", title: "Regular Bearish Label" },
  { kind: "plot", id: "plot4" },
  { kind: "shape", id: "hiddenBearLabel", title: "Hidden Bearish Label" }
];
var RsiDivergenceIndicator = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, hlineConfig, fillConfig, outputs, alertConditions };
export {
  RsiDivergenceIndicator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  outputs,
  plotConfig
};
