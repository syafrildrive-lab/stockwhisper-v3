import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ml-knn-strategy.ts
import { taStep } from "oakscriptjs";
var START_DATE = Date.UTC(2e3, 0, 1, 0, 0, 0) - 10 * 3600 * 1e3;
var STOP_DATE = Date.UTC(2025, 11, 31, 23, 45, 0) - 10 * 3600 * 1e3;
var defaultInputs = {
  startDate: START_DATE,
  stopDate: STOP_DATE,
  indicator: "All",
  shortWindow: 14,
  longWindow: 28,
  k: 252,
  filter: false,
  barsThreshold: 300
};
var inputConfig = [
  { id: "startDate", type: "time", title: "Start Date", defval: START_DATE },
  { id: "stopDate", type: "time", title: "Stop Date", defval: STOP_DATE },
  { id: "indicator", type: "string", title: "Indicator", defval: "All", options: ["RSI", "ROC", "CCI", "Volume", "All"] },
  { id: "shortWindow", type: "int", title: "Short Period [1..n]", defval: 14, min: 1 },
  { id: "longWindow", type: "int", title: "Long Period [2..n]", defval: 28, min: 2 },
  { id: "k", type: "int", title: "Base No. of Neighbours (K) [5..n]", defval: 252, min: 5 },
  { id: "filter", type: "bool", title: "Volatility Filter", defval: false },
  { id: "barsThreshold", type: "int", title: "Bar Threshold [2..5000]", defval: 300, min: 2, max: 5e3 }
];
var YELLOW = "#FFEB3B";
var plotConfig = [
  { id: "plot0", title: "ClearPos", color: YELLOW, lineWidth: 4, style: "cross" }
];
var alertConditions = [
  { id: "alert0", title: "Buy", message: "Go long!" },
  { id: "alert1", title: "Sell", message: "Go short!" }
];
var metadata = {
  title: "Machine Learning: kNN-based Strategy",
  shortTitle: "ML-kNN",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function cAqua(g) {
  return g > 9 ? "#0080FFff" : g > 8 ? "#0080FFe5" : g > 7 ? "#0080FFcc" : g > 6 ? "#0080FFb2" : g > 5 ? "#0080FF99" : g > 4 ? "#0080FF7f" : g > 3 ? "#0080FF66" : g > 2 ? "#0080FF4c" : g > 1 ? "#0080FF33" : "#00C0FF19";
}
function cPink(g) {
  return g > 9 ? "#FF0080ff" : g > 8 ? "#FF0080e5" : g > 7 ? "#FF0080cc" : g > 6 ? "#FF0080b2" : g > 5 ? "#FF008099" : g > 4 ? "#FF00807f" : g > 3 ? "#FF008066" : g > 2 ? "#FF00804c" : g > 1 ? "#FF008033" : "#FF008019";
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const L = cfg.longWindow;
  const Sh = cfg.shortWindow;
  const k = Math.floor(Math.sqrt(cfg.k));
  return {
    init() {
      const s = {
        rs: taStep.rsi(L),
        rf: taStep.rsi(Sh),
        cs: taStep.cci(L),
        cf: taStep.cci(Sh),
        os: taStep.roc(L),
        of: taStep.roc(Sh),
        vsHi: taStep.highest(),
        vsLo: taStep.lowest(),
        vfHi: taStep.highest(),
        vfLo: taStep.lowest(),
        atr10: taStep.atr(10),
        atr40: taStep.atr(40),
        maxpos: taStep.highest(),
        minpos: taStep.lowest(),
        feature1: [],
        feature2: [],
        directions: [],
        markers: [],
        clearPos: [],
        flags: alertConditions.map(() => []),
        steps: [],
        vars: { predictions: [], prevSignal: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.rs, s.rf, s.cs, s.cf, s.os, s.of, s.vsHi, s.vsLo, s.vfHi, s.vfLo, s.atr10, s.atr40, s.maxpos, s.minpos];
      s.lists = [s.feature1, s.feature2, s.directions, s.markers];
      s.series = [s.clearPos, ...s.flags];
      return s;
    },
    copyVars: (v) => ({ predictions: v.predictions.slice(), prevSignal: v.prevSignal }),
    bar(s, i, bars) {
      const v = s.vars;
      const bar = bars[i];
      const t = bar.time;
      const close = bar.close;
      const volume = bar.volume ?? NaN;
      const minimax = (x, hiStep, loStep, p, min, max) => {
        const hi = hiStep.step(x, p);
        const lo = loStep.step(x, p);
        return (max - min) * (x - lo) / (hi - lo) + min;
      };
      const rs = s.rs.step(close);
      const rf = s.rf.step(close);
      const cs = s.cs.step(close);
      const cf = s.cf.step(close);
      const os = s.os.step(close);
      const of = s.of.step(close);
      const vs = minimax(volume, s.vsHi, s.vsLo, L, 0, 99);
      const vf = minimax(volume, s.vfHi, s.vfLo, Sh, 0, 99);
      const pick = (long2) => {
        switch (cfg.indicator) {
          case "RSI":
            return long2 ? rs : rf;
          case "CCI":
            return long2 ? cs : cf;
          case "ROC":
            return long2 ? os : of;
          case "Volume":
            return long2 ? vs : vf;
          default:
            return long2 ? (rs + cs + os + vs) / 4 : (rf + cf + of + vf) / 4;
        }
      };
      const atr10 = s.atr10.step(bar.high, bar.low, close);
      const atr40 = s.atr40.step(bar.high, bar.low, close);
      const maxpos = s.maxpos.step(bar.high, 10);
      const minpos = s.minpos.step(bar.low, 10);
      const { feature1, feature2, directions } = s;
      const predictions = v.predictions;
      const f1 = pick(true);
      const f2 = pick(false);
      const classLabel = i > 0 ? Math.sign(bars[i - 1].close - close) : NaN;
      const tm = t * 1e3;
      if (tm >= cfg.startDate && tm <= cfg.stopDate) {
        feature1.push(f1);
        feature2.push(f2);
        directions.push(classLabel);
      }
      if (!isNaN(f1) && !isNaN(f2)) {
        let maxdist = -999;
        for (let j = 0; j < directions.length; j++) {
          const d = Math.sqrt(Math.pow(f1 - feature1[j], 2) + Math.pow(f2 - feature2[j], 2));
          if (gt(d, maxdist)) {
            maxdist = d;
            if (predictions.length >= k)
              predictions.shift();
            predictions.push(directions[j]);
          }
        }
      }
      let sum = 0;
      let count = 0;
      for (const p of predictions) {
        if (isNaN(p))
          continue;
        sum += p;
        count++;
      }
      const prediction = count ? sum : NaN;
      const filter = cfg.filter ? gt(atr10, atr40) : true;
      const long = gt(prediction, 0) && filter;
      const short = lt(prediction, 0) && filter;
      const signal = long ? 1 : short ? -1 : 0;
      const changed = !isNaN(v.prevSignal) && signal !== v.prevSignal;
      v.prevSignal = signal;
      const startLongTrade = changed && signal === 1;
      const startShortTrade = changed && signal === -1;
      const clearCondition = changed && signal === 0;
      if (startLongTrade && !isNaN(minpos)) {
        s.markers.push({ id: "shape0", time: t, position: "belowBar", shape: "labelUp", color: cAqua(Math.trunc(prediction * 5)), size: "small" });
      }
      if (startShortTrade && !isNaN(maxpos)) {
        s.markers.push({ id: "shape1", time: t, position: "aboveBar", shape: "labelDown", color: cPink(Math.trunc(-prediction * 5)), size: "small" });
      }
      s.clearPos[i] = { time: t, value: clearCondition ? close : NaN };
      s.flags[0][i] = startLongTrade;
      s.flags[1][i] = startShortTrade;
    },
    result(s, bars) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.clearPos.slice() },
        markers: s.markers.slice(),
        alerts: alertStates(alertConditions, bars, s.flags)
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
var MlKnnStrategy = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  MlKnnStrategy,
  alertConditions,
  cAqua,
  cPink,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
