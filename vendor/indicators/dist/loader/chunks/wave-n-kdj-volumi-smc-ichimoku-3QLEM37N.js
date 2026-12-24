import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/wave-n-kdj-volumi-smc-ichimoku.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [
  { id: "plot0", title: "Tenkan-sen", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "Kijun-sen", color: color.red, lineWidth: 1 },
  { id: "plot2", title: "Senkou Span A", color: color.green, lineWidth: 1 },
  { id: "plot3", title: "Senkou Span B", color: color.maroon, lineWidth: 1 }
];
var metadata = {
  title: "Wave N + KDJ + Volumi + SMC + Ichimoku",
  shortTitle: "Wave N + KDJ + Volumi + SMC + Ichimoku",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var LENGTHS = [9, 9, 26, 52];
function study() {
  const buyBg = String(color.new(color.green, 80));
  const sellBg = String(color.new(color.red, 80));
  return {
    init() {
      const s = {
        hh: LENGTHS.map((l) => new WindowExtreme(false, l)),
        ll: LENGTHS.map((l) => new WindowExtreme(true, l)),
        K: new WindowSma(3),
        D: new WindowSma(3),
        emaVol: taStep.ema(20),
        earlyUp: taStep.crossover(),
        earlyDown: taStep.crossunder(),
        plots: [[], [], [], []],
        markers: [],
        bgColors: [],
        vars: {},
        steps: [],
        lists: [],
        series: []
      };
      s.steps = [...s.hh, ...s.ll, s.K, s.D, s.emaVol, s.earlyUp, s.earlyDown];
      s.lists = [s.markers, s.bgColors];
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const hi = (k) => s.hh[k].step(b.high);
      const hh = hi(0);
      const ll = s.ll[0].step(b.low);
      const rsv = (b.close - ll) / (hh - ll) * 100;
      const K = s.K.step(rsv);
      const D = s.D.step(K);
      const J = 3 * K - 2 * D;
      const emaVol = s.emaVol.step(b.volume ?? NaN) ?? NaN;
      const mid = (k) => (hi(k) + s.ll[k].step(b.low)) / 2;
      const conversionLine = mid(1);
      const baseLine = mid(2);
      const leadingSpanA = (conversionLine + baseLine) / 2;
      const leadingSpanB = mid(3);
      const earlyUp = s.earlyUp.step(J, 50);
      const earlyDown = s.earlyDown.step(J, 50);
      const h1 = i >= 1 ? bars[i - 1].high : NaN;
      const h2 = i >= 2 ? bars[i - 2].high : NaN;
      const l1 = i >= 1 ? bars[i - 1].low : NaN;
      const l2 = i >= 2 ? bars[i - 2].low : NaN;
      const nWaveUp = lt(h2, h1) && gt(l1, l2) && gt(b.high, h1);
      const nWaveDown = gt(l2, l1) && lt(h1, h2) && lt(b.low, l1);
      const aboveVol = gt(b.volume ?? NaN, emaVol);
      const buy = nWaveUp && gt(J, 50) && aboveVol && gt(b.close, baseLine);
      const sell = nWaveDown && lt(J, 50) && aboveVol && lt(b.close, baseLine);
      if (buy)
        s.markers.push({ time: b.time, position: "belowBar", shape: "labelUp", color: color.green, size: "small" });
      if (sell)
        s.markers.push({ time: b.time, position: "aboveBar", shape: "labelDown", color: color.red, size: "small" });
      if (earlyUp)
        s.markers.push({ time: b.time, position: "belowBar", shape: "cross", color: color.green, size: "tiny" });
      if (earlyDown)
        s.markers.push({ time: b.time, position: "aboveBar", shape: "cross", color: color.red, size: "tiny" });
      if (buy)
        s.bgColors.push({ time: b.time, color: buyBg });
      if (sell)
        s.bgColors.push({ time: b.time, color: sellBg });
      s.plots[0][i] = { time: b.time, value: conversionLine, color: color.blue };
      s.plots[1][i] = { time: b.time, value: baseLine, color: color.red };
      s.plots[2][i] = { time: b.time, value: leadingSpanA, color: color.green };
      s.plots[3][i] = { time: b.time, value: leadingSpanB, color: color.maroon };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice(), plot3: s.plots[3].slice() },
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice()
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}) {
  return fullResult(createRun().update(bars));
}
var WaveNKdjVolumiSmcIchimoku = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  WaveNKdjVolumiSmcIchimoku,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
