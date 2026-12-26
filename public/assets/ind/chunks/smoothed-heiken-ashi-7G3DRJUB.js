import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/smoothed-heiken-ashi.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  emaLength1: 10,
  emaLength2: 10
};
var inputConfig = [
  { id: "emaLength1", type: "int", title: "EMA Length 1", defval: 10, min: 1 },
  { id: "emaLength2", type: "int", title: "EMA Length 2", defval: 10, min: 1 }
];
var plotConfig = [];
var plotCandleConfig = [
  { id: "sha", title: "Smoothed HA" }
];
var metadata = {
  title: "Smoothed Heiken Ashi",
  shortTitle: "SmHA",
  overlay: true
};
function study(inputs) {
  const { emaLength1, emaLength2 } = { ...defaultInputs, ...inputs };
  const warmup = emaLength1 + emaLength2;
  return {
    init() {
      const emas = [
        ...[0, 1, 2, 3].map(() => taStep.ema(emaLength1)),
        ...[0, 1, 2, 3].map(() => taStep.ema(emaLength2))
      ];
      const s = {
        emas,
        candles: [],
        steps: emas,
        vars: { prevHaOpen: NaN, prevHaClose: NaN },
        lists: [],
        series: []
      };
      s.series = [s.candles];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const e = s.emas;
      const o1 = e[0].step(b.open);
      const h1 = e[1].step(b.high);
      const l1 = e[2].step(b.low);
      const c1 = e[3].step(b.close);
      const oo = isNaN(o1) ? b.open : o1;
      const hh = isNaN(h1) ? b.high : h1;
      const ll = isNaN(l1) ? b.low : l1;
      const cc = isNaN(c1) ? b.close : c1;
      const haClose = (oo + hh + ll + cc) / 4;
      const haOpen = i === 0 ? (oo + cc) / 2 : (v.prevHaOpen + v.prevHaClose) / 2;
      const haHigh = Math.max(hh, haOpen, haClose);
      const haLow = Math.min(ll, haOpen, haClose);
      v.prevHaOpen = haOpen;
      v.prevHaClose = haClose;
      const o = e[4].step(haOpen);
      const h = e[5].step(haHigh);
      const l = e[6].step(haLow);
      const c = e[7].step(haClose);
      if (i < warmup || !isFinite(o) || !isFinite(c)) {
        s.candles[i] = { time: b.time, open: NaN, high: NaN, low: NaN, close: NaN };
        return;
      }
      const col = c >= o ? "#26A69A" : "#EF5350";
      s.candles[i] = {
        time: b.time,
        open: o,
        high: h,
        low: l,
        close: c,
        color: col,
        borderColor: col,
        wickColor: col
      };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        plotCandles: { sha: s.candles.slice() }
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
var SmoothedHeikenAshi = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, plotCandleConfig };
export {
  SmoothedHeikenAshi,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
