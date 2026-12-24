import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/sl-4-emas-2-smas-crossover-signals.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  ema1Length: 10,
  ema2Length: 21,
  ema3Length: 50,
  ema4Length: 100,
  sma1Length: 20,
  sma2Length: 200,
  rsiPeriod: 14,
  priceSource: "close"
};
var inputConfig = [
  { id: "ema1Length", type: "int", title: "EMA 1 Length", defval: 10, min: 1 },
  { id: "ema2Length", type: "int", title: "EMA 2 Length", defval: 21, min: 1 },
  { id: "ema3Length", type: "int", title: "EMA 3 Length", defval: 50, min: 1 },
  { id: "ema4Length", type: "int", title: "EMA 4 Length", defval: 100, min: 1 },
  { id: "sma1Length", type: "int", title: "SMA 1 Length", defval: 20, min: 1 },
  { id: "sma2Length", type: "int", title: "SMA 2 Length", defval: 200, min: 1 },
  { id: "rsiPeriod", type: "int", title: "RSI Period", defval: 14 },
  { id: "priceSource", type: "source", title: "Price Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "EMA 1", color: color.blue, lineWidth: 2 },
  { id: "plot1", title: "EMA 2", color: color.green, lineWidth: 2 },
  { id: "plot2", title: "EMA 3", color: color.red, lineWidth: 2 },
  { id: "plot3", title: "EMA 4", color: color.orange, lineWidth: 2 },
  { id: "plot4", title: "SMA 1", color: color.purple, lineWidth: 3 },
  { id: "plot5", title: "SMA 2", color: color.white, lineWidth: 3 }
];
var metadata = {
  title: "Enhanced 4EMA, 2SMA with Filters",
  shortTitle: "4EMA2SMA+F",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.priceSource);
  const cur = new Array(6);
  return {
    fullRunReason: () => isBarSource(cfg.priceSource) ? null : "source of another study",
    init() {
      const s = {
        ema1: taStep.ema(cfg.ema1Length),
        ema2: taStep.ema(cfg.ema2Length),
        ema3: taStep.ema(cfg.ema3Length),
        ema4: taStep.ema(cfg.ema4Length),
        sma1: new WindowSma(cfg.sma1Length),
        sma2: new WindowSma(cfg.sma2Length),
        rsi: taStep.rsi(cfg.rsiPeriod),
        volSma: new WindowSma(20),
        crossUp: taStep.crossover(),
        crossDown: taStep.crossunder(),
        values: Array.from({ length: 6 }, () => []),
        plots: Array.from({ length: 6 }, () => []),
        markers: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.ema1, s.ema2, s.ema3, s.ema4, s.sma1, s.sma2, s.rsi, s.volSma, s.crossUp, s.crossDown];
      s.lists = [s.markers];
      s.series = [...s.values, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const src = value(b);
      const ema1 = s.ema1.step(src);
      const ema2 = s.ema2.step(src);
      const ema3 = s.ema3.step(src);
      const ema4 = s.ema4.step(src);
      const sma1 = s.sma1.step(src);
      const sma2 = s.sma2.step(src);
      const rsiValue = s.rsi.step(src);
      const volSma = s.volSma.step(b.volume ?? NaN);
      const crossUp = s.crossUp.step(ema1, ema2);
      const crossDown = s.crossDown.step(ema1, ema2);
      cur[0] = ema1;
      cur[1] = ema2;
      cur[2] = ema3;
      cur[3] = ema4;
      cur[4] = sma1;
      cur[5] = sma2;
      for (let k = 0; k < 6; k++) {
        s.values[k][i] = cur[k];
        s.plots[k][i] = { time: b.time, value: cur[k] };
      }
      const prev = (k) => i > 0 ? s.values[k][i - 1] : NaN;
      const isBullishTrend = gt(ema1, ema2) && gt(ema2, ema3) && gt(ema3, ema4);
      const isBearishTrend = lt(ema1, ema2) && lt(ema2, ema3) && lt(ema3, ema4);
      const priceAboveLongTerm = gt(b.close, sma2);
      const priceBelowLongTerm = lt(b.close, sma2);
      const rsiBullish = gt(rsiValue, 50);
      const rsiBearish = lt(rsiValue, 50);
      const allSlopesUp = gt(ema1, prev(0)) && gt(ema2, prev(1)) && gt(ema3, prev(2)) && gt(ema4, prev(3));
      const allSlopesDn = lt(ema1, prev(0)) && lt(ema2, prev(1)) && lt(ema3, prev(2)) && lt(ema4, prev(3));
      const volumeFilter = gt(b.volume ?? NaN, volSma);
      const buySignal = crossUp && isBullishTrend && priceAboveLongTerm && rsiBullish && allSlopesUp && volumeFilter;
      const sellSignal = crossDown && isBearishTrend && priceBelowLongTerm && rsiBearish && allSlopesDn && volumeFilter;
      if (buySignal) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "labelUp",
          color: color.lime,
          text: "BUY",
          textColor: color.black,
          size: "small"
        });
      }
      if (sellSignal) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "SELL",
          textColor: color.white,
          size: "small"
        });
      }
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice(),
          plot5: p[5].slice()
        },
        markers: s.markers.slice()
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
var Sl4Emas2SmasCrossoverSignals = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  Sl4Emas2SmasCrossoverSignals,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
