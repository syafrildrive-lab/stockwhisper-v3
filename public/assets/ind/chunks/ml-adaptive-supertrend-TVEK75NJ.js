import {
  alertStates,
  crossedOver,
  crossedUnder
} from "./chunk-JJ5JHFUC.js";
import {
  backgroundColorOf,
  foregroundColorOf,
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/ml-adaptive-supertrend.ts
import { ta, Series, color, str } from "oakscriptjs";
var defaultInputs = {
  atrLen: 10,
  fact: 3,
  trainLen: 100,
  highvol: 0.75,
  midvol: 0.5,
  lowvol: 0.25,
  t1: 70,
  t2: 95,
  green: "#00ffbb",
  red: "#ff1100"
};
var inputConfig = [
  { id: "atrLen", type: "int", title: "ATR Length", defval: 10, group: "SuperTrend Settings" },
  { id: "fact", type: "float", title: "SuperTrend Factor", defval: 3, group: "SuperTrend Settings" },
  { id: "trainLen", type: "int", title: "Training Data Length", defval: 100, group: "K-Means Settings" },
  {
    id: "highvol",
    type: "float",
    title: "Initial High volatility Percentile Guess",
    defval: 0.75,
    max: 1,
    group: "K-Means Settings",
    tooltip: "The initial guess of where the potential 'high volatility' area is, a value of 0.75 will take the 75th percentile of the range of ATR values over the training data period"
  },
  {
    id: "midvol",
    type: "float",
    title: "Initial Medium volatility Percentile Guess",
    defval: 0.5,
    max: 1,
    group: "K-Means Settings",
    tooltip: "The initial guess of where the potential 'medium volatility' area is, a value of 0.5 will take the 50th percentile of the range of ATR values over the training data period"
  },
  {
    id: "lowvol",
    type: "float",
    title: "Initial Low volatility Percentile Guess",
    defval: 0.25,
    max: 1,
    group: "K-Means Settings",
    tooltip: "The initial guess of where the potential 'low volatility' area is, a value of 0.25 will take the 25th percentile of the range of ATR values over the training data period"
  },
  { id: "t1", type: "int", title: "Transparency 1", defval: 70, min: 0, max: 100, group: "Appearance" },
  { id: "t2", type: "int", title: "Transparency 2", defval: 95, min: 0, max: 100, group: "Appearance" },
  { id: "green", type: "color", title: "Bullish Color", defval: "#00ffbb", group: "Appearance" },
  { id: "red", type: "color", title: "Bearish Color", defval: "#ff1100", group: "Appearance" }
];
var plotConfig = [
  { id: "plot0", title: "Plot", color: String(color.new("#00ffbb", 70)), lineWidth: 1, style: "linebr" },
  { id: "plot1", title: "Plot", color: String(color.new("#ff1100", 70)), lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "Body Middle", color: "#2962FF", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Machine Learning Adaptive SuperTrend [AlgoAlpha]",
  shortTitle: "AlgoAlpha - \u{1F916} Adaptive SuperTrend",
  overlay: true
};
var alertConditions = [
  { id: "alert0", title: "Bullish Trend Shift", message: "Alert Fired!" },
  { id: "alert1", title: "Bearish Trend Shift", message: "Alert Fired!" },
  { id: "alert2", title: "High Volatility", message: "Alert Fired!" },
  { id: "alert3", title: "Medium Volatility", message: "Alert Fired!" },
  { id: "alert4", title: "Low Volatility", message: "Alert Fired!" },
  { id: "alert5", title: "Low Volatility", message: "Alert Fired!" }
];
var MAX_LABELS = 500;
var MAX_ITERATIONS = 1e4;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
var nz = (v) => Number.isNaN(v) ? 0 : v;
function calculate(bars, inputs = {}, chart) {
  const { atrLen, fact, trainLen, highvol, midvol, lowvol, t1, t2, green, red } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const chartFg = foregroundColorOf(chart);
  const chartBg = backgroundColorOf(chart);
  const A = (s) => s.toArray().map((v) => v === null || v === void 0 ? NaN : v);
  const volatility = A(ta.atr(bars, atrLen));
  const upper = A(ta.highest(Series.fromArray(bars, volatility), trainLen));
  const lower = A(ta.lowest(Series.fromArray(bars, volatility), trainLen));
  const atr7 = A(ta.atr(bars, 7));
  const cluster = new Array(n).fill(-1);
  const assigned = new Array(n).fill(NaN);
  let lastHv = NaN, lastMv = NaN, lastLv = NaN, lastSizeA = 0, lastSizeB = 0, lastSizeC = 0;
  for (let i = 0; i < n; i++) {
    const range = upper[i] - lower[i];
    const amean = [lower[i] + range * highvol];
    const bmean = [lower[i] + range * midvol];
    const cmean = [lower[i] + range * lowvol];
    let sizeA = 0, sizeB = 0, sizeC = 0;
    if (nz(volatility[i]) > 0 && i >= trainLen - 1) {
      const moving = (m) => m.length === 1 || ne(m[0], m[1]);
      let guard = 0;
      while ((moving(amean) || moving(bmean) || moving(cmean)) && guard++ < MAX_ITERATIONS) {
        let sa = 0, sb = 0, sc = 0;
        sizeA = 0;
        sizeB = 0;
        sizeC = 0;
        for (let k = trainLen - 1; k >= 0; k--) {
          const v = i - k >= 0 ? volatility[i - k] : NaN;
          const d1 = Math.abs(v - amean[0]);
          const d2 = Math.abs(v - bmean[0]);
          const d3 = Math.abs(v - cmean[0]);
          if (lt(d1, d2) && lt(d1, d3)) {
            sa += v;
            sizeA++;
          }
          if (lt(d2, d1) && lt(d2, d3)) {
            sb += v;
            sizeB++;
          }
          if (lt(d3, d1) && lt(d3, d2)) {
            sc += v;
            sizeC++;
          }
        }
        amean.unshift(sizeA ? sa / sizeA : NaN);
        bmean.unshift(sizeB ? sb / sizeB : NaN);
        cmean.unshift(sizeC ? sc / sizeC : NaN);
      }
    }
    const centroids = [amean[0], bmean[0], cmean[0]];
    const distances = centroids.map((c2) => Math.abs(volatility[i] - c2));
    let min = NaN;
    for (const d of distances)
      if (!Number.isNaN(d) && (Number.isNaN(min) || d < min))
        min = d;
    const c = Number.isNaN(min) ? -1 : distances.findIndex((d) => eq(d, min));
    cluster[i] = c;
    assigned[i] = c === -1 ? NaN : centroids[c];
    if (i === n - 1) {
      [lastHv, lastMv, lastLv] = centroids;
      lastSizeA = sizeA;
      lastSizeB = sizeB;
      lastSizeC = sizeC;
    }
  }
  const st = new Array(n).fill(NaN);
  const dir = new Array(n).fill(1);
  let prevLb = NaN, prevUb = NaN;
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const src = (b.high + b.low) / 2;
    let ub = src + fact * assigned[i];
    let lb = src - fact * assigned[i];
    const pLb = nz(prevLb);
    const pUb = nz(prevUb);
    const close1 = i > 0 ? bars[i - 1].close : NaN;
    lb = gt(lb, pLb) || lt(close1, pLb) ? lb : pLb;
    ub = lt(ub, pUb) || gt(close1, pUb) ? ub : pUb;
    const prevSt = i > 0 ? st[i - 1] : NaN;
    let d;
    if (Number.isNaN(i > 0 ? assigned[i - 1] : NaN))
      d = 1;
    else if (eq(prevSt, pUb))
      d = gt(b.close, ub) ? -1 : 1;
    else
      d = lt(b.close, lb) ? 1 : -1;
    dir[i] = d;
    st[i] = d === -1 ? lb : ub;
    prevLb = lb;
    prevUb = ub;
  }
  const greenT1 = String(color.new(green, t1));
  const greenT2 = String(color.new(green, t2));
  const redT1 = String(color.new(red, t1));
  const redT2 = String(color.new(red, t2));
  const plot0 = bars.map((b, i) => ({ time: b.time, value: gt(b.close, st[i]) ? st[i] : NaN, color: greenT1 }));
  const plot1 = bars.map((b, i) => ({ time: b.time, value: lt(b.close, st[i]) ? st[i] : NaN, color: redT1 }));
  const bodyMid = bars.map((b) => (b.open + b.close) / 2);
  const plot2 = bars.map((b, i) => ({ time: b.time, value: i === 0 ? NaN : bodyMid[i] }));
  const bullShift = crossedUnder(dir, 0);
  const bearShift = crossedOver(dir, 0);
  const markers = [];
  const labels = [];
  for (let i = 0; i < n; i++) {
    const t = bars[i].time;
    if (bullShift[i] && Number.isFinite(st[i])) {
      markers.push({
        id: "shape0",
        time: t,
        position: "atPriceBottom",
        price: st[i],
        shape: "labelUp",
        color: green,
        text: "\u25B2",
        textColor: chartFg,
        size: "small"
      });
    }
    if (bearShift[i] && Number.isFinite(st[i])) {
      markers.push({
        id: "shape1",
        time: t,
        position: "atPriceTop",
        price: st[i],
        shape: "labelDown",
        color: red,
        text: "\u25BC",
        textColor: chartFg,
        size: "small"
      });
    }
    const base = dir[i] > 0 ? red : green;
    labels.push({
      time: t,
      price: dir[i] > 0 ? st[i] + atr7[i] : st[i] - atr7[i],
      text: String(4 - (cluster[i] + 1)),
      style: "none",
      textColor: String(color.from_gradient(cluster[i] + 1, 1, 3, color.new(base, 30), color.new(base, 90)))
    });
  }
  const shownLabels = labels.slice(-MAX_LABELS).filter((l) => Number.isFinite(l.price));
  const tables = [];
  if (n > 0) {
    const vol = volatility[n - 1];
    const c = cluster[n - 1];
    const f = (v) => str.format("{0,number,#.##}", v);
    const cells = [];
    const cell = (column, row, text, textColor, bgColor) => {
      cells.push({ column, row, text, textColor, textHAlign: "center", ...bgColor ? { bgColor } : {} });
    };
    cell(0, 0, "Cluster Number (Volatility Level)", chartFg);
    cell(1, 0, "Cluster Centroid (ATR)", chartFg);
    cell(2, 0, "Cluster Size (No. of Data Points in Each Cluster)", chartFg);
    cell(3, 0, "Current Volatility", chartFg);
    cell(0, 1, "3 (High)", chartFg);
    cell(0, 2, "2 (Medium)", chartFg);
    cell(0, 3, "1 (Low)", chartFg);
    cell(1, 1, f(lastHv), chartFg);
    cell(1, 2, f(lastMv), chartFg);
    cell(1, 3, f(lastLv), chartFg);
    cell(2, 1, f(lastSizeC), chartFg);
    cell(2, 2, f(lastSizeB), chartFg);
    cell(2, 3, f(lastSizeA), chartFg);
    cell(3, 1, `HIGH (ATR: ${f(vol)})`, chartBg, c === 0 ? chartFg : chartBg);
    cell(3, 2, `MEDIUM (ATR: ${f(vol)})`, chartBg, c === 1 ? chartFg : chartBg);
    cell(3, 3, `LOW (ATR: ${f(vol)})`, chartBg, c === 2 ? chartFg : chartBg);
    tables.push({
      position: "top_right",
      columns: 4,
      rows: 4,
      cells,
      bgColor: chartBg,
      borderWidth: 1,
      borderColor: chartFg,
      frameColor: chartFg,
      frameWidth: 1
    });
  }
  const lastConfirmed = lastBarConfirmedOf(chart);
  const confirmed = (i) => i < n - 1 || lastConfirmed;
  const changedTo = (k) => cluster.map((c, i) => confirmed(i) && c === k && i > 0 && cluster[i - 1] !== k);
  const lowFlags = changedTo(2);
  const flags = [
    bullShift.map((v, i) => v && confirmed(i)),
    bearShift.map((v, i) => v && confirmed(i)),
    changedTo(0),
    changedTo(1),
    lowFlags,
    lowFlags
  ];
  const constant = (v) => new Array(n).fill(v);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1, plot2 },
    fills: [
      {
        plot1: "plot2",
        plot2: "plot0",
        options: { title: "Plots Background" },
        gradient: { topValue: bodyMid, bottomValue: st.slice(), topColor: constant(greenT2), bottomColor: constant(greenT1) }
      },
      {
        plot1: "plot2",
        plot2: "plot1",
        options: { title: "Plots Background" },
        gradient: { topValue: st.slice(), bottomValue: bodyMid.slice(), topColor: constant(redT1), bottomColor: constant(redT2) }
      }
    ],
    markers,
    labels: shownLabels,
    tables,
    alerts: alertStates(alertConditions, bars, flags)
  };
}
var MlAdaptiveSupertrend = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  MlAdaptiveSupertrend,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
