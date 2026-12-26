// src/community/clustering-volatility.ts
import { ta, Series, color, callsite } from "oakscriptjs";
var defaultInputs = {
  autoWindow: false,
  lookbackDays: 20,
  fixedWindowSize: 500,
  clusterCount: 5,
  clustMethod: "MinMax",
  atrLength: 14,
  adrLength: 14,
  shortChLength: 5,
  longChLength: 20,
  wATR: 1,
  wADR: 1,
  wChaikin: 1,
  normalizeWeights: true,
  invertClusters: false,
  scoreSmoothLength: 5,
  showBarColor: false
};
var inputConfig = [
  { id: "autoWindow", type: "bool", title: "Auto Select Window?", defval: false },
  { id: "lookbackDays", type: "float", title: "Lookback Days for Auto Selection", defval: 20 },
  { id: "fixedWindowSize", type: "int", title: "Fixed Window Size", defval: 500, min: 20 },
  { id: "clusterCount", type: "int", title: "Number of Clusters", defval: 5, min: 2, max: 9 },
  { id: "clustMethod", type: "string", title: "Normalization Method", defval: "MinMax", options: ["MinMax", "Rank", "Zscore"] },
  { id: "atrLength", type: "int", title: "ATR Period", defval: 14 },
  { id: "adrLength", type: "int", title: "ADR Period", defval: 14 },
  { id: "shortChLength", type: "int", title: "Chaikin Short EMA Period", defval: 5 },
  { id: "longChLength", type: "int", title: "Chaikin Long EMA Period", defval: 20 },
  { id: "wATR", type: "float", title: "Weight ATR", defval: 1, step: 0.1 },
  { id: "wADR", type: "float", title: "Weight ADR", defval: 1, step: 0.1 },
  { id: "wChaikin", type: "float", title: "Weight Chaikin Osc", defval: 1, step: 0.1 },
  { id: "normalizeWeights", type: "bool", title: "Normalize Weights to Sum to 1?", defval: true },
  { id: "invertClusters", type: "bool", title: "Invert Cluster Order?", defval: false },
  { id: "scoreSmoothLength", type: "int", title: "EMA Period for Score Smoothing", defval: 5 },
  { id: "showBarColor", type: "bool", title: "Show Bar Colors?", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "Score (0..1) [Smoothed]", color: color.yellow, lineWidth: 2 }
];
var metadata = {
  title: "Clustering Volatility (ATR-ADR-ChaikinVol) [Sam SDF-Solutions]",
  shortTitle: "ClustVol (ATR-ADR-ChaikinVol)",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ne = (a, b) => !isNaN(a) && !isNaN(b) && !eq(a, b);
var CLUSTER_COLORS = [
  color.gray,
  color.yellow,
  color.orange,
  color.red,
  color.fuchsia,
  color.lime,
  "#00FFFF",
  "#800080",
  "#008000",
  "#808080"
];
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const windowSize = bars.map((b, i) => {
    if (!cfg.autoWindow)
      return cfg.fixedWindowSize;
    const currentRes = i > 0 ? (b.time - bars[i - 1].time) * 1e3 / 6e4 : NaN;
    const autoWindowFloat = cfg.lookbackDays * (390 / currentRes);
    return gt(autoWindowFloat, 20) ? Math.round(autoWindowFloat) : 20;
  });
  const minmaxSite = () => {
    const lowest = callsite.lowest();
    const highest = callsite.highest();
    return (src, len) => {
      const mn = lowest(src, len);
      const mx = highest(src, len);
      const rg = mx - mn;
      return !isNaN(rg) && ne(rg, 0) ? (src - mn) / rg : NaN;
    };
  };
  const rankSite = () => {
    const buffer = [];
    return (src, len) => {
      if (!isNaN(src))
        buffer.push(src);
      if (buffer.length > len)
        buffer.shift();
      const size = buffer.length;
      if (size <= 1)
        return NaN;
      const temp = [...buffer].sort((a, b) => a - b);
      const currentVal = buffer[size - 1];
      for (let k = 0; k < size; k++)
        if (ge(temp[k], currentVal))
          return k / (size - 1);
      return NaN;
    };
  };
  const normalize = (src) => {
    if (cfg.clustMethod === "MinMax") {
      const site2 = minmaxSite();
      return src.map((v, i) => site2(v, windowSize[i]));
    }
    if (cfg.clustMethod === "Rank") {
      const site2 = rankSite();
      return src.map((v, i) => site2(v, windowSize[i]));
    }
    const meanVal = A(ta.sma(S(src), S(windowSize)));
    const stdDev = A(ta.stdev(S(src), S(windowSize)));
    const z = src.map((v, i) => ne(stdDev[i], 0) ? (v - meanVal[i]) / stdDev[i] : 0);
    const site = minmaxSite();
    return z.map((v, i) => site(v, windowSize[i]));
  };
  const atrValue = A(ta.atr(bars, cfg.atrLength));
  const adrValue = A(ta.sma(S(bars.map((b) => b.high - b.low)), cfg.adrLength));
  const adLine = new Array(n);
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const vol = b.volume ?? NaN;
    const adValue = eq(b.high, b.low) ? 0 : vol * (b.close - b.low - (b.high - b.close)) / (b.high - b.low);
    const prev = i > 0 && !isNaN(adLine[i - 1]) ? adLine[i - 1] : 0;
    adLine[i] = prev + adValue;
  }
  const emaShort = A(ta.ema(S(adLine), cfg.shortChLength));
  const emaLong = A(ta.ema(S(adLine), cfg.longChLength));
  const chaikinOsc = emaShort.map((v, i) => v - emaLong[i]);
  const normATR = normalize(atrValue);
  const normADR = normalize(adrValue);
  const normChaikin = normalize(chaikinOsc);
  const totalWeight = cfg.wATR + cfg.wADR + cfg.wChaikin;
  const useNorm = cfg.normalizeWeights && ne(totalWeight, 0);
  const wAtr = useNorm ? cfg.wATR / totalWeight : cfg.wATR;
  const wAdr = useNorm ? cfg.wADR / totalWeight : cfg.wADR;
  const wCh = useNorm ? cfg.wChaikin / totalWeight : cfg.wChaikin;
  const scoreLowest = callsite.lowest();
  const scoreHighest = callsite.highest();
  const scoreNormalized = new Array(n);
  for (let i = 0; i < n; i++) {
    let rawScore = 0;
    rawScore += isNaN(normATR[i]) ? 0 : normATR[i] * wAtr;
    rawScore += isNaN(normADR[i]) ? 0 : normADR[i] * wAdr;
    rawScore += isNaN(normChaikin[i]) ? 0 : normChaikin[i] * wCh;
    const scoreMin = scoreLowest(rawScore, windowSize[i]);
    const scoreMax = scoreHighest(rawScore, windowSize[i]);
    const scoreRange = scoreMax - scoreMin;
    let s = isNaN(scoreRange) || eq(scoreRange, 0) ? NaN : (rawScore - scoreMin) / scoreRange;
    if (cfg.invertClusters)
      s = 1 - s;
    scoreNormalized[i] = isNaN(s) ? NaN : Math.max(0, Math.min(s, 1));
  }
  const smoothedScore = A(ta.ema(S(scoreNormalized), cfg.scoreSmoothLength));
  const plot0 = bars.map((b, i) => {
    const s = smoothedScore[i];
    const c = lt(s, 0.2) ? color.lime : gt(s, 0.8) ? color.red : color.yellow;
    return { time: b.time, value: Number.isFinite(s) ? s : NaN, color: c };
  });
  const barColors = [];
  if (cfg.showBarColor) {
    for (let i = 0; i < n; i++) {
      const s = smoothedScore[i];
      let idx = 0;
      if (!isNaN(s)) {
        const clusterFloor = Math.floor(s * (cfg.clusterCount - 1));
        const clusterIndex = clusterFloor < 0 ? 0 : clusterFloor > cfg.clusterCount - 1 ? cfg.clusterCount - 1 : clusterFloor;
        idx = clusterIndex + 1;
      }
      barColors.push({ time: bars[i].time, color: CLUSTER_COLORS[idx] });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 },
    barColors
  };
}
var ClusteringVolatility = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ClusteringVolatility,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
