import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/t3-psar.ts
import { taStep } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Close crosses T3", message: "Reversal candle is forming!" },
  { id: "alert1", title: "T3 crossing T3", message: "A new trend may be forming!" }
];
var defaultInputs = {
  t3Len: 5,
  t3SlowLen: 8,
  t3Factor: 0.7,
  sarStart: 0.02,
  sarInc: 0.02,
  sarMax: 0.2,
  src: "close",
  showHA: false
};
var inputConfig = [
  { id: "t3Len", type: "int", title: "T3 Fast Length", defval: 5, min: 1 },
  { id: "t3SlowLen", type: "int", title: "T3 Slow Length", defval: 8, min: 1 },
  { id: "t3Factor", type: "float", title: "T3 Volume Factor", defval: 0.7, min: 0, max: 1, step: 0.01 },
  { id: "sarStart", type: "float", title: "SAR Start", defval: 0.02, min: 1e-3, step: 0.01 },
  { id: "sarInc", type: "float", title: "SAR Increment", defval: 0.02, min: 1e-3, step: 0.01 },
  { id: "sarMax", type: "float", title: "SAR Max", defval: 0.2, min: 0.01, step: 0.01 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "showHA", type: "bool", title: "Heikin-Ashi Bar Overlay", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "T3 Fast", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "Up SAR", color: "#64B5F6", lineWidth: 1, style: "circles" },
  { id: "plot2", title: "Down SAR", color: "#EF5350", lineWidth: 1, style: "circles" },
  { id: "plot3", title: "T3 Slow", color: "#FF6D00", lineWidth: 2 }
];
var metadata = {
  title: "TKP T3 Trend with PSAR",
  shortTitle: "T3+SAR",
  overlay: true
};
function study(inputs) {
  const { t3Len, t3SlowLen, t3Factor, sarStart, sarInc, sarMax, src, showHA } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const a = t3Factor;
  const c1 = -a * a * a;
  const c2 = 3 * a * a + 3 * a * a * a;
  const c3 = -6 * a * a - 3 * a - 3 * a * a * a;
  const c4 = 1 + 3 * a + a * a * a + 3 * a * a;
  const warmup = Math.max(t3Len, t3SlowLen) * 6;
  const tsiWarmup = 30 + 14;
  const cascade = (emas, x) => {
    const e1 = emas[0].step(x);
    const e2 = emas[1].step(e1);
    const e3 = emas[2].step(e2);
    const e4 = emas[3].step(e3);
    const e5 = emas[4].step(e4);
    const e6 = emas[5].step(e5);
    return e6 * c1 + e5 * c2 + e4 * c3 + e3 * c4;
  };
  const trendPoint = (arr, i, time) => {
    const val = i < warmup ? NaN : arr[i] ?? NaN;
    if (isNaN(val))
      return { time, value: NaN };
    const prev = i > 0 ? arr[i - 1] ?? NaN : NaN;
    const color = val > prev ? "#64B5F6" : val < prev ? "#EF5350" : "#FFEB3B";
    return { time, value: val, color };
  };
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init(bars) {
      if (bars.length === 0)
        void bars[0].high;
      const s = {
        // T3 Fast / T3 Slow calculation: 6-stage EMA cascades
        fastEmas: Array.from({ length: 6 }, () => taStep.ema(t3Len)),
        slowEmas: Array.from({ length: 6 }, () => taStep.ema(t3SlowLen)),
        // double_smooth(src, long, short) = ema(ema(src, long), short)
        pcEma1: taStep.ema(25),
        pcEma2: taStep.ema(5),
        absEma1: taStep.ema(25),
        absEma2: taStep.ema(5),
        sigEma: taStep.ema(14),
        t3: [],
        t3Slow: [],
        sar: [],
        sarDir: [],
        haOpen: [],
        haClose: [],
        tsi: [],
        plots: Array.from({ length: 4 }, () => []),
        haBars: [],
        markers: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { af: sarStart, ep: NaN },
        lists: [],
        series: []
      };
      s.steps = [...s.fastEmas, ...s.slowEmas, s.pcEma1, s.pcEma2, s.absEma1, s.absEma2, s.sigEma];
      s.lists = [s.markers, s.barColors, ...s.times];
      s.series = [s.t3, s.t3Slow, s.sar, s.sarDir, s.haOpen, s.haClose, s.tsi, ...s.plots, s.haBars, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const bar = bars[i];
      const time = bar.time;
      const x = value(bar);
      const t3 = cascade(s.fastEmas, x);
      const t3Slow = cascade(s.slowEmas, x);
      s.t3[i] = t3;
      s.t3Slow[i] = t3Slow;
      if (i === 0) {
        v.af = sarStart;
        v.ep = bar.high;
        s.sar[0] = bar.low;
        s.sarDir[0] = 1;
      } else {
        const prevDir = s.sarDir[i - 1];
        let sar = s.sar[i - 1] + v.af * (v.ep - s.sar[i - 1]);
        if (prevDir === 1) {
          sar = Math.min(sar, bars[i - 1].low);
          if (i >= 2)
            sar = Math.min(sar, bars[i - 2].low);
          if (bar.low < sar) {
            s.sarDir[i] = -1;
            sar = v.ep;
            v.ep = bar.low;
            v.af = sarStart;
          } else {
            s.sarDir[i] = 1;
            if (bar.high > v.ep) {
              v.ep = bar.high;
              v.af = Math.min(v.af + sarInc, sarMax);
            }
          }
        } else {
          sar = Math.max(sar, bars[i - 1].high);
          if (i >= 2)
            sar = Math.max(sar, bars[i - 2].high);
          if (bar.high > sar) {
            s.sarDir[i] = 1;
            sar = v.ep;
            v.ep = bar.high;
            v.af = sarStart;
          } else {
            s.sarDir[i] = -1;
            if (bar.low < v.ep) {
              v.ep = bar.low;
              v.af = Math.min(v.af + sarInc, sarMax);
            }
          }
        }
        s.sar[i] = sar;
      }
      const sarV = s.sar[i];
      const { open: o, high: h, low: l, close: c } = bar;
      const hc = (o + h + l + c) / 4;
      const ho = i === 0 ? (o + c) / 2 : (s.haOpen[i - 1] + s.haClose[i - 1]) / 2;
      s.haClose[i] = hc;
      s.haOpen[i] = ho;
      const haHigh = Math.max(h, ho, hc);
      const haLow = Math.min(l, ho, hc);
      const p = s.plots;
      p[0][i] = trendPoint(s.t3, i, time);
      p[1][i] = { time, value: i < 1 || c < sarV ? NaN : sarV, color: "#64B5F6" };
      p[2][i] = { time, value: i < 1 || c > sarV ? NaN : sarV, color: "#EF5350" };
      p[3][i] = trendPoint(s.t3Slow, i, time);
      const pc = i > 0 ? c - bars[i - 1].close : 0;
      const dsPc = s.pcEma2.step(s.pcEma1.step(pc));
      const dsAbsPc = s.absEma2.step(s.absEma1.step(Math.abs(pc)));
      const denom = dsAbsPc ?? 0;
      const tsi = denom !== 0 ? 100 * (dsPc ?? 0) / denom : 0;
      s.tsi[i] = tsi;
      const sig = s.sigEma.step(tsi) ?? NaN;
      if (i >= tsiWarmup + 1 && !isNaN(sig)) {
        const prevTsi = s.tsi[i - 1];
        if (tsi > prevTsi && tsi < sig) {
          s.markers.push({
            time,
            position: "belowBar",
            shape: "arrowUp",
            color: "#00E676",
            // #17ff00 ≈ bright green
            text: ""
          });
        }
        if (tsi < prevTsi && tsi > sig) {
          s.markers.push({
            time,
            position: "aboveBar",
            shape: "arrowDown",
            color: "#FFEB3B",
            text: ""
          });
        }
      }
      const t3Fast = t3 ?? NaN;
      const t3SlowVal = t3Slow ?? NaN;
      if (i >= warmup + 1 && !isNaN(t3Fast) && !isNaN(t3SlowVal)) {
        const closeAboveSlow = c > t3SlowVal;
        const fastAboveSlow = t3Fast >= t3SlowVal;
        let col2;
        if (closeAboveSlow && fastAboveSlow) {
          col2 = "#64B5F6";
        } else if (!closeAboveSlow && !fastAboveSlow) {
          col2 = "#EF5350";
        } else {
          col2 = "#FFF176";
        }
        s.barColors.push({ time, color: col2 });
      }
      let col;
      if (i > warmup && !isNaN(t3Fast) && !isNaN(t3SlowVal)) {
        const hauc = hc > t3SlowVal && t3Fast >= t3SlowVal;
        const hadc = hc < t3SlowVal && t3Fast <= t3SlowVal;
        const hadr = hc < t3SlowVal && t3Fast >= t3SlowVal;
        const haur = hc > t3SlowVal && t3Fast <= t3SlowVal;
        if (hauc)
          col = "#64B5F6";
        else if (hadc)
          col = "#EF5350";
        else if (hadr)
          col = "#FFF176";
        else if (haur)
          col = "#FFF176";
        else
          col = hc >= ho ? "#64B5F6" : "#EF5350";
      } else {
        col = hc >= ho ? "#64B5F6" : "#EF5350";
      }
      s.haBars[i] = { time, open: ho, high: haHigh, low: haLow, close: hc, color: showHA ? col : "transparent" };
      const pClose = i > 0 ? bars[i - 1].close : NaN;
      const pSlow = i > 0 ? s.t3Slow[i - 1] : NaN;
      const pFast = i > 0 ? s.t3[i - 1] : NaN;
      const closeCross = c > t3SlowVal && pClose <= pSlow || c < t3SlowVal && pClose >= pSlow;
      const slowCross = t3SlowVal > t3Fast && pSlow <= pFast || t3SlowVal < t3Fast && pSlow >= pFast;
      s.flags[0][i] = closeCross;
      s.flags[1][i] = slowCross;
      if (closeCross)
        s.times[0].push(time);
      if (slowCross)
        s.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": p[0].slice(), "plot1": p[1].slice(), "plot2": p[2].slice(), "plot3": p[3].slice() },
        // Pine: fill between T3 Slow (plot3) and T3 Fast (plot0), colored by T3 relationship
        fills: [
          { plot1: "plot0", plot2: "plot3", options: { color: "rgba(100, 181, 246, 0.20)" } }
        ],
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        plotBars: { ha: s.haBars.slice() },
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
var T3Psar = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  T3Psar,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
