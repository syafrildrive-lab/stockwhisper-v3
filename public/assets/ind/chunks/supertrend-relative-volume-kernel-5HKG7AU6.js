import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf,
  tickeridOf
} from "./chunk-H55OUSQC.js";

// src/community/supertrend-relative-volume-kernel.ts
import { ta, array, str, color, callsite, Series } from "oakscriptjs";
var defaultInputs = {
  atrLength: 10,
  atrMultiplier: 3,
  supertrendMaxOpacity: 99,
  supertrendMinOpacity: 53,
  kdeBandwidth: 0.1,
  kdeStep: 100,
  activationThreshold: 70,
  barLength: 25,
  activationThresholdEnabled: false,
  bearishColor: "#f23646",
  bullishColor: "rgb(9, 209, 66)",
  textColor: "#FFFFFF",
  kdeLabelsEnabled: true,
  showSuperTrendLine: true,
  showFillColors: true,
  showTrendColor: false,
  showErrors: true
};
var inputConfig = [
  { id: "atrLength", type: "int", title: "ATR Length", defval: 10, group: "SuperTrend" },
  { id: "atrMultiplier", type: "int", title: "ATR Multiplier", defval: 3, group: "SuperTrend" },
  {
    id: "supertrendMaxOpacity",
    type: "int",
    title: "SuperTrend Max Opacity",
    defval: 99,
    min: 0,
    max: 100,
    group: "SuperTrend",
    tooltip: "This setting sets the opacity of supertrend based on the KDE%. A higher value will increase the transparency."
  },
  {
    id: "supertrendMinOpacity",
    type: "int",
    title: "SuperTrend Min Opacity",
    defval: 53,
    min: 0,
    max: 100,
    group: "SuperTrend",
    tooltip: "This setting sets the opacity of supertrend based on the KDE%. A lower value will decrease the transparency."
  },
  {
    id: "kdeBandwidth",
    type: "float",
    title: "Bandwidth",
    defval: 0.1,
    min: 0.01,
    step: 0.1,
    group: "KDE",
    tooltip: "This setting sets the smoothness of the KDE function output."
  },
  {
    id: "kdeStep",
    type: "int",
    title: "N\xBA Bins",
    defval: 100,
    min: 1,
    group: "KDE",
    tooltip: "The number of elements the KDE Probability array will have. Higher settings will result in greater precision."
  },
  {
    id: "activationThreshold",
    type: "float",
    title: "KDE Threshold %",
    defval: 70,
    min: 0,
    max: 100,
    step: 2.5,
    group: "KDE",
    tooltip: "This setting sets the KDE% threshold that must be exceeeded to indicate buy or sell signals."
  },
  {
    id: "barLength",
    type: "int",
    title: "Relative Volume Length",
    defval: 25,
    min: 1,
    group: "KDE",
    tooltip: "This setting sets the number of candles back to calculate Relative Breakout Volume"
  },
  {
    id: "activationThresholdEnabled",
    type: "bool",
    title: "Enable Activation Threshold",
    defval: false,
    group: "KDE",
    tooltip: "Only trigger a supertrend direction change if the relative volume's percentile is above the KDE Threshold %"
  },
  { id: "bearishColor", type: "color", title: "Bullish Break", defval: "#f23646", group: "Style", inline: "col" },
  { id: "bullishColor", type: "color", title: "Bearish Break", defval: "rgb(9, 209, 66)", group: "Style", inline: "col" },
  { id: "textColor", type: "color", title: "Text", defval: "#FFFFFF", group: "Style", inline: "col" },
  { id: "kdeLabelsEnabled", type: "bool", title: "KDE Labels", defval: true, group: "Style" },
  { id: "showSuperTrendLine", type: "bool", title: "Display SuperTrend Line", defval: true, group: "Style" },
  { id: "showFillColors", type: "bool", title: "Display Volume Gradient", defval: true, group: "Style" },
  { id: "showTrendColor", type: "bool", title: "Display Trend Color", defval: false, group: "Style" },
  { id: "showErrors", type: "bool", title: "Show Errors", defval: true, group: "Style" }
];
var plotConfig = [
  { id: "plot0", title: "Up direction", color: "#2962FF", lineWidth: 1, style: "linebr" },
  { id: "plot1", title: "Down direction", color: "#2962FF", lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "Body Middle", color: "#2962FF", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "SuperTrend + Relative Volume (Kernel Optimized) | Flux Charts",
  shortTitle: "SuperTrend + Relative Volume (Kernel Optimized) | Flux Charts",
  overlay: true
};
var MAX_LABELS = 500;
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var gaussian = (distance, bandwidth) => 1 / Math.sqrt(2 * Math.PI) * Math.pow(Math.E, -0.5 * Math.pow(distance / bandwidth, 2));
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const steps = Math.trunc(cfg.kdeStep);
  const threshold = cfg.activationThreshold / 100;
  const maxOpacity = cfg.supertrendMaxOpacity;
  const minOpacity = cfg.supertrendMinOpacity;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const [stSeries, dirSeries] = ta.supertrend(bars, cfg.atrMultiplier, cfg.atrLength);
  const supertrend = A(stSeries);
  const direction = A(dirSeries);
  const volume = bars.map((b) => b.volume ?? NaN);
  const buyTotal = S(bars.map((b, i) => volume[i] * (b.close - b.low) / (b.high - b.low)));
  const sellTotal = S(bars.map((b, i) => volume[i] * (b.high - b.close) / (b.high - b.low)));
  const buyAverage = A(ta.ema(buyTotal, cfg.barLength));
  const buyShort = A(ta.ema(buyTotal, 10));
  const sellAverage = A(ta.ema(sellTotal, cfg.barLength));
  const sellShort = A(ta.ema(sellTotal, 10));
  const kde = (arr) => {
    const stepCount = 6 / steps;
    const xArr = [];
    const yArr = [];
    for (let i = 0; i < steps; i++) {
      const point = -3 + i * stepCount;
      let temp = 0;
      for (let j = 0; j < arr.length; j++)
        temp += gaussian(point - arr[j], cfg.kdeBandwidth);
      xArr.push(point);
      yArr.push(temp);
    }
    const totalDensity = array.sum(yArr);
    for (let k = 0; k < yArr.length; k++)
      yArr[k] = yArr[k] / totalDensity;
    return [xArr, yArr];
  };
  const addBreak = (side, value) => {
    if (side.volumes.length >= steps)
      side.volumes.shift();
    side.volumes.push(value);
    const [x, y] = kde(array.standardize(side.volumes));
    side.x = x;
    side.ySum = [];
    let temp = 0;
    for (let i = 0; i < y.length; i++) {
      temp += y[i];
      side.ySum.push(temp);
    }
  };
  const probability = (side, value) => {
    const vol = (value - array.avg(side.volumes)) / array.stdev(side.volumes);
    const l = array.binary_search_leftmost(side.x, vol);
    const r = Math.min(array.binary_search_rightmost(side.x, vol), side.x.length - 1);
    const nearest = lt(Math.abs(vol - array.get(side.x, l)), Math.abs(vol - array.get(side.x, r))) ? l : r;
    return array.get(side.ySum, nearest);
  };
  const bullSide = { volumes: [], x: [], ySum: [] };
  const bearSide = { volumes: [], x: [], ySum: [] };
  const crossUp = callsite.crossover();
  const crossDown = callsite.crossunder();
  const up = new Array(n).fill(NaN);
  const down = new Array(n).fill(NaN);
  const lineColor = new Array(n);
  const fillColor = new Array(n);
  const markers = [];
  const barColors = [];
  const labels = [];
  const newLabel = (l) => {
    labels.push(l);
    if (labels.length > MAX_LABELS + 5)
      labels.splice(0, labels.length - MAX_LABELS);
  };
  let volumeProb = NaN;
  let trendUp = false;
  const bullFlags = [];
  const bearFlags = [];
  const gray = String(color.gray);
  const labelColor = String(color.new(color.blue, 100));
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const st = supertrend[i];
    const confirmed = i < n - 1 || lastBarConfirmedOf(chart);
    const crossedUp = crossUp(b.close, st);
    const crossedDown = crossDown(b.close, st);
    const bullishBreak = crossedUp && confirmed;
    const bearishBreak = crossedDown && confirmed;
    const buyVolume = buyShort[i] / buyAverage[i];
    const sellVolume = sellShort[i] / sellAverage[i];
    const hasVolume = !isNaN(volume[i]);
    if (hasVolume) {
      if (bullishBreak && Number.isFinite(buyVolume))
        addBreak(bullSide, buyVolume);
      if (bearishBreak && Number.isFinite(sellVolume))
        addBreak(bearSide, sellVolume);
    }
    const bull = direction[i] < 0 && hasVolume;
    const bear = direction[i] > 0 && hasVolume;
    if (bull && bullSide.volumes.length > 0)
      volumeProb = probability(bullSide, buyVolume);
    if (bear && bearSide.volumes.length > 0)
      volumeProb = probability(bearSide, sellVolume);
    const thresholdOk = !cfg.activationThresholdEnabled || ge(volumeProb, threshold);
    const bullCondition = bullishBreak && thresholdOk;
    const bearCondition = bearishBreak && thresholdOk;
    bullFlags.push(bullCondition);
    bearFlags.push(bearCondition);
    if (bullCondition)
      trendUp = true;
    else if (bearCondition)
      trendUp = false;
    const stColor = trendUp && bull ? cfg.bullishColor : !trendUp && bear ? cfg.bearishColor : gray;
    up[i] = bull ? st : NaN;
    down[i] = bear ? st : NaN;
    lineColor[i] = cfg.showSuperTrendLine ? stColor : "transparent";
    const transparency = maxOpacity - (volumeProb * (maxOpacity - minOpacity) + minOpacity) + minOpacity;
    fillColor[i] = String(color.new(stColor, cfg.showFillColors ? transparency : 100));
    const text = "Vol: " + str.tostring(volumeProb * 100, "#.#") + "%";
    if (bullCondition) {
      if (!isNaN(st)) {
        markers.push({
          time: b.time,
          position: "atPriceMiddle",
          price: st * 0.999,
          shape: "arrowUp",
          color: cfg.bullishColor,
          size: "normal",
          forceOverlay: true
        });
      }
      if (cfg.kdeLabelsEnabled) {
        newLabel({
          time: b.time,
          price: st * 0.999,
          text,
          color: labelColor,
          style: "label_up",
          textColor: cfg.textColor,
          forceOverlay: true
        });
      }
    }
    if (bearCondition) {
      if (!isNaN(st)) {
        markers.push({
          time: b.time,
          position: "atPriceMiddle",
          price: st * 1.001,
          shape: "arrowDown",
          color: cfg.bearishColor,
          size: "normal",
          forceOverlay: true
        });
      }
      if (cfg.kdeLabelsEnabled) {
        newLabel({
          time: b.time,
          price: st * 1.001,
          text,
          color: labelColor,
          style: "label_down",
          textColor: cfg.textColor,
          forceOverlay: true
        });
      }
    }
    if (cfg.showTrendColor)
      barColors.push({ time: b.time, color: trendUp ? cfg.bullishColor : cfg.bearishColor });
  }
  const tables = [];
  if (n > 0 && cfg.showErrors) {
    const lastVolume = volume[n - 1];
    const errorText = isNaN(lastVolume) || Math.abs(lastVolume) <= EPS ? "\u26A0\uFE0F No Volume Data Available for " + tickeridOf(chart) : bullSide.volumes.length !== steps || bearSide.volumes.length !== steps ? "\u26A0\uFE0F Not enough data. There were not enough SuperTrend Signals generated on this chart for the model. Lower bin value or change chart settings. " + tickeridOf(chart) : null;
    if (errorText !== null) {
      tables.push({
        position: "top_right",
        columns: 1,
        rows: 1,
        cells: [{ column: 0, row: 0, text: errorText, textColor: String(color.white), bgColor: String(color.red), textSize: "auto" }]
      });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: bars.map((b, i) => ({ time: b.time, value: up[i], color: lineColor[i] })),
      plot1: bars.map((b, i) => ({ time: b.time, value: down[i], color: lineColor[i] })),
      // barstate.isfirst ? na : (open + close) / 2
      plot2: bars.map((b, i) => ({ time: b.time, value: i === 0 ? NaN : (b.open + b.close) / 2 }))
    },
    fills: [
      { plot1: "plot2", plot2: "plot0", options: { fillgaps: false }, colors: fillColor },
      { plot1: "plot2", plot2: "plot1", options: { fillgaps: false }, colors: fillColor.slice() }
    ],
    markers,
    barColors,
    // a label with an na price is not drawn
    labels: labels.filter((l) => !isNaN(l.price)),
    tables,
    // alertcondition(bull_condition, "Bullish Trend") / alertcondition(bear_condition, "Bearish Trend")
    alerts: alertStates(alertConditions, bars, [bullFlags, bearFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Bullish Trend", message: "Alert Fired!" },
  { id: "alert1", title: "Bearish Trend", message: "Alert Fired!" }
];
var SupertrendRelativeVolumeKernel = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SupertrendRelativeVolumeKernel,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
