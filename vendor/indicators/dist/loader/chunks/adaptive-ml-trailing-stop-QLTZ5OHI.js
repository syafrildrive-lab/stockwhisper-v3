import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/adaptive-ml-trailing-stop.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  kamaLength: 20,
  fastLength: 15,
  slowLength: 50,
  atrPeriod: 21,
  baseMultiplier: 2.5,
  adaptiveStrength: 1,
  knnEnabled: true,
  knnK: 7,
  knnLookback: 100,
  knnFeatureLength: 5,
  knnWeight: 0.2,
  diamondCooldown: 5,
  longColor: "#00ff88",
  shortColor: "#ff3366",
  showGradient: true
};
var inputConfig = [
  { id: "kamaLength", type: "int", title: "KAMA Length", defval: 20, min: 1 },
  { id: "fastLength", type: "int", title: "Fast Period", defval: 15, min: 1 },
  { id: "slowLength", type: "int", title: "Slow Period", defval: 50, min: 1 },
  { id: "atrPeriod", type: "int", title: "ATR Period", defval: 21, min: 1 },
  { id: "baseMultiplier", type: "float", title: "Base ATR Multiplier", defval: 2.5, min: 0.1, step: 0.1 },
  { id: "adaptiveStrength", type: "float", title: "Adaptive Strength", defval: 1, min: 0.1, step: 0.1 },
  { id: "knnEnabled", type: "bool", title: "Enable KNN", defval: true },
  { id: "knnK", type: "int", title: "K Neighbors", defval: 7, min: 1, max: 20 },
  { id: "knnLookback", type: "int", title: "KNN Lookback Period", defval: 100, min: 50, max: 500 },
  { id: "knnFeatureLength", type: "int", title: "Pattern Length", defval: 5, min: 3, max: 20 },
  { id: "knnWeight", type: "float", title: "KNN Influence", defval: 0.2, min: 0, max: 1, step: 0.1 },
  { id: "diamondCooldown", type: "int", title: "Diamond Cooldown Bars", defval: 5, min: 1 },
  { id: "longColor", type: "color", title: "Long Color", defval: "#00ff88" },
  { id: "shortColor", type: "color", title: "Short Color", defval: "#ff3366" },
  { id: "showGradient", type: "bool", title: "Show Gradient Fill", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Long Stop", color: "#00ff88", lineWidth: 3, style: "linebr" },
  { id: "plot1", title: "Short Stop", color: "#ff3366", lineWidth: 3, style: "linebr" },
  { id: "plot2", title: "Gradient Lower Band", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot3", title: "Gradient 25%", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot4", title: "Gradient 50%", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot5", title: "Gradient 75%", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot6", title: "Gradient Upper Band", color: "transparent", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Adaptive ML Trailing Stop [BOSWaves]",
  shortTitle: "Adaptive ML Trailing Stop [BOSWaves]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var PineExtreme = class _PineExtreme {
  constructor(len, isLow, slot) {
    this.len = len;
    this.isLow = isLow;
    this.slot = slot ?? new Array(len + 1).fill(NaN);
  }
  slot;
  ext = NaN;
  extBar = -1;
  call(bar, x) {
    const { len, isLow, slot } = this;
    const ring = len + 1;
    slot[bar % ring] = x;
    if (isNaN(x)) {
      this.ext = NaN;
      return NaN;
    }
    if (isNaN(this.ext) || bar - this.extBar >= len) {
      this.ext = NaN;
      for (let k = 0; k < len && bar - k >= 0; k++) {
        const v = slot[(bar - k) % ring];
        if (!isNaN(v) && (isNaN(this.ext) || (isLow ? v <= this.ext : v >= this.ext))) {
          this.ext = v;
          this.extBar = bar - k;
        }
      }
    } else if (isLow ? x < this.ext : x > this.ext) {
      this.ext = x;
      this.extBar = bar;
    }
    return bar < len - 1 ? NaN : this.ext;
  }
  clone() {
    const c = new _PineExtreme(this.len, this.isLow, this.slot.slice());
    c.ext = this.ext;
    c.extBar = this.extBar;
    return c;
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const L = cfg.kamaLength;
  const fastSC = 2 / (cfg.fastLength + 1);
  const slowSC = 2 / (cfg.slowLength + 1);
  const FL = cfg.knnFeatureLength;
  const K = cfg.knnK;
  const TRANSP = [85, 90, 95, 97];
  return {
    init() {
      const s = {
        atr: taStep.atr(cfg.atrPeriod),
        close: [],
        longStop: [],
        shortStop: [],
        plots: Array.from({ length: 7 }, () => []),
        layers: TRANSP.map(() => []),
        markers: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: {
          hiCur: new PineExtreme(FL, false),
          loCur: new PineExtreme(FL, true),
          hiHist: new PineExtreme(FL, false),
          loHist: new PineExtreme(FL, true),
          prediction: 0.5,
          confidence: 0,
          smoothLong: NaN,
          smoothShort: NaN,
          trend: 0,
          lastLongDiamond: -999,
          lastShortDiamond: -999
        },
        lists: [],
        series: []
      };
      s.steps = [s.atr];
      s.lists = [s.markers, s.barColors, ...s.times];
      s.series = [s.close, s.longStop, s.shortStop, ...s.plots, ...s.layers, ...s.flags];
      return s;
    },
    copyVars: (v) => ({ ...v, hiCur: v.hiCur.clone(), loCur: v.loCur.clone(), hiHist: v.hiHist.clone(), loHist: v.loHist.clone() }),
    bar(s, b, bars) {
      const v = s.vars;
      const bar = bars[b];
      const close = s.close;
      close[b] = bar.close;
      const at = (a, i) => i >= 0 && i < a.length ? a[i] : NaN;
      const change = Math.abs(close[b] - at(close, b - L));
      let volatility = NaN;
      if (b >= L) {
        volatility = 0;
        for (let k = 0; k < L; k++)
          volatility += Math.abs(close[b - k] - close[b - k - 1]);
      }
      const er = !isNaN(volatility) && Math.abs(volatility) > EPS ? change / volatility : 0;
      const sc = Math.pow(er * (fastSC - slowSC) + slowSC, 2);
      const normalize = (hi, lo, src) => {
        const highest = hi.call(b, src);
        const lowest = lo.call(b, src);
        const priceRange = highest - lowest;
        return gt(priceRange, 0) ? (src - lowest) / priceRange : 0.5;
      };
      if (cfg.knnEnabled && b > cfg.knnLookback) {
        const distances = [];
        const outcomes = [];
        for (let offset = FL; offset <= cfg.knnLookback; offset++) {
          let sum = 0;
          for (let i = 0; i < FL; i++) {
            const currentNorm = normalize(v.hiCur, v.loCur, at(close, b - i));
            const historicalNorm = normalize(v.hiHist, v.loHist, at(close, b - i - offset));
            const diff = currentNorm - historicalNorm;
            sum += diff * diff;
          }
          const dist = Math.sqrt(sum);
          if (lt(dist, 999999)) {
            distances.push(dist);
            const past = at(close, b - offset);
            const futureReturn = (at(close, b - (offset - FL)) - past) / past;
            outcomes.push(gt(futureReturn, 0) ? 1 : 0);
          }
        }
        if (distances.length >= K) {
          const last = Math.min(K - 1, distances.length - 1);
          for (let i = 0; i <= last; i++) {
            let minIdx = i;
            for (let j = i + 1; j <= distances.length - 1; j++)
              if (lt(distances[j], distances[minIdx]))
                minIdx = j;
            if (minIdx !== i) {
              [distances[i], distances[minIdx]] = [distances[minIdx], distances[i]];
              [outcomes[i], outcomes[minIdx]] = [outcomes[minIdx], outcomes[i]];
            }
          }
          let totalWeight = 0;
          let weightedSum = 0;
          for (let i = 0; i <= last; i++) {
            const w = gt(distances[i], 0) ? 1 / (distances[i] + 1e-3) : 1;
            weightedSum += outcomes[i] * w;
            totalWeight += w;
          }
          v.prediction = gt(totalWeight, 0) ? weightedSum / totalWeight : 0.5;
          let bullish = 0;
          for (let i = 0; i <= Math.min(K - 1, outcomes.length - 1); i++)
            if (gt(outcomes[i], 0.5))
              bullish += 1;
          v.confidence = Math.abs(bullish / Math.min(K, outcomes.length) - 0.5) * 2;
        }
      }
      const atr = s.atr.step(bar.high, bar.low, bar.close);
      const adaptiveMultiplier = cfg.baseMultiplier * (1 + (1 - er) * cfg.adaptiveStrength);
      const knnAdjustment = cfg.knnEnabled ? (v.prediction - 0.5) * cfg.knnWeight * v.confidence : 0;
      const stopDistance = atr * adaptiveMultiplier;
      const rawLong = close[b] - stopDistance * (1 - knnAdjustment);
      const rawShort = close[b] + stopDistance * (1 + knnAdjustment);
      v.smoothLong = isNaN(v.smoothLong) ? rawLong : v.smoothLong + sc * (rawLong - v.smoothLong);
      v.smoothShort = isNaN(v.smoothShort) ? rawShort : v.smoothShort + sc * (rawShort - v.smoothShort);
      const prevLong = at(s.longStop, b - 1);
      const prevShort = at(s.shortStop, b - 1);
      const close1 = at(close, b - 1);
      const longStop = gt(close1, prevLong) ? Math.max(v.smoothLong, prevLong) : v.smoothLong;
      const shortStop = lt(close1, prevShort) ? Math.min(v.smoothShort, prevShort) : v.smoothShort;
      s.longStop[b] = longStop;
      s.shortStop[b] = shortStop;
      const prevTrend = v.trend;
      if (gt(close[b], prevShort))
        v.trend = 1;
      else if (lt(close[b], prevLong))
        v.trend = -1;
      const trend = v.trend;
      const time = bar.time;
      const up = trend === 1;
      const upperBand = cfg.showGradient ? up ? close[b] : shortStop : NaN;
      const lowerBand = cfg.showGradient ? up ? longStop : close[b] : NaN;
      const mid = (f) => cfg.showGradient ? lowerBand + (upperBand - lowerBand) * f : NaN;
      const p = s.plots;
      p[0][b] = { time, value: up ? longStop : NaN, color: cfg.longColor };
      p[1][b] = { time, value: trend === -1 ? shortStop : NaN, color: cfg.shortColor };
      p[2][b] = { time, value: lowerBand };
      p[3][b] = { time, value: mid(0.25) };
      p[4][b] = { time, value: mid(0.5) };
      p[5][b] = { time, value: mid(0.75) };
      p[6][b] = { time, value: upperBand };
      TRANSP.forEach((transp, k) => {
        s.layers[k][b] = cfg.showGradient ? String(color.new(up ? cfg.longColor : cfg.shortColor, transp)) : "transparent";
      });
      const buy = trend === 1 && prevTrend === -1;
      const sell = trend === -1 && prevTrend === 1;
      const lowPrev = b > 0 ? bars[b - 1].low : NaN;
      const highPrev = b > 0 ? bars[b - 1].high : NaN;
      const longTouchRaw = trend === 1 && (le(bar.low, longStop) && gt(lowPrev, prevLong) || lt(Math.abs(bar.low - longStop), atr * 0.5));
      const shortTouchRaw = trend === -1 && (ge(bar.high, shortStop) && lt(highPrev, prevShort) || lt(Math.abs(bar.high - shortStop), atr * 0.5));
      const longTouch = longTouchRaw && b - v.lastLongDiamond >= cfg.diamondCooldown;
      const shortTouch = shortTouchRaw && b - v.lastShortDiamond >= cfg.diamondCooldown;
      if (longTouch)
        v.lastLongDiamond = b;
      if (shortTouch)
        v.lastShortDiamond = b;
      if (buy)
        s.markers.push({ time, position: "belowBar", shape: "circle", color: cfg.longColor, size: "small" });
      if (sell)
        s.markers.push({ time, position: "aboveBar", shape: "circle", color: cfg.shortColor, size: "small" });
      if (longTouch)
        s.markers.push({ time, position: "belowBar", shape: "diamond", color: cfg.longColor, size: "small" });
      if (shortTouch)
        s.markers.push({ time, position: "aboveBar", shape: "diamond", color: cfg.shortColor, size: "small" });
      s.barColors.push({ time, color: up ? cfg.longColor : cfg.shortColor });
      [buy, sell].forEach((f, k) => {
        s.flags[k][b] = f;
        if (f)
          s.times[k].push(time);
      });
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
          plot4: p[4].slice(),
          plot5: p[5].slice(),
          plot6: p[6].slice()
        },
        // fill(gradPlot1, gradPlot2, ... 85), (2, 3, 90), (3, 4, 95), (4, 5, color.new(stopColor, 97))
        fills: [
          { plot1: "plot2", plot2: "plot3", colors: s.layers[0].slice() },
          { plot1: "plot3", plot2: "plot4", colors: s.layers[1].slice() },
          { plot1: "plot4", plot2: "plot5", colors: s.layers[2].slice() },
          { plot1: "plot5", plot2: "plot6", colors: s.layers[3].slice() }
        ],
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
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
  { id: "alert0", title: "Long Signal", message: "KNN-KAMA Trailing Stop: Long Entry" },
  { id: "alert1", title: "Short Signal", message: "KNN-KAMA Trailing Stop: Short Entry" }
];
var AdaptiveMLTrailingStop = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  AdaptiveMLTrailingStop,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
