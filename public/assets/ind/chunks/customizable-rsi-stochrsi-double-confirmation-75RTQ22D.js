import {
  WindowExtreme,
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/customizable-rsi-stochrsi-double-confirmation.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  rsiLength: 7,
  rsiSource: "close",
  stochLength: 5,
  smoothK: 3,
  smoothD: 3,
  rsiBuyThreshold: 20,
  rsiSellThreshold: 80,
  stochRsiBuyThreshold: 20,
  stochRsiSellThreshold: 80
};
var inputConfig = [
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 7, min: 1 },
  { id: "rsiSource", type: "source", title: "RSI Source", defval: "close" },
  { id: "stochLength", type: "int", title: "StochRSI Length", defval: 5, min: 1 },
  { id: "smoothK", type: "int", title: "StochRSI Smooth K", defval: 3, min: 1 },
  { id: "smoothD", type: "int", title: "StochRSI Smooth D", defval: 3, min: 1 },
  { id: "rsiBuyThreshold", type: "float", title: "RSI Buy Threshold", defval: 20, min: 0, max: 100 },
  { id: "rsiSellThreshold", type: "float", title: "RSI Sell Threshold", defval: 80, min: 0, max: 100 },
  { id: "stochRsiBuyThreshold", type: "float", title: "StochRSI Buy Threshold", defval: 20, min: 0, max: 100 },
  { id: "stochRsiSellThreshold", type: "float", title: "StochRSI Sell Threshold", defval: 80, min: 0, max: 100 }
];
var plotConfig = [];
var metadata = {
  title: "Customizable RSI/StochRSI Double Confirmation",
  shortTitle: "Customizable RSI/StochRSI Double Confirmation",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { rsiLength, stochLength, smoothK, smoothD } = cfg;
  const { rsiBuyThreshold, rsiSellThreshold, stochRsiBuyThreshold, stochRsiSellThreshold } = cfg;
  const value = barSource(cfg.rsiSource);
  const blue = color.blue;
  return {
    fullRunReason: () => isBarSource(cfg.rsiSource) ? null : "source of another study",
    init() {
      const rsi = taStep.rsi(rsiLength);
      const hi = new WindowExtreme(false, stochLength);
      const lo = new WindowExtreme(true, stochLength);
      const k = new WindowSma(smoothK);
      new WindowSma(smoothD);
      const s = {
        rsi,
        hi,
        lo,
        k,
        rsiBuy: taStep.crossover(),
        rsiSell: taStep.crossunder(),
        stochBuy: taStep.crossover(),
        stochSell: taStep.crossunder(),
        markers: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [rsi, hi, lo, k, s.rsiBuy, s.rsiSell, s.stochBuy, s.stochSell];
      s.lists = [s.markers];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const r = s.rsi.step(value(bars[i]));
      const rsiHighest = s.hi.step(r);
      const rsiLowest = s.lo.step(r);
      const stochK = s.k.step(100 * (r - rsiLowest) / (rsiHighest - rsiLowest));
      const rsiBuy = s.rsiBuy.step(r, rsiBuyThreshold);
      const rsiSell = s.rsiSell.step(r, rsiSellThreshold);
      const stochBuy = s.stochBuy.step(stochK, stochRsiBuyThreshold);
      const stochSell = s.stochSell.step(stochK, stochRsiSellThreshold);
      const buyBoth = rsiBuy && stochBuy;
      const sellBoth = rsiSell && stochSell;
      const markers = s.markers;
      if (rsiBuy)
        markers.push({ time, position: "belowBar", shape: "labelUp", color: color.green, text: "RSI Buy", textColor: blue });
      if (rsiSell)
        markers.push({ time, position: "aboveBar", shape: "labelDown", color: color.red, text: "RSI Sell", textColor: blue });
      if (stochBuy)
        markers.push({ time, position: "belowBar", shape: "labelUp", color: color.yellow, text: "StochRSI Buy", textColor: blue });
      if (stochSell)
        markers.push({ time, position: "aboveBar", shape: "labelDown", color: color.fuchsia, text: "StochRSI Sell", textColor: blue });
      if (buyBoth)
        markers.push({ time, position: "belowBar", shape: "labelUp", color: color.green, text: "Double Buy", textColor: blue });
      if (sellBoth)
        markers.push({ time, position: "aboveBar", shape: "labelDown", color: color.red, text: "Double Sell", textColor: blue });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        hlines: [
          { value: 80, options: { title: "Overbought", color: color.red, linestyle: "dashed" } },
          { value: 20, options: { title: "Oversold", color: color.green, linestyle: "dashed" } }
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
var CustomizableRsiStochRsiDoubleConfirmation = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CustomizableRsiStochRsiDoubleConfirmation,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
