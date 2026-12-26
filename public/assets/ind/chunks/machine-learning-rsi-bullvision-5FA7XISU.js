// src/community/machine-learning-rsi-bullvision.ts
import {
  ta,
  math,
  str,
  color,
  callsite,
  Series
} from "oakscriptjs";
var defaultInputs = {
  rsiLength: 14,
  useSmoothing: true,
  smoothingLength: 3,
  maType: "ALMA",
  almaSigma: 4,
  rsiOverbought: 70,
  rsiOversold: 30,
  useKnn: true,
  knnNeighbors: 5,
  knnLookback: 100,
  knnWeight: 0.4,
  featureCount: 3,
  useFilter: true,
  filterMethod: "Kalman",
  filterStrength: 0.3,
  neonEffect: true,
  colorScheme: "Classic",
  colorMode: "Trend Following"
};
var G_RSI = "\u{1F4CA} ================ RSI Base Settings ================";
var G_THRESHOLD = "\u{1F4CF} ================ Threshold Settings ================";
var G_KNN = "\u{1F9E0} ================ KNN Machine Learning ================";
var G_FILTER = "\u{1F50D} ================ Advanced Filtering ================";
var G_VISUAL = "\u{1F3A8} ================ Visual Settings ================";
var inputConfig = [
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14, min: 1, group: G_RSI },
  { id: "useSmoothing", type: "bool", title: "Apply Moving Average", defval: true, group: G_RSI },
  { id: "smoothingLength", type: "int", title: "MA Length", defval: 3, min: 1, group: G_RSI },
  {
    id: "maType",
    type: "string",
    title: "Moving Average Type",
    defval: "ALMA",
    options: ["SMA", "EMA", "DEMA", "TEMA", "WMA", "VWMA", "SMMA", "HMA", "LSMA", "ALMA"],
    group: G_RSI
  },
  { id: "almaSigma", type: "int", title: "ALMA Sigma", defval: 4, min: 1, group: G_RSI },
  { id: "rsiOverbought", type: "int", title: " Overbought Level", defval: 70, min: 50, max: 100, group: G_THRESHOLD },
  { id: "rsiOversold", type: "int", title: " Oversold Level", defval: 30, min: 0, max: 50, group: G_THRESHOLD },
  { id: "useKnn", type: "bool", title: "Enable KNN Machine Learning", defval: true, group: G_KNN },
  { id: "knnNeighbors", type: "int", title: "K - Number of Neighbors", defval: 5, min: 1, max: 50, group: G_KNN },
  { id: "knnLookback", type: "int", title: "Historical Period for KNN", defval: 100, min: 20, max: 500, group: G_KNN },
  { id: "knnWeight", type: "float", title: "ML Weight vs Standard RSI", defval: 0.4, min: 0, max: 1, step: 0.1, group: G_KNN },
  {
    id: "featureCount",
    type: "int",
    title: "Number of Features",
    defval: 3,
    min: 1,
    max: 5,
    group: G_KNN,
    tooltip: "Number of characteristics for finding similar market conditions"
  },
  { id: "useFilter", type: "bool", title: "Apply Additional Smoothing", defval: true, group: G_FILTER },
  {
    id: "filterMethod",
    type: "string",
    title: "Smoothing Method",
    defval: "Kalman",
    options: ["None", "Kalman", "DoubleEMA", "ALMA"],
    group: G_FILTER
  },
  { id: "filterStrength", type: "float", title: "Smoothing Parameter", defval: 0.3, min: 0.01, max: 1, step: 0.01, group: G_FILTER },
  { id: "neonEffect", type: "bool", title: "Neon Effect", defval: true, group: G_VISUAL, tooltip: "Enable vibrant neon-like colors" },
  {
    id: "colorScheme",
    type: "string",
    title: "Color Palette",
    defval: "Classic",
    options: ["Classic", "Deuteranopia", "Protanopia", "Tritanopia", "Monochrome"],
    group: G_VISUAL
  },
  {
    id: "colorMode",
    type: "string",
    title: "Coloring Mode",
    defval: "Trend Following",
    options: ["None", "Trend Following", "Impulse"],
    group: G_VISUAL
  }
];
var NEON_BULL = String(color.rgb(0, 255, 187));
var NEON_BEAR = String(color.rgb(255, 17, 0));
var MID_COLOR = String(color.new(color.white, 70));
var BLUE = "#2962FF";
var plotConfig = [
  { id: "plot0", title: "RSI KNN", color: NEON_BULL, lineWidth: 3 },
  { id: "plot1", title: "50 Level", color: MID_COLOR, lineWidth: 1 },
  { id: "plot2", title: "Overbought Zone Top", color: NEON_BEAR, lineWidth: 1, display: "none" },
  { id: "plot3", title: "Overbought Level", color: NEON_BEAR, lineWidth: 1 },
  { id: "plot4", title: "Overbought Zone Middle", color: BLUE, lineWidth: 1, display: "none" },
  { id: "plot5", title: "Oversold Level", color: NEON_BULL, lineWidth: 1 },
  { id: "plot6", title: "Oversold Zone Bottom", color: NEON_BULL, lineWidth: 1, display: "none" },
  { id: "plot7", title: "Oversold Zone Middle", color: BLUE, lineWidth: 1, display: "none" }
];
var fillConfig = [
  { id: "fill_0", plot1: "plot0", plot2: "plot1", color: NEON_BULL, title: "Plots Background" }
];
var metadata = {
  title: " Machine Learning RSI \u2551 BullVision",
  shortTitle: "\u{1F916}\u{1F9E0} Machine Learning RSI \u2551 BullVision\u{1F916}\u{1F9E0}",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var TABLE_COLOR = "#160d0db3";
var NO_COLOR = "#00000000";
function loopExtremeSite(isLowest, length) {
  const kept = [];
  const better = (a, b) => isLowest ? a < b : a > b;
  let bar = NaN;
  let own = NaN;
  let before = NaN;
  let beforeAll = NaN;
  return (barIndex, value) => {
    if (barIndex !== bar) {
      if (!Number.isNaN(own))
        kept.push(own);
      bar = barIndex;
      own = NaN;
      before = NaN;
      beforeAll = NaN;
      for (let k = kept.length - 1, count = 0; k >= 0 && count < length; k--, count++) {
        const v = kept[k];
        if (count < length - 1 && (Number.isNaN(before) || better(v, before)))
          before = v;
        if (Number.isNaN(beforeAll) || better(v, beforeAll))
          beforeAll = v;
      }
    }
    if (Number.isFinite(value))
      own = value;
    if (barIndex < length - 1)
      return NaN;
    if (Number.isNaN(own))
      return beforeAll;
    return !Number.isNaN(before) && better(before, own) ? before : own;
  };
}
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const knnLookback = Math.trunc(cfg.knnLookback);
  const featureCount = Math.trunc(cfg.featureCount);
  const { knnWeight, filterStrength } = cfg;
  const [bullColor, bearColor] = (() => {
    switch (cfg.colorScheme) {
      case "Classic":
        return [cfg.neonEffect ? NEON_BULL : String(color.rgb(0, 183, 18)), cfg.neonEffect ? NEON_BEAR : String(color.rgb(195, 0, 16))];
      case "Deuteranopia":
        return [String(color.rgb(0, 170, 255)), String(color.rgb(255, 204, 0))];
      case "Protanopia":
        return [String(color.rgb(0, 170, 230)), String(color.rgb(230, 175, 0))];
      case "Tritanopia":
        return [String(color.rgb(255, 112, 0)), String(color.rgb(0, 33, 171))];
      default:
        return [String(color.rgb(222, 226, 230)), String(color.rgb(73, 80, 87))];
    }
  })();
  const close = bars.map((b) => b.close);
  const baseRsiSeries = ta.rsi(new Series(bars, (b) => b.close), Math.trunc(cfg.rsiLength));
  const baseRsi = A(baseRsiSeries);
  const smoothedRsi = (() => {
    const length = Math.trunc(cfg.smoothingLength);
    const src = baseRsiSeries;
    switch (cfg.maType) {
      case "SMA":
        return A(ta.sma(src, length));
      case "EMA":
        return A(ta.ema(src, length));
      case "DEMA": {
        const e1 = ta.ema(src, length);
        const a1 = A(e1);
        const a2 = A(ta.ema(e1, length));
        return a1.map((v, i) => 2 * v - a2[i]);
      }
      case "TEMA": {
        const e1 = ta.ema(src, length);
        const e2 = ta.ema(e1, length);
        const a1 = A(e1);
        const a2 = A(e2);
        const a3 = A(ta.ema(e2, length));
        return a1.map((v, i) => 3 * (v - a2[i]) + a3[i]);
      }
      case "WMA":
        return baseRsi.map((_v, i) => {
          let norm = 0;
          let sum = 0;
          for (let k = 0; k <= length - 1; k++) {
            const weight = length - k;
            norm += weight;
            sum += (i - k >= 0 ? baseRsi[i - k] : NaN) * weight;
          }
          return sum / norm;
        });
      case "VWMA":
        return A(ta.vwma(src, length, new Series(bars, (b) => b.volume ?? NaN)));
      case "SMMA":
        return A(ta.rma(src, length));
      case "HMA":
        return A(ta.hma(src, length));
      case "LSMA":
        return A(ta.linreg(src, length, 0));
      default:
        return A(ta.alma(src, length, 0.85, Math.trunc(cfg.almaSigma)));
    }
  })();
  const standardRsi = cfg.useSmoothing ? smoothedRsi : baseRsi;
  const rsiSeries = S(standardRsi);
  const scale = (source, maxVal, minVal) => {
    const valueRange = maxVal - minVal;
    return Math.abs(valueRange) > EPS ? (source - minVal) / valueRange : 0.5;
  };
  const normalizeSeries = (source) => {
    const s = S(source);
    const hi = A(ta.highest(s, knnLookback));
    const lo = A(ta.lowest(s, knnLookback));
    return source.map((v, i) => scale(v, hi[i], lo[i]));
  };
  const current = [normalizeSeries(standardRsi)];
  if (featureCount >= 2)
    current.push(normalizeSeries(standardRsi.map((v, i) => v - (i >= 3 ? standardRsi[i - 3] : NaN))));
  if (featureCount >= 3)
    current.push(normalizeSeries(A(ta.stdev(rsiSeries, 10))));
  if (featureCount >= 4) {
    const l0 = A(ta.linreg(rsiSeries, 5, 0));
    const l1 = A(ta.linreg(rsiSeries, 5, 1));
    current.push(normalizeSeries(l0.map((v, i) => v - l1[i])));
  }
  if (featureCount >= 5)
    current.push(normalizeSeries(close.map((v, i) => v - (i >= 5 ? close[i - 5] : NaN))));
  const loopNormalize = () => {
    const hi = loopExtremeSite(false, knnLookback);
    const lo = loopExtremeSite(true, knnLookback);
    return (bar, source) => scale(source, hi(bar, source), lo(bar, source));
  };
  const loopMomentum = (length) => {
    const kept = [];
    return (bar, source) => {
      while (kept.length < bar)
        kept.push(kept.length > 0 ? kept[kept.length - 1] : NaN);
      const before = bar - length >= 0 ? kept[bar - length] : NaN;
      kept[bar] = source;
      return source - before;
    };
  };
  const norm1 = loopNormalize();
  const momentum2 = loopMomentum(3);
  const norm2 = loopNormalize();
  const stdev3 = callsite.stdev();
  const norm3 = loopNormalize();
  const linregA = callsite.linreg();
  const linregB = callsite.linreg();
  const norm4 = loopNormalize();
  const momentum5 = loopMomentum(5);
  const norm5 = loopNormalize();
  const mlRsi = new Array(n);
  const distances = [];
  const indices = [];
  const historical = [];
  const at = (a, i) => i >= 0 ? a[i] : NaN;
  const knnNeighbors = Math.trunc(cfg.knnNeighbors);
  for (let b = 0; b < n; b++) {
    let enhancedRsi = standardRsi[b];
    distances.length = 0;
    indices.length = 0;
    for (let i = 1; i <= knnLookback; i++) {
      if (!(i < b))
        continue;
      historical.length = 0;
      const past = at(standardRsi, b - i);
      historical.push(norm1(b, past));
      if (featureCount >= 2)
        historical.push(norm2(b, momentum2(b, past)));
      if (featureCount >= 3)
        historical.push(norm3(b, stdev3(b, past, 10)));
      if (featureCount >= 4)
        historical.push(norm4(b, linregA(b, past, 5, 0) - linregB(b, past, 5, 1)));
      if (featureCount >= 5)
        historical.push(norm5(b, momentum5(b, at(close, b - i))));
      let sum = 0;
      for (let f = 0; f < historical.length; f++)
        sum += math.pow(current[f][b] - historical[f], 2);
      distances.push(math.sqrt(sum));
      indices.push(i);
    }
    if (distances.length > 1) {
      for (let i = 0; i <= distances.length - 2; i++) {
        for (let j = 0; j <= distances.length - 2 - i; j++) {
          if (gt(distances[j], distances[j + 1])) {
            const tempDist = distances[j];
            distances[j] = distances[j + 1];
            distances[j + 1] = tempDist;
            const tempIdx = indices[j];
            indices[j] = indices[j + 1];
            indices[j + 1] = tempIdx;
          }
        }
      }
      let weightedSum = 0;
      let weightSum = 0;
      const effectiveK = Math.min(knnNeighbors, distances.length);
      for (let i = 0; i <= effectiveK - 1; i++) {
        const idx = indices[i];
        const dist = distances[i];
        const weight = lt(dist, 1e-4) ? 1 : 1 / dist;
        const neighborRsi = at(standardRsi, b - (idx - 1));
        if (!isNaN(neighborRsi)) {
          weightedSum += neighborRsi * weight;
          weightSum += weight;
        }
      }
      if (gt(weightSum, 0)) {
        const knnRsi = weightedSum / weightSum;
        enhancedRsi = (1 - knnWeight) * standardRsi[b] + knnWeight * knnRsi;
        enhancedRsi = Math.max(0, Math.min(100, enhancedRsi));
      }
    }
    mlRsi[b] = cfg.useKnn ? enhancedRsi : standardRsi[b];
  }
  const filteredRsi = (() => {
    switch (cfg.filterMethod) {
      case "None":
        return mlRsi;
      case "Kalman": {
        let kfRsi = NaN;
        return mlRsi.map((v) => {
          kfRsi = isNaN(kfRsi) ? v : kfRsi + filterStrength * (v - kfRsi);
          return kfRsi;
        });
      }
      case "DoubleEMA": {
        const ema1 = ta.ema(S(mlRsi), math.round(filterStrength * 10));
        return A(ta.ema(ema1, math.round(filterStrength * 5)));
      }
      case "ALMA":
        return A(ta.alma(S(mlRsi), math.round(filterStrength * 20), 0, 6));
      default:
        return mlRsi;
    }
  })();
  const finalRsi = cfg.useFilter ? filteredRsi : mlRsi;
  const overbought = cfg.rsiOverbought;
  const oversold = cfg.rsiOversold;
  const WHITE = String(color.white);
  const GRAY = String(color.gray);
  const barBull = String(color.new(bullColor, 20));
  const barBear = String(color.new(bearColor, 20));
  const plot0 = [];
  const topValue = [];
  const bottomValue = [];
  const topColor = [];
  const bottomColor = [];
  const barColors = [];
  const cells = /* @__PURE__ */ new Map();
  const cell = (column, row, text, bgColor) => {
    cells.set(`${column},${row}`, { column, row, text, textColor: WHITE, bgColor, textSize: "auto" });
  };
  for (let i = 0; i < n; i++) {
    const v = finalRsi[i];
    const above = gt(v, 50);
    let indicatorColor;
    if (cfg.colorMode === "None")
      indicatorColor = null;
    else if (cfg.colorMode === "Trend Following")
      indicatorColor = above ? bullColor : bearColor;
    else {
      indicatorColor = gt(v, overbought) ? bullColor : lt(v, oversold) ? bearColor : lt(v, 55) && gt(v, 45) ? WHITE : GRAY;
    }
    plot0.push({ time: bars[i].time, value: v, color: indicatorColor ?? "transparent" });
    topValue.push(above ? v : 50);
    bottomValue.push(above ? 50 : v);
    topColor.push(cfg.neonEffect ? above ? indicatorColor : NO_COLOR : NO_COLOR);
    bottomColor.push(cfg.neonEffect ? above ? NO_COLOR : indicatorColor : NO_COLOR);
    barColors.push({ time: bars[i].time, color: above ? barBull : barBear });
    if (i % 10 === 0) {
      const context = cfg.colorMode === "Trend Following" ? above ? "Bullish Trend" : "Bearish Trend" : cfg.colorMode === "Impulse" ? gt(v, overbought) ? "Bullish Impulse" : lt(v, oversold) ? "Bearish Impulse" : "None" : "None";
      cell(0, 0, "Mode", TABLE_COLOR);
      cell(1, 0, cfg.colorMode, TABLE_COLOR);
      cell(0, 1, "Detected", TABLE_COLOR);
      cell(1, 1, context, TABLE_COLOR);
      cell(0, 2, "Machine Learning", TABLE_COLOR);
      cell(1, 2, cfg.useKnn ? "YES" : "NO", TABLE_COLOR);
      cell(0, 3, "OB/OS Thresholds", TABLE_COLOR);
      cell(1, 3, str.tostring(overbought) + " / " + str.tostring(oversold), String(color.new(color.black, 70)));
    }
  }
  const level = (value, css) => bars.map((b) => ({ time: b.time, value, ...css ? { color: css } : {} }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0,
      plot1: level(50, MID_COLOR),
      plot2: level(100, bearColor),
      plot3: level(overbought, bearColor),
      plot4: level((100 + overbought) / 2),
      plot5: level(oversold, bullColor),
      plot6: level(0, bullColor),
      plot7: level(oversold / 2)
    },
    fills: [
      {
        plot1: "plot0",
        plot2: "plot1",
        options: { title: "Plots Background" },
        gradient: { topValue, bottomValue, topColor, bottomColor }
      }
    ],
    barColors,
    tables: n > 0 ? [{
      position: "top_right",
      columns: 4,
      rows: 6,
      cells: [...cells.values()],
      bgColor: TABLE_COLOR,
      borderColor: TABLE_COLOR,
      borderWidth: 1,
      frameColor: "#ffffff",
      frameWidth: 1,
      forceOverlay: true
    }] : []
  };
}
var MachineLearningRsiBullvision = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig
};
export {
  MachineLearningRsiBullvision,
  calculate,
  defaultInputs,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig
};
