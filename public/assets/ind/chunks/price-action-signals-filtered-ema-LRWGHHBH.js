import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/price-action-signals-filtered-ema.ts
import { ta, Series, color } from "oakscriptjs";
var BULL_COLOR = String(color.rgb(12, 250, 20));
var BEAR_COLOR = String(color.rgb(247, 2, 2));
var EMA_COLOR = String(color.rgb(0, 86, 247));
var defaultInputs = {
  leftPivot: 2,
  rightPivot: 2,
  confirmationCandles: 2,
  emaLength: 20,
  bullColor: BULL_COLOR,
  bearColor: BEAR_COLOR,
  bullShape: "Triangle Up",
  bearShape: "Triangle Down"
};
var inputConfig = [
  { id: "leftPivot", type: "int", title: "Pivot Left", defval: 2, min: 1 },
  { id: "rightPivot", type: "int", title: "Pivot Right", defval: 2, min: 1 },
  { id: "confirmationCandles", type: "int", title: "Number of Confirmation Candles", defval: 2, min: 1, max: 5 },
  { id: "emaLength", type: "int", title: "EMA Length (Trend Filter)", defval: 20, min: 1 },
  { id: "bullColor", type: "color", title: "Bullish Signal Color", defval: BULL_COLOR },
  { id: "bearColor", type: "color", title: "Bearish Signal Color", defval: BEAR_COLOR },
  { id: "bullShape", type: "string", title: "Bullish Shape", defval: "Triangle Up", options: ["Circle", "Triangle Up", "Arrow Up"] },
  { id: "bearShape", type: "string", title: "Bearish Shape", defval: "Triangle Down", options: ["Circle", "Triangle Down", "Arrow Down"] }
];
var plotConfig = [
  { id: "plot0", title: "EMA Trend Filter", color: EMA_COLOR, lineWidth: 1 }
];
var metadata = {
  title: "Price Action Signals Filtered +EMA",
  shortTitle: "Price Action Signals Filtered +EMA",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var BULL_SHAPES = { Circle: "circle", "Triangle Up": "triangleUp", "Arrow Up": "arrowUp" };
var BEAR_SHAPES = { Circle: "circle", "Triangle Down": "triangleDown", "Arrow Down": "arrowDown" };
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const close = bars.map((b) => b.close);
  const pivotLow = A(ta.pivotlow(Series.fromArray(bars, bars.map((b) => b.low)), cfg.leftPivot, cfg.rightPivot));
  const pivotHigh = A(ta.pivothigh(Series.fromArray(bars, bars.map((b) => b.high)), cfg.leftPivot, cfg.rightPivot));
  const ema = A(ta.ema(Series.fromArray(bars, close), cfg.emaLength));
  const bullShape = BULL_SHAPES[cfg.bullShape];
  const bearShape = BEAR_SHAPES[cfg.bearShape];
  const closeAt = (i) => i >= 0 ? close[i] : NaN;
  const markers = [];
  let bullishActive = false;
  let bearishActive = false;
  for (let i = 0; i < n; i++) {
    const isBullishTrend = gt(close[i], ema[i]);
    const isBearishTrend = lt(close[i], ema[i]);
    let bullishConfirmed = false;
    let bearishConfirmed = false;
    if (!isNaN(pivotLow[i]) && barIsConfirmed(i)) {
      let tempBull = true;
      for (let k = 0; k <= cfg.confirmationCandles - 1; k++) {
        if (le(closeAt(i - k), closeAt(i - k - 1)))
          tempBull = false;
      }
      if (tempBull && isBullishTrend) {
        if (!bullishActive) {
          bullishConfirmed = true;
          bullishActive = true;
        }
        bearishActive = false;
      }
    }
    if (!isNaN(pivotHigh[i]) && barIsConfirmed(i)) {
      let tempBear = true;
      for (let k = 0; k <= cfg.confirmationCandles - 1; k++) {
        if (ge(closeAt(i - k), closeAt(i - k - 1)))
          tempBear = false;
      }
      if (tempBear && isBearishTrend) {
        if (!bearishActive) {
          bearishConfirmed = true;
          bearishActive = true;
        }
        bullishActive = false;
      }
    }
    if (bullishConfirmed && bullShape) {
      markers.push({ time: bars[i].time, position: "belowBar", shape: bullShape, color: cfg.bullColor, size: "small" });
    }
    if (bearishConfirmed && bearShape) {
      markers.push({ time: bars[i].time, position: "aboveBar", shape: bearShape, color: cfg.bearColor, size: "small" });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: bars.map((b, i) => ({ time: b.time, value: ema[i], color: EMA_COLOR }))
    },
    markers
  };
}
var PriceActionSignalsFilteredEma = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PriceActionSignalsFilteredEma,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
