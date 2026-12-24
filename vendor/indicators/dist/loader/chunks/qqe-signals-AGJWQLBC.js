import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/qqe-signals.ts
import { taStep } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Long", message: "Long" },
  { id: "alert1", title: "Short", message: "Short" }
];
var defaultInputs = {
  rsiLen: 14,
  smoothFactor: 5,
  qqeFactor: 4.238,
  threshHold: 10
};
var inputConfig = [
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "smoothFactor", type: "int", title: "RSI Smoothing", defval: 5, min: 1 },
  { id: "qqeFactor", type: "float", title: "Fast QQE Factor", defval: 4.238, min: 0.01, step: 1e-3 },
  { id: "threshHold", type: "int", title: "Thresh-hold", defval: 10, min: 0 }
];
var plotConfig = [];
var metadata = {
  title: "QQE Signals",
  shortTitle: "QQESig",
  overlay: true
};
function study(inputs) {
  const { rsiLen, smoothFactor, qqeFactor } = { ...defaultInputs, ...inputs };
  const wildersLen = rsiLen * 2 - 1;
  const warmup = wildersLen + smoothFactor;
  return {
    init() {
      const rsi = taStep.rsi(rsiLen);
      const rsiMa = taStep.ema(smoothFactor);
      const maAtrRsi = taStep.ema(wildersLen);
      const dar = taStep.ema(wildersLen);
      const s = {
        rsi,
        rsiMa,
        maAtrRsi,
        dar,
        rsiMaArr: [],
        longBand: [],
        shortBand: [],
        trendDir: [],
        trailing: [],
        qqeXlong: [],
        qqeXshort: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [rsi, rsiMa, maAtrRsi, dar],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.rsiMaArr, s.longBand, s.shortBand, s.trendDir, s.trailing, s.qqeXlong, s.qqeXshort, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const rsiMaV = s.rsiMa.step(s.rsi.step(bars[i].close));
      s.rsiMaArr[i] = rsiMaV;
      const prevMa = i > 0 ? s.rsiMaArr[i - 1] ?? 0 : 0;
      const atrRsi = Math.abs(prevMa - (rsiMaV ?? 0));
      const darV = s.dar.step(s.maAtrRsi.step(atrRsi));
      const { longBand, shortBand, trendDir, trailing } = s;
      const rsIndex = rsiMaV ?? 0;
      const dar = (darV ?? 0) * qqeFactor;
      const newLongBand = rsIndex - dar;
      const newShortBand = rsIndex + dar;
      if (i === 0) {
        longBand[i] = newLongBand;
        shortBand[i] = newShortBand;
        trendDir[i] = 1;
      } else {
        const prevRsIndex = s.rsiMaArr[i - 1] ?? 0;
        longBand[i] = prevRsIndex > longBand[i - 1] && rsIndex > longBand[i - 1] ? Math.max(longBand[i - 1], newLongBand) : newLongBand;
        shortBand[i] = prevRsIndex < shortBand[i - 1] && rsIndex < shortBand[i - 1] ? Math.min(shortBand[i - 1], newShortBand) : newShortBand;
        let crossLongRsi = false;
        if (i >= 2) {
          crossLongRsi = longBand[i - 2] <= prevRsIndex && longBand[i - 1] > rsIndex || longBand[i - 2] >= prevRsIndex && longBand[i - 1] < rsIndex;
        }
        let crossRsiShort = false;
        if (i >= 2) {
          crossRsiShort = prevRsIndex <= shortBand[i - 2] && rsIndex > shortBand[i - 1] || prevRsIndex >= shortBand[i - 2] && rsIndex < shortBand[i - 1];
        }
        if (crossRsiShort) {
          trendDir[i] = 1;
        } else if (crossLongRsi) {
          trendDir[i] = -1;
        } else {
          trendDir[i] = trendDir[i - 1];
        }
      }
      trailing[i] = trendDir[i] === 1 ? longBand[i] : shortBand[i];
      s.qqeXlong[i] = i === 0 ? 0 : trailing[i] < rsIndex ? s.qqeXlong[i - 1] + 1 : 0;
      s.qqeXshort[i] = i === 0 ? 0 : trailing[i] > rsIndex ? s.qqeXshort[i - 1] + 1 : 0;
      let long = false;
      let short = false;
      if (i >= warmup) {
        const value1 = i > 0 ? trailing[i - 1] - 50 : NaN;
        long = s.qqeXlong[i] === 1 && Number.isFinite(value1) && value1 !== 0;
        short = s.qqeXshort[i] === 1 && Number.isFinite(value1) && value1 !== 0;
        if (s.qqeXlong[i] === 1) {
          s.markers.push({ time: bars[i].time, position: "belowBar", shape: "labelUp", color: "#4CAF50", text: "Long" });
        }
        if (s.qqeXshort[i] === 1) {
          s.markers.push({ time: bars[i].time, position: "aboveBar", shape: "labelDown", color: "#FF5252", text: "Short" });
        }
      }
      s.flags[0][i] = long;
      s.flags[1][i] = short;
      if (long)
        s.times[0].push(bars[i].time);
      if (short)
        s.times[1].push(bars[i].time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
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
var QQESignals = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  QQESignals,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
