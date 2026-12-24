import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/divergence-indicator.ts
import { ta, getSourceSeries } from "oakscriptjs";
var defaultInputs = {
  overlayMain: false,
  src: "ohlc4",
  pivotLookbackLeft: 5,
  pivotLookbackRight: 5,
  rangeUpper: 60,
  rangeLower: 5,
  plotBull: true,
  plotHiddenBull: false,
  plotBear: true,
  plotHiddenBear: false,
  delayPlotTilClosed: false
};
var inputConfig = [
  { id: "overlayMain", type: "bool", title: "Plot on price (rather than on indicator)", defval: false },
  { id: "src", type: "source", title: "Indicator", defval: "ohlc4" },
  { id: "pivotLookbackRight", type: "int", title: "Pivot Lookback Right", defval: 5 },
  { id: "pivotLookbackLeft", type: "int", title: "Pivot Lookback Left", defval: 5 },
  { id: "rangeUpper", type: "int", title: "Max of Lookback Range", defval: 60 },
  { id: "rangeLower", type: "int", title: "Min of Lookback Range", defval: 5 },
  { id: "plotBull", type: "bool", title: "Plot Bullish", defval: true },
  { id: "plotHiddenBull", type: "bool", title: "Plot Hidden Bullish", defval: false },
  { id: "plotBear", type: "bool", title: "Plot Bearish", defval: true },
  { id: "plotHiddenBear", type: "bool", title: "Plot Hidden Bearish", defval: false },
  { id: "delayPlotTilClosed", type: "bool", title: "Delay plot until candle is closed (don't repaint)", defval: false }
];
var BULL_COLOR = "#4CAF50";
var BEAR_COLOR = "#FF5252";
var HIDDEN_BULL_COLOR = "rgba(76,175,80,0.20)";
var HIDDEN_BEAR_COLOR = "rgba(255,82,82,0.20)";
var NONE_COLOR = "rgba(255,255,255,0)";
var TEXT_COLOR = "#FFFFFF";
var plotConfig = [
  { id: "regBull", title: "Regular Bullish", color: BULL_COLOR, lineWidth: 2 },
  { id: "hidBull", title: "Hidden Bullish", color: HIDDEN_BULL_COLOR, lineWidth: 2 },
  { id: "regBear", title: "Regular Bearish", color: BEAR_COLOR, lineWidth: 2 },
  { id: "hidBear", title: "Hidden Bearish", color: HIDDEN_BEAR_COLOR, lineWidth: 2 }
];
var metadata = {
  title: "Divergence Indicator",
  shortTitle: "DivInd",
  overlay: true
};
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const {
    overlayMain,
    src,
    pivotLookbackLeft,
    pivotLookbackRight,
    rangeUpper,
    rangeLower,
    plotBull,
    plotHiddenBull,
    plotBear,
    plotHiddenBear,
    delayPlotTilClosed
  } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const osc = getSourceSeries(bars, src);
  const oscArr = osc.toArray().map((v) => v ?? NaN);
  const lbL = pivotLookbackLeft;
  const lbR = pivotLookbackRight;
  const repaintAt = (index) => !delayPlotTilClosed || barIsConfirmed(index);
  const plArr = ta.pivotlow(osc, lbL, lbR).toArray();
  const phArr = ta.pivothigh(osc, lbL, lbR).toArray();
  const plFound = plArr.map((v) => v != null && !Number.isNaN(v));
  const phFound = phArr.map((v) => v != null && !Number.isNaN(v));
  const na = (i) => ({ time: bars[i].time, value: NaN });
  const regBullPlot = bars.map((_, i) => na(i));
  const hidBullPlot = bars.map((_, i) => na(i));
  const regBearPlot = bars.map((_, i) => na(i));
  const hidBearPlot = bars.map((_, i) => na(i));
  const markers = [];
  let plBars = NaN;
  let phBars = NaN;
  let plLastOsc = NaN, plLastLow = NaN;
  let phLastOsc = NaN, phLastHigh = NaN;
  for (let i = 0; i < n; i++) {
    if (i > 0 && plFound[i - 1])
      plBars = 0;
    else if (!Number.isNaN(plBars))
      plBars++;
    if (i > 0 && phFound[i - 1])
      phBars = 0;
    else if (!Number.isNaN(phBars))
      phBars++;
    const plInRange = rangeLower <= plBars && plBars <= rangeUpper;
    const phInRange = rangeLower <= phBars && phBars <= rangeUpper;
    if (plFound[i]) {
      const p = i - lbR;
      const o = oscArr[p];
      const low = bars[p].low;
      const repaint = repaintAt(i);
      const bullCond = plotBull && low < plLastLow && o > plLastOsc && plInRange && repaint;
      const hiddenBullCond = plotHiddenBull && low > plLastLow && o < plLastOsc && plInRange && repaint;
      const value = overlayMain ? low : o;
      regBullPlot[p] = { time: bars[p].time, value, color: bullCond ? BULL_COLOR : NONE_COLOR };
      hidBullPlot[p] = { time: bars[p].time, value, color: hiddenBullCond ? HIDDEN_BULL_COLOR : NONE_COLOR };
      if (bullCond)
        markers.push({ id: "shape0", time: bars[p].time, position: "atPriceBottom", price: value, shape: "labelUp", color: BULL_COLOR, text: " Bull ", textColor: TEXT_COLOR });
      if (hiddenBullCond)
        markers.push({ id: "shape1", time: bars[p].time, position: "atPriceBottom", price: value, shape: "labelUp", color: BULL_COLOR, text: " H Bull ", textColor: TEXT_COLOR });
      plLastOsc = o;
      plLastLow = low;
    }
    if (phFound[i]) {
      const p = i - lbR;
      const o = oscArr[p];
      const high = bars[p].high;
      const repaint = repaintAt(i);
      const bearCond = plotBear && high > phLastHigh && o < phLastOsc && phInRange && repaint;
      const hiddenBearCond = plotHiddenBear && high < phLastHigh && o > phLastOsc && phInRange && repaint;
      const value = overlayMain ? high : o;
      regBearPlot[p] = { time: bars[p].time, value, color: bearCond ? BEAR_COLOR : NONE_COLOR };
      hidBearPlot[p] = { time: bars[p].time, value, color: hiddenBearCond ? HIDDEN_BEAR_COLOR : NONE_COLOR };
      if (bearCond)
        markers.push({ id: "shape2", time: bars[p].time, position: "atPriceTop", price: value, shape: "labelDown", color: BEAR_COLOR, text: " Bear ", textColor: TEXT_COLOR });
      if (hiddenBearCond)
        markers.push({ id: "shape3", time: bars[p].time, position: "atPriceTop", price: value, shape: "labelDown", color: BEAR_COLOR, text: " H Bear ", textColor: TEXT_COLOR });
      phLastOsc = o;
      phLastHigh = high;
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      "regBull": regBullPlot,
      "hidBull": hidBullPlot,
      "regBear": regBearPlot,
      "hidBear": hidBearPlot
    },
    markers
  };
}
var DivergenceIndicator = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  DivergenceIndicator,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
