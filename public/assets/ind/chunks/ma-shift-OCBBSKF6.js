import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ma-shift.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  maType: "sma",
  offset: 0,
  src: "close"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 20, min: 1 },
  { id: "maType", type: "string", title: "MA Type", defval: "sma", options: ["sma", "ema", "wma"] },
  { id: "offset", type: "int", title: "Offset", defval: 0 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "MA", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "MA Glow", color: "rgba(41,98,255,0.2)", lineWidth: 7 },
  { id: "osc", title: "Oscillator", color: "#787B86", lineWidth: 1, style: "columns" },
  { id: "oscTop", title: "Osc Top", color: "transparent", lineWidth: 0 },
  { id: "oscZero", title: "Osc Zero", color: "transparent", lineWidth: 0 },
  { id: "oscBot", title: "Osc Bottom", color: "transparent", lineWidth: 0 }
];
var metadata = {
  title: "Moving Average Shift",
  shortTitle: "MAS",
  overlay: true
};
function applyMA(length, maType) {
  switch (maType) {
    case "ema":
      return taStep.ema(length);
    case "wma": {
      const m = taStep.wma();
      return { step: (v) => m.step(v, length), commit: () => m.commit() };
    }
    default:
      return new WindowSma(length);
  }
}
var oscLen = 15;
var oscThreshold = 0.5;
function study(inputs) {
  const { length, maType, offset, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const delay = Math.max(0, -offset);
  const outputs = (s, k, bars, known) => {
    const b = bars[k];
    const time = b.time;
    const srcIdx = k - offset;
    const maVal = srcIdx >= 0 && srcIdx < known && srcIdx >= length ? s.maArr[srcIdx] ?? NaN : NaN;
    s.plot[k] = { time, value: maVal };
    s.glowPlot[k] = { time, value: maVal };
    const srcVal = value(b);
    if (!isNaN(maVal)) {
      const col = (srcVal ?? 0) >= maVal ? "#17a297" : "#FF9800";
      s.barColors.push({ time, color: col });
      s.candles.push({ time, open: b.open, high: b.high, low: b.low, close: b.close, color: col, borderColor: col, wickColor: col });
    }
    const diffArr = s.diffArr;
    diffArr[k] = !isNaN(maVal) ? (srcVal ?? 0) - maVal : NaN;
    let change;
    if (k >= oscLen && !isNaN(diffArr[k]) && !isNaN(diffArr[k - oscLen]) && diffArr[k - oscLen] !== 0) {
      let maxAbsDiff = 0;
      for (let j = Math.max(0, k - 100); j <= k; j++) {
        if (!isNaN(diffArr[j]))
          maxAbsDiff = Math.max(maxAbsDiff, Math.abs(diffArr[j]));
      }
      const normDiff = maxAbsDiff > 0 ? diffArr[k] / maxAbsDiff : 0;
      const normDiffPrev = maxAbsDiff > 0 ? diffArr[k - oscLen] / maxAbsDiff : 0;
      change = normDiff - normDiffPrev;
    } else {
      change = NaN;
    }
    const oscArr = s.oscArr;
    const osc = s.hma.step(change);
    oscArr[k] = osc;
    if (k >= 2) {
      const osc2 = oscArr[k - 2] ?? NaN;
      const prevOsc = oscArr[k - 1] ?? NaN;
      const prevOsc2 = oscArr[k - 3] ?? NaN;
      if (!(isNaN(osc) || isNaN(osc2) || isNaN(prevOsc))) {
        if (prevOsc <= prevOsc2 && osc > osc2 && osc < -oscThreshold) {
          s.markers.push({ time, position: "belowBar", shape: "diamond", color: "#1dd1c2", text: "Up" });
        }
        if (prevOsc >= prevOsc2 && osc < osc2 && osc > oscThreshold) {
          s.markers.push({ time, position: "aboveBar", shape: "diamond", color: "#FFEB3B", text: "Dn" });
        }
      }
    }
    const prev = oscArr[k - 1] ?? NaN;
    if (isNaN(osc))
      s.oscPlot[k] = { time, value: NaN };
    else {
      let col;
      if (osc > 0)
        col = osc > prev ? "#1dd1c2" : "#17a297";
      else
        col = osc < prev ? "#FFEB3B" : "#FF9800";
      s.oscPlot[k] = { time, value: osc, color: col };
    }
    const prevCol = k > 0 ? oscArr[k - 1] ?? NaN : NaN;
    s.oscCol[k] = osc > 0 ? osc > prevCol ? "#1DD1C2" : "#17A297" : osc < prevCol ? "#FDD835" : "#FF9800";
  };
  return {
    fullRunReason: () => !isBarSource(src) ? "source of another study" : delay > 0 ? "negative offset: the last bars read later bars" : null,
    init() {
      const s = {
        ma: applyMA(length, maType),
        hma: taStep.hma(10),
        maArr: [],
        diffArr: [],
        oscArr: [],
        oscCol: [],
        plot: [],
        glowPlot: [],
        oscPlot: [],
        barColors: [],
        candles: [],
        markers: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.ma, s.hma];
      s.lists = [s.barColors, s.candles, s.markers];
      s.series = [s.maArr, s.diffArr, s.oscArr, s.oscCol, s.plot, s.glowPlot, s.oscPlot];
      return s;
    },
    bar(s, i, bars) {
      s.maArr[i] = s.ma.step(value(bars[i]));
      const k = i - delay;
      if (k >= 0)
        outputs(s, k, bars, i + 1);
    },
    result(s, bars) {
      const n = bars.length;
      if (delay > 0 && n - 1 - delay >= 0)
        s.hma.commit();
      for (let k = Math.max(0, n - delay); k < n; k++) {
        outputs(s, k, bars, n);
        s.hma.commit();
      }
      const oscTopPlot = bars.map((b) => ({ time: b.time, value: oscThreshold }));
      const oscZeroPlot = bars.map((b) => ({ time: b.time, value: 0 }));
      const oscBotPlot = bars.map((b) => ({ time: b.time, value: -oscThreshold }));
      const oscCol = s.oscCol;
      const withTransp = (t) => {
        const aa = Math.round((100 - t) * 2.55).toString(16).padStart(2, "0").toUpperCase();
        return oscCol.map((c) => c + aa);
      };
      const constant = (v) => new Array(n).fill(v);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot.slice(), "plot1": s.glowPlot.slice(), "osc": s.oscPlot.slice(), "oscTop": oscTopPlot, "oscZero": oscZeroPlot, "oscBot": oscBotPlot },
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        plotCandles: { candle0: s.candles.slice() },
        fills: [
          // fill(p1, p0, top, 0, color.new(osc_col, 70), color.new(osc_col, 100))
          {
            plot1: "oscTop",
            plot2: "oscZero",
            gradient: { topValue: constant(oscThreshold), bottomValue: constant(0), topColor: withTransp(70), bottomColor: withTransp(100) }
          },
          // fill(p2, p0, 0, bot, color.new(osc_col, 100), color.new(osc_col, 80))
          {
            plot1: "oscBot",
            plot2: "oscZero",
            gradient: { topValue: constant(0), bottomValue: constant(-oscThreshold), topColor: withTransp(100), bottomColor: withTransp(80) }
          }
        ]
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
var MAShift = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MAShift,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
