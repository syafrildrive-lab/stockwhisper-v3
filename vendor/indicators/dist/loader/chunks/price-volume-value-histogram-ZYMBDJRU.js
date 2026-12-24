import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/price-volume-value-histogram.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lookBack: 7,
  colorBars: true,
  percentFactorVol: 0,
  emaSmooth: true,
  emaLength: 7
};
var inputConfig = [
  { id: "lookBack", type: "int", title: "Look back", defval: 7, min: 1 },
  { id: "colorBars", type: "bool", title: "Color bars", defval: true },
  { id: "percentFactorVol", type: "int", title: "Percent to reduce from volume factor [0 - full volume, 100 - no volume]", defval: 0, min: 0, max: 100 },
  { id: "emaSmooth", type: "bool", title: "EMA smoothing", defval: true },
  { id: "emaLength", type: "int", title: "EMA Length", defval: 7 }
];
var plotConfig = [
  { id: "plot0", title: "Zero", color: color.orange, lineWidth: 1 },
  { id: "plot1", title: "Histogram", color: color.lime, lineWidth: 5, style: "columns" },
  { id: "plot2", title: "[External Indicator 1 or -1]", color: color.blue, lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Price/Volume value histogram",
  shortTitle: "P/V value histogram",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => b - a <= EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const reducedPercent = 1 - cfg.percentFactorVol / 100;
  const orange = String(color.new(color.orange, 0));
  return {
    init() {
      const ema = cfg.emaSmooth ? taStep.ema(cfg.emaLength) : null;
      const s = {
        ema,
        plot0: [],
        plot1: [],
        plot2: [],
        barColors: [],
        steps: ema ? [ema] : [],
        vars: { points: [] },
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1, s.plot2, s.barColors];
      return s;
    },
    copyVars: (v) => ({ points: v.points.slice() }),
    bar(s, i, bars) {
      const points = s.vars.points;
      const b = bars[i];
      const close = b.close;
      const volume = b.volume ?? NaN;
      const close1 = i > 0 ? bars[i - 1].close : NaN;
      const volume1 = i > 0 ? bars[i - 1].volume ?? NaN : NaN;
      const priceUp = gt(close, close1);
      const priceDown = lt(close, close1);
      const volUp = gt(volume, volume1);
      const ratioClose = ne(close1, 0) ? close / close1 : 1;
      const ratioVol = ne(volume1, 0) ? volume / volume1 : 1;
      const volumeFactor = isNaN(ratioVol) ? NaN : Math.max(1, Math.min(ratioVol, 2) * reducedPercent);
      if (priceUp) {
        points.push(volUp ? ratioClose * volumeFactor : ratioClose);
        if (points.length > cfg.lookBack)
          points.shift();
      } else if (priceDown) {
        points.push(volUp ? -(1 / ratioClose) * volumeFactor : -(1 / ratioClose));
        if (points.length > cfg.lookBack)
          points.shift();
      }
      const sumTotal = points.length ? points.reduce((sum, v) => sum + v, 0) / points.length : NaN;
      const plotResult = s.ema ? s.ema.step(sumTotal) : sumTotal;
      const histColor = ge(plotResult, 0) ? color.lime : color.red;
      if (cfg.colorBars)
        s.barColors[i] = { time: b.time, color: histColor };
      s.plot0[i] = { time: b.time, value: 0, color: orange };
      s.plot1[i] = { time: b.time, value: plotResult, color: histColor };
      s.plot2[i] = { time: b.time, value: gt(plotResult, 0) ? 1 : -1 };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        markers: [],
        barColors: cfg.colorBars ? s.barColors.slice() : []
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
var PriceVolumeValueHistogram = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PriceVolumeValueHistogram,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
