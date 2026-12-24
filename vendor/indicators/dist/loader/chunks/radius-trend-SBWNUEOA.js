import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/radius-trend.ts
var defaultInputs = {
  step: 0.15,
  multi: 2
};
var inputConfig = [
  { id: "step", type: "float", title: "Radius Step", defval: 0.15, min: 1e-3, step: 1e-3 },
  { id: "multi", type: "float", title: "Start Points Distance", defval: 2, min: 0.1, step: 0.1 }
];
var plotConfig = [
  { id: "plot0", title: "Radius Trend Band", color: "#787B86", lineWidth: 2 },
  { id: "plot1", title: "Outer Band", color: "#787B86", lineWidth: 1 },
  { id: "plot2", title: "HL2 SMA", color: "transparent", lineWidth: 0 }
];
var metadata = {
  title: "Radius Trend [ChartPrime]",
  shortTitle: "RadTrend",
  overlay: true
};
function study(inputs) {
  const { step, multi } = { ...defaultInputs, ...inputs };
  const n = 3;
  const warmup = 101;
  return {
    init() {
      const smaRange = new WindowSma(100);
      const sband = new WindowSma(n);
      const smoothUpper = new WindowSma(n);
      const smoothLower = new WindowSma(n);
      const hl2Sma = new WindowSma(20);
      const s = {
        smaRange,
        sband,
        smoothUpper,
        smoothLower,
        hl2Sma,
        bandArr: [],
        trendArr: [],
        hl2SmaArr: [],
        topColor: [],
        plot0: [],
        plot1: [],
        plot2: [],
        steps: [smaRange, sband, smoothUpper, smoothLower, hl2Sma],
        vars: { multi1: 0, multi2: 0, band: 0, trend: true },
        lists: [],
        series: []
      };
      s.series = [s.bandArr, s.trendArr, s.hl2SmaArr, s.topColor, s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const smaRange = s.smaRange.step(Math.abs(b.high - b.low));
      let bandValue;
      if (isNaN(smaRange) || i < warmup) {
        if (i === warmup) {
          v.trend = true;
          v.band = b.low * 0.8;
        }
        bandValue = NaN;
      } else {
        const distance = smaRange * multi;
        const distance1 = smaRange * 0.2;
        const close = b.close;
        if (close < v.band)
          v.trend = false;
        if (close > v.band)
          v.trend = true;
        const prevTrend = i > 0 ? s.trendArr[i - 1] : v.trend;
        if (!prevTrend && prevTrend !== v.trend) {
          v.band = b.low - distance;
        }
        if (prevTrend && prevTrend !== v.trend) {
          v.band = b.high + distance;
        }
        if (i % n === 0 && v.trend) {
          v.multi1 = 0;
          v.multi2 += step;
          v.band += distance1 * v.multi2;
        }
        if (i % n === 0 && !v.trend) {
          v.multi1 += step;
          v.multi2 = 0;
          v.band -= distance1 * v.multi1;
        }
        bandValue = v.band;
      }
      const trend = v.trend;
      s.bandArr[i] = bandValue;
      s.trendArr[i] = trend;
      const sband = s.sband.step(bandValue);
      let bandUpper = NaN;
      let bandLower = NaN;
      if (!(isNaN(smaRange) || isNaN(bandValue))) {
        const distance = smaRange * multi;
        bandUpper = bandValue + distance * 0.5;
        bandLower = bandValue - distance * 0.5;
      }
      const smoothUpper = s.smoothUpper.step(bandUpper);
      const smoothLower = s.smoothLower.step(bandLower);
      const time = b.time;
      if (i < warmup + n || isNaN(sband))
        s.plot0[i] = { time, value: NaN };
      else if (i > 0 && trend !== s.trendArr[i - 1])
        s.plot0[i] = { time, value: NaN };
      else
        s.plot0[i] = { time, value: sband, color: trend ? "#54b6d4" : "#cf2b2b" };
      const val = trend ? smoothUpper : smoothLower;
      if (i < warmup + n || isNaN(val))
        s.plot1[i] = { time, value: NaN };
      else if (i % 2 !== 0)
        s.plot1[i] = { time, value: NaN };
      else
        s.plot1[i] = { time, value: val, color: trend ? "#54b6d4" : "#cf2b2b" };
      const hl2Sma = s.hl2Sma.step((b.high + b.low) / 2);
      s.hl2SmaArr[i] = hl2Sma;
      s.plot2[i] = { time, value: i < warmup + n || isNaN(hl2Sma) ? NaN : hl2Sma };
      s.topColor[i] = trend ? "rgba(84,182,212,0.4)" : "rgba(207,43,43,0.4)";
    },
    result(s, bars) {
      const gradient = {
        topValue: s.bandArr.slice(),
        bottomValue: s.hl2SmaArr.slice(),
        topColor: s.topColor.slice(),
        bottomColor: new Array(bars.length).fill(null)
      };
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plot2": s.plot2.slice() },
        fills: [
          { plot1: "plot0", plot2: "plot2", gradient }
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
var RadiusTrend = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  RadiusTrend,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
