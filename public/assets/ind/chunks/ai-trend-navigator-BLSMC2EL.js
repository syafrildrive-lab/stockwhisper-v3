import {
  chartTimeframe,
  hasCalendar,
  periodChanges
} from "./chunk-CWB3MYXU.js";
import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ai-trend-navigator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  priceValue: "hl2",
  maLen: 5,
  targetValue: "Price Action",
  targetLen: 5,
  numberOfClosestValues: 3,
  smoothingPeriod: 50,
  upKnnColor: color.lime,
  downKnnColor: color.red,
  neutralKnnColor: color.orange,
  maKnnColor: color.teal,
  showBackground: false,
  upBgColor: color.lime,
  downBgColor: color.red
};
var inputConfig = [
  { id: "priceValue", type: "string", title: "Price Value", defval: "hl2", options: ["hl2", "VWAP", "sma", "wma", "ema", "hma"] },
  { id: "maLen", type: "int", title: "Price Value Length", defval: 5, min: 2, max: 200 },
  { id: "targetValue", type: "string", title: "Target Value", defval: "Price Action", options: ["Price Action", "VWAP", "Volatility", "sma", "wma", "ema", "hma"] },
  { id: "targetLen", type: "int", title: "Target Value Length", defval: 5, min: 2, max: 200 },
  { id: "numberOfClosestValues", type: "int", title: "Number of Closest Values", defval: 3, min: 2, max: 200 },
  { id: "smoothingPeriod", type: "int", title: "Smoothing Period", defval: 50, min: 2, max: 500 },
  { id: "upKnnColor", type: "color", title: "KNN Up Color", defval: color.lime, group: "KNN Color" },
  { id: "downKnnColor", type: "color", title: "KNN Down Color", defval: color.red, group: "KNN Color" },
  { id: "neutralKnnColor", type: "color", title: "KNN Neutral Color", defval: color.orange, group: "KNN Color" },
  { id: "maKnnColor", type: "color", title: "MA KNN Color", defval: color.teal, group: "MA KNN Color" },
  { id: "showBackground", type: "bool", title: "Trend Prediction Color", defval: false, group: "BG Color" },
  { id: "upBgColor", type: "color", title: "Up Background Color", defval: color.lime, group: "BG Color" },
  { id: "downBgColor", type: "color", title: "Down Background Color", defval: color.red, group: "BG Color" }
];
var plotConfig = [
  { id: "plot0", title: "Knn Classifier Line", color: color.lime, lineWidth: 1 },
  { id: "plot1", title: "Average Knn Classifier Line", color: color.teal, lineWidth: 1 }
];
var metadata = {
  title: "AI Trend Navigator [K-Neighbor]",
  shortTitle: "AI-TN",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var DAY_MS = 864e5;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const k = cfg.numberOfClosestValues;
  const windowSize = Math.max(k, 30);
  const usesVwap = cfg.priceValue === "VWAP" || cfg.targetValue === "VWAP";
  const dn80 = String(color.new(cfg.downBgColor, 80));
  const up80 = String(color.new(cfg.upBgColor, 80));
  let calChart = {};
  let ms = false;
  const dayChange = (bars, i) => {
    if (i === 0)
      return false;
    if (hasCalendar(calChart))
      return periodChanges([bars[i - 1], bars[i]], "1D", calChart)[1];
    const day = (t) => Math.floor((ms ? t : t * 1e3) / DAY_MS);
    return day(bars[i].time) !== day(bars[i - 1].time);
  };
  const vwapOfCloseBack = (len, target) => ({
    step(_b, i, bars, v, newDay) {
      const s = i - len >= 0 ? bars[i - len].close : NaN;
      const vol = bars[i].volume ?? NaN;
      let sumPV = target ? v.targetSumPV : v.priceSumPV;
      let sumV = target ? v.targetSumV : v.priceSumV;
      if (i === 0 || newDay) {
        sumPV = s * vol;
        sumV = vol;
      } else {
        sumPV += s * vol;
        sumV += vol;
      }
      if (target) {
        v.targetSumPV = sumPV;
        v.targetSumV = sumV;
      } else {
        v.priceSumPV = sumPV;
        v.priceSumV = sumV;
      }
      return sumV === 0 ? NaN : sumPV / sumV;
    },
    commit() {
    }
  });
  const closeMa = (typ, len) => {
    if (typ === "sma") {
      const m2 = taStep.sma();
      return { step: (b) => m2.step(b.close, len), commit: () => m2.commit() };
    }
    if (typ === "wma") {
      const m2 = taStep.wma();
      return { step: (b) => m2.step(b.close, len), commit: () => m2.commit() };
    }
    if (typ === "ema") {
      const m2 = taStep.ema(len);
      return { step: (b) => m2.step(b.close), commit: () => m2.commit() };
    }
    const m = taStep.hma(len);
    return { step: (b) => m.step(b.close), commit: () => m.commit() };
  };
  const valueSource = () => {
    if (cfg.priceValue === "hl2") {
      const m = taStep.sma();
      return { step: (b) => m.step((b.high + b.low) / 2, cfg.maLen), commit: () => m.commit() };
    }
    if (cfg.priceValue === "VWAP")
      return vwapOfCloseBack(cfg.maLen, false);
    return closeMa(cfg.priceValue, cfg.maLen);
  };
  const targetSource = () => {
    if (cfg.targetValue === "Price Action") {
      const m = taStep.rma(cfg.targetLen);
      return { step: (b) => m.step(b.close), commit: () => m.commit() };
    }
    if (cfg.targetValue === "VWAP")
      return vwapOfCloseBack(cfg.targetLen, true);
    if (cfg.targetValue === "Volatility") {
      const m = taStep.atr(14);
      return { step: (b) => m.step(b.high, b.low, b.close), commit: () => m.commit() };
    }
    return closeMa(cfg.targetValue, cfg.targetLen);
  };
  return {
    // the day changes read the chart timeframe (from the bar gaps or the context) and the time unit of the first bar
    key: (bars, chart) => usesVwap ? `${chartTimeframe(bars, chart)}|${bars.length > 0 && bars[0].time >= 1e12}` : "",
    init(bars, chart) {
      ms = bars.length > 0 && bars[0].time >= 1e12;
      const tfName = chartTimeframe(bars, chart);
      calChart = tfName === "" || chart.timeframe ? chart : { ...chart, timeframe: tfName };
      const valueSrc = valueSource();
      const targetSrc = targetSource();
      const cRma = taStep.rma(cfg.smoothingPeriod);
      const oRma = taStep.rma(cfg.smoothingPeriod);
      const predWma = taStep.wma();
      const lineWma = taStep.wma();
      const s = {
        valueSrc,
        targetSrc,
        cRma,
        oRma,
        predWma,
        lineWma,
        valueIn: [],
        knn: [],
        price: [],
        c: [],
        o: [],
        knnLine: [],
        lineCol: [],
        green: [],
        red: [],
        plot0: [],
        plot1: [],
        bgColors: [],
        flags: Array.from({ length: 9 }, () => []),
        times: Array.from({ length: 9 }, () => []),
        steps: [valueSrc, targetSrc, cRma, oRma, predWma, lineWma],
        vars: { priceSumPV: NaN, priceSumV: NaN, targetSumPV: NaN, targetSumV: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.bgColors, ...s.times];
      s.series = [
        s.valueIn,
        s.knn,
        s.price,
        s.c,
        s.o,
        s.knnLine,
        s.lineCol,
        s.green,
        s.red,
        s.plot0,
        s.plot1,
        ...s.flags
      ];
      return s;
    },
    bar(s, b, bars) {
      const bar = bars[b];
      const time = bar.time;
      const close = bar.close;
      const newDay = usesVwap && dayChange(bars, b);
      const valueIn = s.valueIn;
      valueIn[b] = s.valueSrc.step(bar, b, bars, s.vars, newDay);
      const target = s.targetSrc.step(bar, b, bars, s.vars, newDay);
      const dists = new Array(k).fill(1e10);
      const vals = new Array(k).fill(0);
      for (let i = 1; i <= windowSize; i++) {
        const value = b - i >= 0 ? valueIn[b - i] : NaN;
        const distance = Math.abs(target - value);
        let maxDistIndex = 0;
        let maxDistValue = dists[0];
        for (let j = 1; j <= k - 1; j++) {
          if (gt(dists[j], maxDistValue)) {
            maxDistIndex = j;
            maxDistValue = dists[j];
          }
        }
        if (lt(distance, maxDistValue)) {
          dists[maxDistIndex] = distance;
          vals[maxDistIndex] = value;
        }
      }
      const knnMA = vals.reduce((sum, v2) => sum + v2, 0) / k;
      const price = s.price;
      const c = s.c;
      const o = s.o;
      price[b] = (knnMA + close) / 2;
      c[b] = s.cRma.step(b > 0 ? s.knn[b - 1] : NaN);
      s.knn[b] = knnMA;
      o[b] = s.oRma.step(knnMA);
      let pos = 0;
      let neg = 0;
      let minDistance = 1e11;
      for (let j = 1; j <= 10; j++) {
        const pj = b - j >= 0 ? price[b - j] : NaN;
        const distance = Math.sqrt(Math.pow(pj - price[b], 2));
        if (lt(distance, minDistance)) {
          minDistance = distance;
          const cj = b - j >= 0 ? c[b - j] : NaN;
          const oj = b - j >= 0 ? o[b - j] : NaN;
          if (lt(cj, oj))
            pos += 1;
          if (gt(cj, oj))
            neg += 1;
        }
      }
      const raw = pos > neg ? 1 : -1;
      const knnPrediction = s.predWma.step(raw, 3);
      const knnLine = s.knnLine;
      const v = s.lineWma.step(knnMA, 5);
      knnLine[b] = v;
      const maKnn = o[b];
      const at = (i) => i >= 0 ? knnLine[i] : NaN;
      const p = at(b - 1);
      const col = gt(v, p) ? cfg.upKnnColor : lt(v, p) ? cfg.downKnnColor : cfg.neutralKnnColor;
      s.lineCol[b] = col;
      const green = lt(knnPrediction, 0.5);
      const red = gt(knnPrediction, -0.5);
      s.green[b] = green;
      s.red[b] = red;
      if (cfg.showBackground) {
        if (green)
          s.bgColors.push({ id: "bgcolor0", time, color: dn80 });
        else if (red)
          s.bgColors.push({ id: "bgcolor0", time, color: up80 });
      }
      s.plot0[b] = { time, value: v, color: col };
      s.plot1[b] = { time, value: maKnn, color: cfg.maKnnColor };
      const pMa = b > 0 ? o[b - 1] : NaN;
      const pClose = b > 0 ? bars[b - 1].close : NaN;
      const flags = s.flags;
      flags[0][b] = v > maKnn && p <= pMa;
      flags[1][b] = v < maKnn && p >= pMa;
      flags[2][b] = v > close && p <= pClose;
      flags[3][b] = v < close && p >= pClose;
      flags[4][b] = lt(p, v) && le(p, at(b - 2));
      flags[5][b] = gt(p, v) && ge(p, at(b - 2));
      flags[6][b] = b > 0 && col === cfg.neutralKnnColor && s.lineCol[b - 1] !== cfg.neutralKnnColor;
      flags[7][b] = green && !(b > 0 && s.green[b - 1]);
      flags[8][b] = red && !(b > 0 && s.red[b - 1]);
      for (let q = 0; q < 9; q++)
        if (flags[q][b])
          s.times[q].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        bgColors: s.bgColors.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var alertConditions = [
  { id: "alert0", title: "Knn Crossover Average Knn", message: "Knn Crossover Average Knn" },
  { id: "alert1", title: "Knn Crossunder Average Knn", message: "Knn Crossunder Average Knn" },
  { id: "alert2", title: "Knn Crossover Close", message: "Knn Crossover Close" },
  { id: "alert3", title: "Knn Crossunder Close", message: "Knn Crossunder Close" },
  { id: "alert4", title: "Knn Switch Up", message: "Knn Switch Up" },
  { id: "alert5", title: "Knn Switch Dn", message: "Knn Switch Dn" },
  { id: "alert6", title: "Knn is Neutral", message: "Knn is Neutral" },
  { id: "alert7", title: "Positive Prediction", message: "Positive Prediction" },
  { id: "alert8", title: "Negative Prediction", message: "Negative Prediction" }
];
var AiTrendNavigator = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  AiTrendNavigator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
