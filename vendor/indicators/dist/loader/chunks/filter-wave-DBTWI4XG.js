import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/filter-wave.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  n: 12,
  p: 90,
  src: "close",
  lrLen: 90,
  colBull: "#00ffbb",
  colBear: "#ff1100"
};
var inputConfig = [
  { id: "n", type: "int", title: "Lookback Period", defval: 12 },
  { id: "p", type: "int", title: "Range Tolerance (%)", defval: 90, min: 0, max: 100 },
  { id: "src", type: "source", title: "Regression Source", defval: "close" },
  { id: "lrLen", type: "int", title: "Linear Regression Length", defval: 90 },
  { id: "colBull", type: "color", title: "Bull Color", defval: "#00ffbb" },
  { id: "colBear", type: "color", title: "Bear Color", defval: "#ff1100" }
];
var plotConfig = [
  { id: "plot0", title: "Wave", color: "#00ffbb", lineWidth: 3 },
  { id: "plot1", title: "Wave Floor", color: "#00ffbb", lineWidth: 1 }
];
var metadata = {
  title: "Filter Wave",
  shortTitle: "Filter Wave",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function pineRange(a, b) {
  const out = [];
  if (a <= b)
    for (let i = a; i <= b; i++)
      out.push(i);
  else
    for (let i = a; i >= b; i--)
      out.push(i);
  return out;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { n, p } = cfg;
  const value = barSource(cfg.src);
  const totalPairs = n * (n - 1) / 2;
  const threshold = totalPairs * (p / 100);
  const pairs = [];
  for (const i of pineRange(0, n - 2))
    for (const j of pineRange(i + 1, n - 1))
      pairs.push(i, j);
  const finite = (v) => Number.isFinite(v) ? v : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const linreg = taStep.linreg(cfg.lrLen, 0);
      const sma1 = taStep.sma();
      const sma2 = taStep.sma();
      const sma3 = taStep.sma();
      const atr = taStep.atr(14);
      const s = {
        linreg,
        sma1,
        sma2,
        sma3,
        atr,
        lr: [],
        wave: [],
        floor: [],
        fill: [],
        steps: [linreg, sma1, sma2, sma3, atr],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.lr, s.wave, s.floor, s.fill];
      return s;
    },
    bar(s, b, bars) {
      const bar = bars[b];
      const { lr } = s;
      lr[b] = s.linreg.step(value(bar));
      const lrAt = (k) => {
        if (k < 0)
          throw new Error(`Invalid number of bars back: ${k}`);
        return b - k >= 0 ? lr[b - k] : NaN;
      };
      let trend = 0;
      for (let q = 0; q < pairs.length; q += 2) {
        const a = lrAt(pairs[q]);
        const c = lrAt(pairs[q + 1]);
        trend += gt(a, c) ? 1 : lt(a, c) ? -1 : 0;
      }
      const state = gt(trend, threshold) ? 1 : lt(trend, -threshold) ? -1 : 0;
      const intensity = Math.abs(trend) / totalPairs;
      const smooth1 = s.sma1.step(intensity, 3);
      const smooth2 = s.sma2.step(smooth1, 3);
      const smooth3 = s.sma3.step(smooth2, 3);
      const atr = s.atr.step(bar.high, bar.low, bar.close);
      const alpha = 90 - Math.trunc(intensity * 70);
      const waveColor = state === 1 ? color.new(cfg.colBull, alpha) : state === -1 ? color.new(cfg.colBear, alpha) : color.new(color.gray, 80);
      s.wave[b] = { time: bar.time, value: finite(bar.close + smooth3 * atr * 0.5), color: String(waveColor) };
      s.floor[b] = { time: bar.time, value: finite(bar.close + smooth3 * atr * 0.1), color: String(color.new(waveColor, 90)) };
      s.fill[b] = String(color.new(waveColor, 85));
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.wave.slice(), plot1: s.floor.slice() },
        fills: [{ plot1: "plot0", plot2: "plot1", colors: s.fill.slice() }]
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
var FilterWave = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  FilterWave,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
