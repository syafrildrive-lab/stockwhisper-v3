import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trendmasterpro-fekonomi.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastLength: 12,
  slowLength: 26,
  signalLength: 9,
  shortEmaLength: 9,
  longEmaLength: 21,
  adxLength: 14,
  adxSmoothing: 14,
  adxThreshold: 20,
  plusDiThreshold: 25,
  minusDiThreshold: 25,
  conversionLength: 9,
  baseLength: 26,
  laggingSpan: 52,
  displacement: 26,
  rsiLength: 14,
  volumeThreshold: 1.5,
  macdWeight: 2,
  rsiWeight: 2,
  emaWeight: 1,
  cloudWeight: 1,
  confidenceLevel: 70
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "MACD Fast Length", defval: 12 },
  { id: "slowLength", type: "int", title: "MACD Slow Length", defval: 26 },
  { id: "signalLength", type: "int", title: "MACD Signal Length", defval: 9 },
  { id: "shortEmaLength", type: "int", title: "Short EMA Length", defval: 9 },
  { id: "longEmaLength", type: "int", title: "Long EMA Length", defval: 21 },
  { id: "adxLength", type: "int", title: "ADX Length", defval: 14 },
  { id: "adxSmoothing", type: "int", title: "ADX Smoothing", defval: 14 },
  { id: "adxThreshold", type: "int", title: "ADX Threshold", defval: 20 },
  { id: "plusDiThreshold", type: "int", title: "+DI Threshold", defval: 25 },
  { id: "minusDiThreshold", type: "int", title: "-DI Threshold", defval: 25 },
  { id: "conversionLength", type: "int", title: "Ichimoku Conversion Line Length", defval: 9 },
  { id: "baseLength", type: "int", title: "Ichimoku Base Line Length", defval: 26 },
  { id: "laggingSpan", type: "int", title: "Ichimoku Lagging Span Length", defval: 52 },
  { id: "displacement", type: "int", title: "Ichimoku Displacement", defval: 26 },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14 },
  { id: "volumeThreshold", type: "float", title: "Volume Increase Threshold (x times avg volume)", defval: 1.5 },
  { id: "macdWeight", type: "int", title: "MACD Weight", defval: 2 },
  { id: "rsiWeight", type: "int", title: "RSI Weight", defval: 2 },
  { id: "emaWeight", type: "int", title: "EMA Weight", defval: 1 },
  { id: "cloudWeight", type: "int", title: "Ichimoku Cloud Weight", defval: 1 },
  { id: "confidenceLevel", type: "int", title: "Confidence Level (%)", defval: 70 }
];
var SPAN_A_COL = String(color.new(color.green, 80));
var SPAN_B_COL = String(color.new(color.red, 80));
var FILL_UP = String(color.new(color.green, 90));
var FILL_DOWN = String(color.new(color.red, 90));
var plotConfig = [
  { id: "plot0", title: "Short EMA", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "Long EMA", color: color.orange, lineWidth: 1 },
  { id: "plot2", title: "Leading Span A", color: SPAN_A_COL, lineWidth: 1 },
  { id: "plot3", title: "Leading Span B", color: SPAN_B_COL, lineWidth: 1 },
  { id: "plot4", title: "Plot", color: color.blue, lineWidth: 1 }
];
var metadata = {
  title: "TrendMasterPro_Fekonomi",
  shortTitle: "TrendMasterPro_Fekonomi",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const totalWeight = cfg.macdWeight + cfg.rsiWeight + cfg.emaWeight + cfg.cloudWeight;
  const confidence = cfg.confidenceLevel / 100;
  const crossover = (a, b, i) => i > 0 && a[i] > b[i] && a[i - 1] <= b[i - 1];
  const crossunder = (a, b, i) => i > 0 && a[i] < b[i] && a[i - 1] >= b[i - 1];
  return {
    init() {
      const s = {
        macd: taStep.macd(cfg.fastLength, cfg.slowLength, cfg.signalLength),
        rsi: taStep.rsi(cfg.rsiLength),
        shortEmaStep: taStep.ema(cfg.shortEmaLength),
        longEmaStep: taStep.ema(cfg.longEmaLength),
        dmi: taStep.dmi(cfg.adxLength, cfg.adxSmoothing),
        smas: Array.from({ length: 6 }, () => taStep.sma()),
        averageVolume: taStep.sma(),
        macdLine: [],
        signalLine: [],
        shortEma: [],
        longEma: [],
        plots: Array.from({ length: 5 }, () => []),
        fillColors: [],
        markers: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.macd, s.rsi, s.shortEmaStep, s.longEmaStep, s.dmi, ...s.smas, s.averageVolume];
      s.lists = [s.markers];
      s.series = [s.macdLine, s.signalLine, s.shortEma, s.longEma, ...s.plots, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const close = b.close;
      const volume = b.volume ?? NaN;
      const [macdLine, signalLine] = s.macd.step(close);
      s.macdLine[i] = macdLine;
      s.signalLine[i] = signalLine;
      const rsi = s.rsi.step(close);
      const shortEma = s.shortEmaStep.step(close);
      const longEma = s.longEmaStep.step(close);
      s.shortEma[i] = shortEma;
      s.longEma[i] = longEma;
      const [adx, adxPlusDi, adxMinusDi] = s.dmi.step(b.high, b.low, close);
      const smaHL = (k, len) => (s.smas[2 * k].step(b.high, len) + s.smas[2 * k + 1].step(b.low, len)) / 2;
      const conversionLine = smaHL(0, cfg.conversionLength);
      const baseLine = smaHL(1, cfg.baseLength);
      const spanA = (conversionLine + baseLine) / 2;
      const spanB = smaHL(2, cfg.laggingSpan);
      const averageVolume = s.averageVolume.step(volume, 20);
      const macdBuy = crossover(s.macdLine, s.signalLine, i);
      const macdSell = crossunder(s.macdLine, s.signalLine, i);
      const rsiBuy = gt(rsi, 50);
      const rsiSell = lt(rsi, 50);
      const emaBuy = crossover(s.shortEma, s.longEma, i);
      const emaSell = crossunder(s.shortEma, s.longEma, i);
      const adxBuy = gt(adx, cfg.adxThreshold) && gt(adxPlusDi, adxMinusDi) && gt(adxPlusDi, cfg.plusDiThreshold);
      const adxSell = gt(adx, cfg.adxThreshold) && gt(adxMinusDi, adxPlusDi) && gt(adxMinusDi, cfg.minusDiThreshold);
      const cloudBuy = gt(close, Math.max(spanA, spanB)) && gt(spanA, spanB);
      const cloudSell = lt(close, Math.min(spanA, spanB)) && lt(spanA, spanB);
      const volumeIncrease = isNaN(averageVolume) ? false : gt(volume, averageVolume * cfg.volumeThreshold) && gt(close, b.open);
      const buyConditions = (macdBuy ? cfg.macdWeight : 0) + (rsiBuy ? cfg.rsiWeight : 0) + (emaBuy && adxBuy ? cfg.emaWeight : 0) + (cloudBuy && volumeIncrease ? cfg.cloudWeight : 0);
      const sellConditions = (macdSell ? cfg.macdWeight : 0) + (rsiSell ? cfg.rsiWeight : 0) + (emaSell && adxSell ? cfg.emaWeight : 0) + (cloudSell ? cfg.cloudWeight : 0);
      if (ge(buyConditions / totalWeight, confidence)) {
        s.markers.push({ time: t, position: "belowBar", shape: "labelUp", color: color.green, text: "BUY", textColor: color.blue });
      }
      if (ge(sellConditions / totalWeight, confidence)) {
        s.markers.push({ time: t, position: "aboveBar", shape: "labelDown", color: color.red, text: "SELL", textColor: color.blue });
      }
      s.fillColors[i] = gt(spanA, spanB) ? FILL_UP : FILL_DOWN;
      const p = s.plots;
      p[0][i] = { time: t, value: shortEma };
      p[1][i] = { time: t, value: longEma };
      p[2][i] = { time: t, value: spanA };
      p[3][i] = { time: t, value: spanB };
      p[4][i] = { time: t, value: close };
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice(), plot4: p[4].slice() },
        fills: [{ plot1: "plot2", plot2: "plot3", options: { title: "Plots Background" }, colors: s.fillColors.slice() }],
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
var TrendMasterProFekonomi = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TrendMasterProFekonomi,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
