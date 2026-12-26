import {
  chartTimeframe,
  hasCalendar,
  periodChanges
} from "./chunk-CWB3MYXU.js";
import {
  barInterval
} from "./chunk-KSXRRFTI.js";
import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ideal-bb-ma.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length1: 120,
  length2: 12,
  maType: "EMA",
  src: "hl2",
  hullLength: 24,
  hullGain: 1e4,
  useKahlman: true
};
var inputConfig = [
  { id: "length1", type: "int", title: "1st Length (NMA)", defval: 120, min: 1 },
  { id: "length2", type: "int", title: "2nd Length (NMA)", defval: 12, min: 1 },
  { id: "maType", type: "string", title: "MA Type", defval: "EMA", options: ["EMA", "SMA", "VWMA", "WMA"] },
  { id: "src", type: "source", title: "Source", defval: "hl2" },
  { id: "hullLength", type: "int", title: "Hull Lookback", defval: 24, min: 2 },
  { id: "hullGain", type: "int", title: "Kahlman Gain", defval: 1e4, min: 1 },
  { id: "useKahlman", type: "bool", title: "Use Kahlman", defval: true }
];
var plotConfig = [
  { id: "nma", title: "NMA Black Line", color: "#000000", lineWidth: 2, style: "stepline" },
  { id: "vwap", title: "VWAP", color: "#e91e63", lineWidth: 2 },
  { id: "bbBasis", title: "BB Basis", color: "#EF5350" },
  { id: "bbUpper", title: "BB Upper", color: "#2962FF" },
  { id: "bbLower", title: "BB Lower", color: "#311b92" },
  { id: "hullA", title: "Hull Long", color: "#26A69A", lineWidth: 1 },
  { id: "hullB", title: "Hull Short", color: "#26A69A", lineWidth: 1 }
];
var metadata = {
  title: "IDEAL BB with MA",
  shortTitle: "IBBMA",
  overlay: true
};
function study(inputs) {
  const { length1, length2, maType, src, hullLength, hullGain, useKahlman } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const getMA = (length) => {
    switch (maType) {
      case "SMA": {
        const m = new WindowSma(length);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "VWMA": {
        const m = taStep.vwma(length);
        return { step: (v, vol) => m.step(v, vol), commit: () => m.commit() };
      }
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, length), commit: () => m.commit() };
      }
      default: {
        const m = taStep.ema(length);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
    }
  };
  const lambda = length1 / length2;
  const alpha = lambda * (length1 - 1) / (length1 - lambda);
  const bbLen = 20;
  const bbMult = 2;
  const p = Math.floor(hullLength / 2);
  const warmup = Math.max(length1, length2, bbLen, hullLength + p);
  const LIME = "#00E676";
  const RED_HULL = "#EF5350";
  const EPS = 1e-10;
  const gt = (x, y) => x - y > EPS;
  const lt = (x, y) => y - x > EPS;
  let calChart = null;
  let daily = false;
  const dayChange = (bars, i) => i > 0 && periodChanges([bars[i - 1], bars[i]], "1D", calChart)[1];
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    // the day changes read the chart timeframe (from the bar gaps or the context), the bar gap and the time unit
    key: (bars, chart) => hasCalendar(chart) ? `${chartTimeframe(bars, chart)}|${barInterval(bars)}|${bars.length > 0 && bars[0].time >= 1e12}` : "",
    init(bars, chart) {
      if (hasCalendar(chart)) {
        daily = barInterval(bars) >= 86400;
        const tfName = chartTimeframe(bars, chart);
        calChart = tfName === "" || chart.timeframe ? chart : { ...chart, timeframe: tfName };
      } else {
        calChart = null;
      }
      const s = {
        ma1: getMA(length1),
        ma2: getMA(length2),
        bb: taStep.bb(bbLen, bbMult),
        hmaHalf: taStep.wma(),
        hmaFull: taStep.wma(),
        hmaRaw: taStep.wma(),
        wmaP3: taStep.wma(),
        wmaP2: taStep.wma(),
        wmaP1: taStep.wma(),
        hma3Raw: taStep.wma(),
        hullA: [],
        hullB: [],
        plots: Array.from({ length: 7 }, () => []),
        hullFillColors: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { sumPV: NaN, sumV: NaN, kfA: NaN, veloA: 0, kfB: NaN, veloB: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.ma1, s.ma2, s.bb, s.hmaHalf, s.hmaFull, s.hmaRaw, s.wmaP3, s.wmaP2, s.wmaP1, s.hma3Raw];
      s.lists = [s.markers, ...s.times];
      s.series = [s.hullA, s.hullB, ...s.plots, s.hullFillColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const time = b.time;
      const vol = b.volume ?? 0;
      const ma1 = s.ma1.step(value(b), vol);
      const ma2 = s.ma2.step(ma1, vol);
      const nma = (1 + alpha) * ma1 - alpha * ma2;
      const hlc3 = (b.high + b.low + b.close) / 3;
      const anchor = calChart ? i === 0 || daily || dayChange(bars, i) : i === 0;
      if (anchor) {
        v.sumPV = hlc3 * vol;
        v.sumV = vol;
      } else {
        v.sumPV += hlc3 * vol;
        v.sumV += vol;
      }
      const vwap = v.sumV === 0 ? NaN : v.sumPV / v.sumV;
      const [bbMid, bbUp, bbLo] = s.bb.step(b.close);
      const hl2 = (b.high + b.low) / 2;
      const hmaHalf = s.hmaHalf.step(hl2, Math.max(Math.floor(hullLength / 2), 1));
      const hmaFull = s.hmaFull.step(hl2, hullLength);
      const hmaRaw = s.hmaRaw.step(2 * hmaHalf - hmaFull, Math.max(Math.round(Math.sqrt(hullLength)), 1));
      const wmaP3 = s.wmaP3.step(b.close, Math.max(Math.floor(p / 3), 1));
      const wmaP2 = s.wmaP2.step(b.close, Math.max(Math.floor(p / 2), 1));
      const wmaP1 = s.wmaP1.step(b.close, Math.max(p, 1));
      const hma3Raw = s.hma3Raw.step(wmaP3 * 3 - wmaP2 - wmaP1, Math.max(p, 1));
      const g = hullGain / 1e4;
      let a = hmaRaw;
      let bh = hma3Raw;
      if (useKahlman) {
        if (isNaN(hmaRaw))
          a = NaN;
        else {
          if (isNaN(v.kfA)) {
            v.kfA = hmaRaw;
            v.veloA = 0;
          }
          const dk = hmaRaw - v.kfA;
          const smooth = v.kfA + dk * Math.sqrt(hullGain / 1e4 * 2);
          v.veloA = v.veloA + g * dk;
          v.kfA = smooth + v.veloA;
          a = v.kfA;
        }
        if (isNaN(hma3Raw))
          bh = NaN;
        else {
          if (isNaN(v.kfB)) {
            v.kfB = hma3Raw;
            v.veloB = 0;
          }
          const dk = hma3Raw - v.kfB;
          const smooth = v.kfB + dk * Math.sqrt(hullGain / 1e4 * 2);
          v.veloB = v.veloB + g * dk;
          v.kfB = smooth + v.veloB;
          bh = v.kfB;
        }
      }
      s.hullA[i] = a;
      s.hullB[i] = bh;
      const pl = s.plots;
      pl[0][i] = { time, value: i < Math.max(length1, length2) ? NaN : isNaN(nma) ? NaN : nma };
      pl[1][i] = { time, value: vwap };
      pl[2][i] = { time, value: i < bbLen ? NaN : bbMid };
      pl[3][i] = { time, value: i < bbLen ? NaN : bbUp };
      pl[4][i] = { time, value: i < bbLen ? NaN : bbLo };
      pl[5][i] = { time, value: i < warmup ? NaN : a, color: !isNaN(bh) && bh > a ? LIME : RED_HULL };
      pl[6][i] = { time, value: i < warmup ? NaN : bh, color: bh > (a ?? 0) ? LIME : RED_HULL };
      s.hullFillColors[i] = i < warmup || isNaN(a) || isNaN(bh) ? "transparent" : bh > a ? "#00E67638" : "#EF535038";
      const prevA = i > 0 ? s.hullA[i - 1] : NaN;
      const prevB = i > 0 ? s.hullB[i - 1] : NaN;
      if (i >= warmup + 1 && !(isNaN(a) || isNaN(bh) || isNaN(prevA) || isNaN(prevB))) {
        if (bh > a && prevB < prevA) {
          s.markers.push({ time: bars[i - 1].time, position: "belowBar", shape: "labelUp", color: "#4CAF50", text: "Buy" });
        }
        if (a > bh && prevA < prevB) {
          s.markers.push({ time: bars[i - 1].time, position: "aboveBar", shape: "labelDown", color: "#F44336", text: "Sell" });
        }
      }
      const up = gt(bh, a) && lt(prevB, prevA);
      const dn = gt(a, bh) && lt(prevA, prevB);
      s.flags[0][i] = up;
      s.flags[1][i] = dn;
      if (up)
        s.times[0].push(time);
      if (dn)
        s.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      const pl = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          nma: pl[0].slice(),
          vwap: pl[1].slice(),
          bbBasis: pl[2].slice(),
          bbUpper: pl[3].slice(),
          bbLower: pl[4].slice(),
          hullA: pl[5].slice(),
          hullB: pl[6].slice()
        },
        fills: [
          { plot1: "bbUpper", plot2: "bbLower", options: { color: "#2962FF1A" } },
          { plot1: "hullA", plot2: "hullB", options: { color: "#00E67638" }, colors: s.hullFillColors.slice() }
        ],
        markers: s.markers.slice(),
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
  { id: "alert0", title: "Buy", message: "Go Long" },
  { id: "alert1", title: "Sell", message: "Go Short" }
];
var IdealBbMa = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  IdealBbMa,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
