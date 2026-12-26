import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/hott-lott.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  ottPeriod: 2,
  percent: 0.6,
  hlLength: 10,
  maType: "VAR"
};
var inputConfig = [
  { id: "ottPeriod", type: "int", title: "OTT Period", defval: 2, min: 1 },
  { id: "percent", type: "float", title: "Percent", defval: 0.6, min: 0.01, step: 0.1 },
  { id: "hlLength", type: "int", title: "HL Length", defval: 10, min: 1 },
  { id: "maType", type: "string", title: "MA Type", defval: "VAR", options: ["SMA", "EMA", "WMA", "DEMA", "TMA", "VAR", "WWMA", "ZLEMA", "TSF", "HULL"] }
];
var plotConfig = [
  { id: "hott", title: "HOTT", color: "#2196F3", lineWidth: 2 },
  { id: "lott", title: "LOTT", color: "#EF5350", lineWidth: 2 }
];
var metadata = {
  title: "HOTT LOTT",
  shortTitle: "HOTTLOTT",
  overlay: true
};
function maStep(length, maType, arr) {
  switch (maType) {
    case "SMA": {
      const m = new WindowSma(length);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "EMA": {
      const m = taStep.ema(length);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "WMA": {
      const m = taStep.wma();
      return { step: (v) => m.step(v, length), commit: () => m.commit() };
    }
    case "DEMA": {
      const ema1 = taStep.ema(length);
      const ema2 = taStep.ema(length);
      return {
        step: (v) => {
          const a = ema1.step(v);
          const b = ema2.step(a);
          return isNaN(a) || isNaN(b) ? NaN : 2 * a - b;
        },
        commit: () => {
          ema1.commit();
          ema2.commit();
        }
      };
    }
    case "TMA": {
      const halfLen = Math.ceil(length / 2);
      const sma1 = new WindowSma(halfLen);
      const sma2Len = Math.floor(length / 2) + 1;
      const sma2 = new WindowSma(sma2Len);
      return { step: (v) => sma2.step(sma1.step(v)), commit: () => {
        sma1.commit();
        sma2.commit();
      } };
    }
    case "VAR": {
      const valpha = 2 / (length + 1);
      const srcArr = arr();
      const result = arr();
      const vud1 = arr();
      const vdd1 = arr();
      const nz = (v) => Number.isFinite(v) ? v : 0;
      return {
        step: (s, i) => {
          srcArr[i] = s;
          const s1 = i > 0 ? srcArr[i - 1] : NaN;
          vud1[i] = s > s1 ? s - s1 : 0;
          vdd1[i] = s < s1 ? s1 - s : 0;
          let sumUD = NaN;
          let sumDD = NaN;
          if (i >= 8) {
            sumUD = 0;
            sumDD = 0;
            for (let j = 0; j < 9; j++) {
              sumUD += vud1[i - j];
              sumDD += vdd1[i - j];
            }
          }
          const vCMO = nz((sumUD - sumDD) / (sumUD + sumDD));
          const prev = i > 0 ? result[i - 1] : NaN;
          result[i] = nz(valpha * Math.abs(vCMO) * s) + (1 - valpha * Math.abs(vCMO)) * nz(prev);
          return result[i];
        },
        commit: () => {
        }
      };
    }
    case "WWMA": {
      const alpha = 1 / length;
      const result = arr();
      return {
        step: (v, i) => {
          if (i === 0) {
            result[i] = v;
          } else {
            result[i] = alpha * v + (1 - alpha) * result[i - 1];
          }
          return result[i];
        },
        commit: () => {
        }
      };
    }
    case "ZLEMA": {
      const lag = Math.floor((length - 1) / 2);
      const srcArr = arr();
      const m = taStep.ema(length);
      return {
        step: (s, i) => {
          srcArr[i] = s;
          const lagged = i >= lag ? srcArr[i - lag] : srcArr[0];
          return m.step(s + (s - lagged));
        },
        commit: () => m.commit()
      };
    }
    case "TSF": {
      const lr0 = taStep.linreg(length, 0);
      const lr1 = taStep.linreg(length, 1);
      return {
        step: (v) => {
          const a = lr0.step(v);
          const b = lr1.step(v);
          return isNaN(a) || isNaN(b) ? NaN : a + (a - b);
        },
        commit: () => {
          lr0.commit();
          lr1.commit();
        }
      };
    }
    case "HULL": {
      const halfLen = Math.max(1, Math.floor(length / 2));
      const sqrtLen = Math.max(1, Math.round(Math.sqrt(length)));
      const wmaHalf = taStep.wma();
      const wmaFull = taStep.wma();
      const wmaDiff = taStep.wma();
      return {
        step: (v) => {
          const diff = wmaHalf.step(v, halfLen) * 2 - wmaFull.step(v, length);
          return wmaDiff.step(diff, sqrtLen);
        },
        commit: () => {
          wmaHalf.commit();
          wmaFull.commit();
          wmaDiff.commit();
        }
      };
    }
    default: {
      const m = taStep.ema(length);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
  }
}
function ottStep(percent, arr) {
  const maArr = arr();
  const longStop = arr();
  const shortStop = arr();
  const dir = arr();
  return (ma, i) => {
    maArr[i] = ma;
    if (isNaN(ma)) {
      longStop[i] = NaN;
      shortStop[i] = NaN;
      dir[i] = i > 0 ? dir[i - 1] : 1;
      return NaN;
    }
    const fark = ma * percent * 0.01;
    const rawLong = ma - fark;
    if (i === 0 || isNaN(longStop[i - 1])) {
      longStop[i] = rawLong;
    } else {
      longStop[i] = maArr[i - 1] > longStop[i - 1] ? Math.max(rawLong, longStop[i - 1]) : rawLong;
    }
    const rawShort = ma + fark;
    if (i === 0 || isNaN(shortStop[i - 1])) {
      shortStop[i] = rawShort;
    } else {
      shortStop[i] = maArr[i - 1] < shortStop[i - 1] ? Math.min(rawShort, shortStop[i - 1]) : rawShort;
    }
    if (i === 0) {
      dir[i] = 1;
    } else if (ma > shortStop[i - 1]) {
      dir[i] = 1;
    } else if (ma < longStop[i - 1]) {
      dir[i] = -1;
    } else {
      dir[i] = dir[i - 1];
    }
    const MT = dir[i] === 1 ? longStop[i] : shortStop[i];
    return ma > MT ? MT * (200 + percent) / 200 : MT * (200 - percent) / 200;
  };
}
function study(inputs) {
  const { ottPeriod, percent, hlLength, maType } = { ...defaultInputs, ...inputs };
  const warmup = Math.max(hlLength, ottPeriod) + 2;
  return {
    init() {
      const series = [];
      const arr = () => {
        const a = [];
        series.push(a);
        return a;
      };
      const hh = new WindowExtreme(false, hlLength);
      const ll = new WindowExtreme(true, hlLength);
      const maHigh = maStep(ottPeriod, maType, arr);
      const maLow = maStep(ottPeriod, maType, arr);
      const ottHigh = ottStep(percent, arr);
      const ottLow = ottStep(percent, arr);
      const s = {
        hh,
        ll,
        maHigh,
        maLow,
        ottHigh,
        ottLow,
        hottRaw: [],
        lottRaw: [],
        hottPlot: [],
        lottPlot: [],
        fillColors: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [hh, ll, maHigh, maLow],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.barColors, ...s.times];
      s.series = [...series, s.hottRaw, s.lottRaw, s.hottPlot, s.lottPlot, s.fillColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const hottRaw = s.hottRaw;
      const lottRaw = s.lottRaw;
      hottRaw[i] = s.ottHigh(s.maHigh.step(s.hh.step(b.high), i), i);
      lottRaw[i] = s.ottLow(s.maLow.step(s.ll.step(b.low), i), i);
      if (i < warmup + 2) {
        s.hottPlot[i] = { time: t, value: NaN };
        s.lottPlot[i] = { time: t, value: NaN };
      } else {
        const h = hottRaw[i - 2];
        const l = lottRaw[i - 2];
        s.hottPlot[i] = { time: t, value: isNaN(h) ? NaN : h };
        s.lottPlot[i] = { time: t, value: isNaN(l) ? NaN : l };
      }
      s.fillColors[i] = i < warmup + 2 ? "transparent" : "rgba(153,21,255,0.2)";
      if (i >= warmup + 2) {
        const h2 = hottRaw[i - 2];
        const l2 = lottRaw[i - 2];
        if (!isNaN(h2) && !isNaN(l2)) {
          if (b.close > h2) {
            s.barColors.push({ time: t, color: "#00FFFF" });
          } else if (b.close < l2) {
            s.barColors.push({ time: t, color: "#FF00FF" });
          }
        }
      }
      const hott2 = i >= 2 ? hottRaw[i - 2] : NaN;
      const lott2 = i >= 2 ? lottRaw[i - 2] : NaN;
      const pc = i > 0 ? bars[i - 1].close : NaN;
      const ph = i >= 3 ? hottRaw[i - 3] : NaN;
      const pl = i >= 3 ? lottRaw[i - 3] : NaN;
      const over = b.close > hott2 && pc <= ph;
      const under = b.close < lott2 && pc >= pl;
      s.flags[0][i] = over;
      s.flags[1][i] = under;
      if (over)
        s.times[0].push(t);
      if (under)
        s.times[1].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { hott: s.hottPlot.slice(), lott: s.lottPlot.slice() },
        fills: [{ plot1: "hott", plot2: "lott", options: { color: "rgba(153,21,255,0.5)" }, colors: s.fillColors.slice() }],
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
  { id: "alert0", title: "Price Crossover Alarm", message: "PRICE OVER HOTT - BUY SIGNAL!" },
  { id: "alert1", title: "Price Crossunder Alarm", message: "PRICE UNDER LOTT - SELL SIGNAL!" }
];
var HottLott = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  HottLott,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
