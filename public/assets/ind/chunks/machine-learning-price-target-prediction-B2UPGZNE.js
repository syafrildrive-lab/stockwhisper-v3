import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  backgroundColorOf,
  foregroundColorOf
} from "./chunk-H55OUSQC.js";

// src/community/machine-learning-price-target-prediction.ts
import {
  ta,
  math,
  callsite,
  color,
  str,
  box,
  table,
  Series,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  trndMethod: "EMA Cross (Fast Slow)",
  MAlen_roc: 93,
  Ema_fast: 50,
  Ema_slow: 200,
  supertrend_factor: 3,
  atr_length: 10,
  bandwidth: 5,
  hide_na_sig: true,
  green: "#00ffbb",
  red: "#ff1100"
};
var GT = "Trend Indicator Settings";
var inputConfig = [
  {
    id: "trndMethod",
    type: "string",
    title: "Trend Indicator for Signals",
    defval: "EMA Cross (Fast Slow)",
    group: GT,
    options: ["SuperTrend", "HMA (Increasing or Decreasing)", "EMA Cross (Fast Slow)"],
    tooltip: "Select the method used to determine trend direction"
  },
  { id: "MAlen_roc", type: "int", title: "Hull Moving Average Length", defval: 93, group: GT, tooltip: "Length of the Hull Moving Average used for trend detection" },
  { id: "Ema_fast", type: "int", title: "Fast EMA Length", defval: 50, group: GT, tooltip: "Length of the faster Exponential Moving Average" },
  { id: "Ema_slow", type: "int", title: "Slow EMA Length", defval: 200, group: GT, tooltip: "Length of the slower Exponential Moving Average" },
  { id: "supertrend_factor", type: "float", title: "SuperTrend Factor", defval: 3, group: GT, tooltip: "Multiplier for the ATR in SuperTrend calculation" },
  { id: "atr_length", type: "int", title: "ATR Length", defval: 10, group: GT, tooltip: "Length of the Average True Range used in SuperTrend" },
  {
    id: "bandwidth",
    type: "float",
    title: "Kernel Regression Bandwidth",
    defval: 5,
    min: 2,
    group: "Kernel Regression Settings",
    tooltip: "Controls how much weight is given to distant data points in the kernel regression. Higher values create smoother predictions but may potentially result in underfitting while smaller values give more weight to recent data points, potentially leading to overfitting if it's too small."
  },
  {
    id: "hide_na_sig",
    type: "bool",
    title: "Hide NaN Predictions",
    defval: true,
    tooltip: "In some instances, the prediction might be NaN due to the input data resulting in very small results inside the internal calculations, which result in NaN predictions. This setting hides signals where there is no value for the predicted move size."
  },
  { id: "green", type: "color", title: "Bullish Color", defval: "#00ffbb", group: "Visuals", tooltip: "Color used for bullish signals and indicators" },
  { id: "red", type: "color", title: "Bearish Color", defval: "#ff1100", group: "Visuals", tooltip: "Color used for bearish signals and indicators" }
];
var plotConfig = [];
var shapeConfig = [
  { id: "shape0", kind: "shape", title: "Bullish Entry Signal", style: "labelup", location: "absolute", color: "#00ffbb", text: "\u25B2", size: "small" },
  { id: "shape1", kind: "shape", title: "Bearish Entry Signal", style: "labeldown", location: "absolute", color: "#ff1100", text: "\u25BC", size: "small" }
];
var barColorConfig = [{ id: "barcolor0", kind: "barcolor", title: "Trade Status" }];
var drawingKinds = ["box", "table"];
var alertConditions = [
  { id: "alert0", title: "Bullish Signal", message: "New bullish trend signal detected" },
  { id: "alert1", title: "Bearish Signal", message: "New bearish trend signal detected" },
  { id: "alert2", title: "Take Profit Hit", message: "Take profit level has been reached" },
  { id: "alert3", title: "Stop Loss Hit", message: "Stop loss level has been reached" }
];
var metadata = {
  title: "Machine Learning Price Target Prediction Signals [AlgoAlpha]",
  shortTitle: "AlgoAlpha - ML Price Targets",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= EPS;
var ne = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) > EPS;
var isNa = (x) => !Number.isFinite(x);
var GRAY = "#787B86";
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const fg = foregroundColorOf(chart);
  const bg = backgroundColorOf(chart);
  const { green, red, bandwidth } = cfg;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (values) => Series.fromArray(bars, values);
  const close = bars.map((b) => b.close);
  const highS = new Series(bars, (b) => b.high);
  const lowS = new Series(bars, (b) => b.low);
  const closeS = S(close);
  const direction = A(ta.supertrend(bars, cfg.supertrend_factor, cfg.atr_length)[1]);
  const hull = A(ta.hma(closeS, cfg.MAlen_roc));
  const ema1 = A(ta.ema(closeS, cfg.Ema_fast));
  const ema2 = A(ta.ema(closeS, cfg.Ema_slow));
  const trendSignal = bars.map((_, i) => {
    switch (cfg.trndMethod) {
      case "SuperTrend":
        return -direction[i];
      case "HMA (Increasing or Decreasing)":
        return gt(hull[i], i > 0 ? hull[i - 1] : NaN) ? 1 : -1;
      case "EMA Cross (Fast Slow)":
        return gt(ema1[i], ema2[i]) ? 1 : -1;
      default:
        return NaN;
    }
  });
  const trendS = S(trendSignal);
  const h14 = A(ta.highest(highS, 14));
  const l14 = A(ta.lowest(lowS, 14));
  const vS1 = A(ta.rsi(S(close.map((c, i) => (h14[i] - c) / h14[i])), 14));
  const vS2 = A(ta.rsi(S(close.map((c, i) => (c - l14[i]) / l14[i])), 14));
  const v3 = A(ta.sma(new Series(bars, (b) => b.high - b.low), 40));
  const vs3 = A(ta.ema(S(v3), 20));
  const x3 = v3.map((v, i) => v - vs3[i]);
  const x3lo = A(ta.lowest(S(x3), 1e3));
  const x3hi = A(ta.highest(S(x3), 1e3));
  const xS3 = x3.map((x, i) => (x - x3lo[i]) / (x3hi[i] - x3lo[i]) * 100);
  const vss4 = A(ta.ema(S(x3), 10));
  const x4 = x3.map((x, i) => x - vss4[i]);
  const x4lo = A(ta.lowest(S(x4), 1e3));
  const x4hi = A(ta.highest(S(x4), 1e3));
  const xScaled4 = x4.map((x, i) => (x - x4lo[i]) / (x4hi[i] - x4lo[i]) * 100);
  const volS = new Series(bars, (b) => b.volume ?? NaN);
  const short5 = A(ta.ema(volS, 7));
  const long5 = A(ta.ema(volS, 14));
  const osc5 = short5.map((s, i) => 100 * (s - long5[i]) / long5[i]);
  const atrSum = A(math.sum(ta.atr(bars, 1), 14));
  const ci6 = atrSum.map((s, i) => 100 * Math.log10(s / (h14[i] - l14[i])) / Math.log10(14));
  const rsi7 = A(ta.rsi(closeS, 14));
  const scaledTrend = trendSignal.map((t) => eq(t, 1) ? 1 : eq(t, -1) ? 0 : NaN);
  const crossed = A(ta.cross(trendS, 0)).map((v) => v === 1);
  const crossUp = A(ta.crossover(trendS, 0)).map((v) => v === 1);
  const crossDn = A(ta.crossunder(trendS, 0)).map((v) => v === 1);
  const duration = A(ta.barssince(S(crossed.map((c) => c ? 1 : 0))));
  const volatility = A(ta.atr(bars, 14));
  const runupSite = callsite.highest();
  const drawdownSite = callsite.lowest();
  resetDrawings({ box: 500 });
  const target = [];
  const features = [[], [], [], [], [], [], [], []];
  let current = [];
  const featureSeries = [vS1, vS2, xS3, xScaled4, osc5, ci6, rsi7, scaledTrend];
  const absoluteMove = new Array(n).fill(NaN);
  const predictedMove = new Array(n).fill(NaN);
  let totalPredictions = 0;
  let correctPredictions = 0;
  let tp = [];
  let sl = [];
  let inTrade = 0;
  let tpHit = false;
  let slHit = false;
  let cumVol = 0;
  const markers = [];
  const barColors = [];
  const flags = [[], [], [], []];
  const at = (arr, k) => k >= 0 && k < n ? arr[k] : NaN;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const ts = trendSignal[i];
    const ts1 = at(trendSignal, i - 1);
    cumVol += Number.isFinite(b.volume ?? NaN) ? b.volume : 0;
    if (i === n - 1 && eq(cumVol, 0))
      throw new Error("No volume is provided by the data vendor.");
    const dur = duration[i];
    const d = Number.isNaN(dur) ? 0 : dur;
    const ref = at(close, i - d);
    const signalMoveUp = (b.high - ref) / ref;
    const signalMoveDown = (b.low - ref) / ref;
    const len = Math.max(1, d);
    const runup = runupSite(signalMoveUp, len);
    const drawdown = drawdownSite(signalMoveDown, len);
    absoluteMove[i] = Math.abs(gt(ts, 0) ? runup : drawdown);
    const dur1 = at(duration, i - 1);
    const lookBack = Number.isNaN(dur1) ? 0 : dur1 + 1;
    const am1 = at(absoluteMove, i - 1);
    if (crossed[i] && (ne(ts1, 0) || !isNa(ts1))) {
      const past = featureSeries.map((f) => at(f, i - lookBack));
      if (!(isNa(am1) || past.slice(0, 7).some(isNa))) {
        target.unshift(am1);
        past.forEach((v, k) => features[k].unshift(v));
      }
    }
    if (crossed[i])
      current = featureSeries.map((f) => f[i]);
    let sumWeightedTargets = 0;
    let sumKernels = 0;
    for (let k = 0; k < target.length; k++) {
      let distSq = 0;
      for (let f = 0; f < 8; f++)
        distSq += Math.pow(features[f][k] - current[f], 2);
      const kernelValue = Math.exp(-Math.pow(Math.sqrt(distSq) / bandwidth, 2));
      sumWeightedTargets += kernelValue * target[k];
      sumKernels += kernelValue;
    }
    const pm = ne(sumKernels, 0) ? sumWeightedTargets / sumKernels : NaN;
    predictedMove[i] = pm;
    const pm1 = at(predictedMove, i - 1);
    if (crossed[i] && !isNa(pm1)) {
      totalPredictions += 1;
      if (gt(am1, pm1))
        correctPredictions += 1;
    }
    const winRate = correctPredictions / totalPredictions;
    const recommendedRR = 1 / winRate - 1;
    const tpLevel = gt(ts, 0) ? b.close + b.close * pm : b.close - b.close * pm;
    const slLevel = gt(ts, 0) ? b.close - b.close * pm / recommendedRR : b.close + b.close * pm / recommendedRR;
    const show = cfg.hide_na_sig ? !isNa(pm) : true;
    if (crossed[i] && show) {
      tp = [];
      sl = [];
      tp.unshift(box.new(
        i,
        Math.max(b.close, tpLevel),
        i + 1,
        Math.min(b.close, tpLevel),
        String(color.new(green, 100)),
        void 0,
        void 0,
        void 0,
        void 0,
        String(color.new(green, 80)),
        void 0,
        void 0,
        void 0,
        void 0,
        void 0,
        void 0,
        void 0,
        true
      ));
      sl.unshift(box.new(
        i,
        Math.max(b.close, slLevel),
        i + 1,
        Math.min(b.close, slLevel),
        String(color.new(red, 100)),
        void 0,
        void 0,
        void 0,
        void 0,
        String(color.new(red, 80)),
        void 0,
        void 0,
        void 0,
        void 0,
        void 0,
        void 0,
        void 0,
        true
      ));
      inTrade = 1;
    }
    const isNotFirst = eq(ts, ts1);
    if (tp.length > 0) {
      const upper = box.get_top(tp[0]);
      const lower = box.get_bottom(tp[0]);
      if (gt(ts, 0) && lt(b.high, upper) || lt(ts, 0) && gt(b.low, lower) || !isNotFirst) {
        box.set_right(tp[0], i);
      } else {
        tpHit = true;
        box.set_right(tp[0], i);
        box.set_right(sl[0], i);
        tp.shift();
        sl.shift();
        inTrade = 0;
      }
    }
    if (sl.length > 0) {
      const upper = box.get_top(sl[0]);
      const lower = box.get_bottom(sl[0]);
      if (gt(ts, 0) && gt(b.low, lower) || lt(ts, 0) && lt(b.high, upper) || !isNotFirst) {
        box.set_right(sl[0], i);
      } else {
        slHit = true;
        box.set_right(sl[0], i);
        tp.shift();
        sl.shift();
        inTrade = 0;
      }
    }
    barColors.push({ id: "barcolor0", time: b.time, color: inTrade === 0 ? GRAY : gt(ts, 0) ? green : red });
    const bull = crossUp[i] && show ? slLevel - volatility[i] : NaN;
    if (Number.isFinite(bull)) {
      markers.push({
        id: "shape0",
        time: b.time,
        position: "atPriceBottom",
        price: bull,
        shape: "labelUp",
        color: green,
        text: "\u25B2",
        textColor: fg,
        size: "small"
      });
    }
    const bear = crossDn[i] && show ? slLevel + volatility[i] : NaN;
    if (Number.isFinite(bear)) {
      markers.push({
        id: "shape1",
        time: b.time,
        position: "atPriceTop",
        price: bear,
        shape: "labelDown",
        color: red,
        text: "\u25BC",
        textColor: fg,
        size: "small"
      });
    }
    if (i === n - 1) {
      const t = table.new("top_right", 2, 6, bg, fg, 1, fg, 1);
      const cell = (c, r, text, align, cellBg) => table.cell(t, c, r, text, void 0, void 0, fg, align, void 0, "tiny", cellBg);
      cell(0, 0, "Indicator Metrics", "center");
      cell(1, 0, "Value", "center");
      cell(0, 1, "Training Data Size", "left");
      cell(1, 1, str.tostring(target.length), "center");
      cell(0, 2, "Predicted Move Size", "left");
      cell(1, 2, str.format("{0,number,#.##}%", pm * 100), "center");
      cell(0, 3, "Success Rate (When price moves \nmore or equal to predicted amount)", "left");
      cell(1, 3, str.format("{0,number,#.##}%", winRate * 100), "center");
      cell(0, 4, "Recommended Reward/Risk Ratio", "left");
      cell(1, 4, str.format("{0,number,#.##}", recommendedRR), "center");
      cell(0, 5, "In Trade", "left");
      cell(
        1,
        5,
        inTrade !== 0 ? "Yes" : "No",
        "center",
        inTrade === 0 ? GRAY : gt(ts, 0) ? String(color.new(green, 70)) : String(color.new(red, 70))
      );
    }
    flags[0].push(crossUp[i]);
    flags[1].push(crossDn[i]);
    flags[2].push(tpHit);
    flags[3].push(slHit);
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    barColors,
    alerts: alertStates(alertConditions, bars, flags),
    ...drawingOutputs(bars)
  };
}
var MachineLearningPriceTargetPrediction = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  shapeConfig,
  barColorConfig,
  drawingKinds,
  alertConditions
};
export {
  MachineLearningPriceTargetPrediction,
  alertConditions,
  barColorConfig,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};
