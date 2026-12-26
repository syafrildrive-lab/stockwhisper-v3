import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ict-rtm-price-action-indicator.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 14,
  minVolumeFactor: 1.5
};
var inputConfig = [
  { id: "length", type: "int", title: "\u0637\u0648\u0644 \u0645\u06CC\u0627\u0646\u06AF\u06CC\u0646 \u0645\u062A\u062D\u0631\u06A9", defval: 14, min: 1 },
  { id: "minVolumeFactor", type: "float", title: "\u0636\u0631\u06CC\u0628 \u062D\u062F\u0627\u0642\u0644 \u062D\u062C\u0645", defval: 1.5, min: 1, step: 0.1 }
];
var plotConfig = [
  { id: "plot0", title: "\u0646\u0648\u0627\u062D\u06CC \u0639\u0631\u0636\u0647", color: color.red, lineWidth: 1 },
  { id: "plot1", title: "\u0646\u0648\u0627\u062D\u06CC \u062A\u0642\u0627\u0636\u0627", color: color.green, lineWidth: 1 }
];
var metadata = {
  title: "ICT & RTM Price Action Indicator",
  shortTitle: "ICT & RTM Price Action Indicator",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length, minVolumeFactor } = cfg;
  return {
    init() {
      const sma = new WindowSma(length);
      const highest = new WindowExtreme(false, 50);
      const lowest = new WindowExtreme(true, 50);
      const avgVol = new WindowSma(20);
      const s = {
        sma,
        highest,
        lowest,
        avgVol,
        plot0: [],
        plot1: [],
        markers: [],
        steps: [sma, highest, lowest, avgVol],
        vars: { isInBuy: false, isInSell: false, prevBullRev: false, prevBearRev: false, prevVolFilter: false },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = s.vars;
      const smaValue = s.sma.step(b.close);
      const supplyZone = s.highest.step(b.high);
      const demandZone = s.lowest.step(b.low);
      const volume = b.volume ?? NaN;
      const avgVolume = s.avgVol.step(volume);
      s.plot0[i] = { time: t, value: supplyZone };
      s.plot1[i] = { time: t, value: demandZone };
      const volumeFilter = gt(volume, avgVolume * minVolumeFactor);
      const bullishReversal = gt(b.close, smaValue) && gt(b.close, demandZone);
      const bearishReversal = lt(b.close, smaValue) && lt(b.close, supplyZone);
      const bullishConfirm = v.prevBullRev && gt(b.close, b.open) && v.prevVolFilter;
      const bearishConfirm = v.prevBearRev && lt(b.close, b.open) && v.prevVolFilter;
      const buyExit = bearishConfirm;
      const sellExit = bullishConfirm;
      let showBuySignal = false;
      let showSellSignal = false;
      if (bullishConfirm && !v.isInBuy && !v.isInSell) {
        v.isInBuy = true;
        v.isInSell = false;
        showBuySignal = true;
      }
      if (buyExit && v.isInBuy) {
        v.isInBuy = false;
        if (bearishConfirm) {
          v.isInSell = true;
          showSellSignal = true;
        }
      }
      if (sellExit && v.isInSell) {
        v.isInSell = false;
        if (bullishConfirm) {
          v.isInBuy = true;
          showBuySignal = true;
        }
      }
      const showCombinedSignal = bullishConfirm && gt(b.close, demandZone) && !v.isInBuy && !v.isInSell || bearishConfirm && lt(b.close, supplyZone) && !v.isInSell && !v.isInBuy;
      if (showBuySignal) {
        s.markers.push({ time: t, position: "belowBar", shape: "labelUp", color: color.green, text: "BUY", textColor: color.blue });
      }
      if (showSellSignal) {
        s.markers.push({ time: t, position: "aboveBar", shape: "labelDown", color: color.red, text: "SELL", textColor: color.blue });
      }
      if (showCombinedSignal) {
        s.markers.push({ time: t, position: "belowBar", shape: "triangleDown", color: color.blue, text: "TRADE", textColor: color.blue });
      }
      v.prevBullRev = bullishReversal;
      v.prevBearRev = bearishReversal;
      v.prevVolFilter = volumeFilter;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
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
var IctRtmPriceActionIndicator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  IctRtmPriceActionIndicator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
