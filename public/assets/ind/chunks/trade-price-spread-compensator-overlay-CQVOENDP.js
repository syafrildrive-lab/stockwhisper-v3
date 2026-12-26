import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trade-price-spread-compensator-overlay.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  spreadPips: 2,
  anchorMode: "Both",
  decUnit: 1e4
};
var inputConfig = [
  { id: "spreadPips", type: "float", title: "Spread (pips)", defval: 2, step: 0.1 },
  { id: "anchorMode", type: "string", title: "Anchor Mode", defval: "Both", options: ["Ask", "Bid", "Both"] },
  { id: "decUnit", type: "int", title: "Decimal Units", defval: 1e4, min: 1, max: 1e5 }
  // Pine options = [1, 10, 100, 1000, 10000, 100000]
];
var plotConfig = [];
var plotCandleConfig = [
  { id: "ask", title: "Ask Candle" },
  { id: "bid", title: "Bid Candle" }
];
var metadata = {
  title: "Trade Price \u2013 Spread Compensator",
  shortTitle: "Trade Price \u2013 Spread Compensator",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const pipValue = 1 / cfg.decUnit;
  const spread = cfg.spreadPips * pipValue;
  const col = String(color.new(color.orange, 25));
  const showAsk = cfg.anchorMode === "Ask" || cfg.anchorMode === "Both";
  const showBid = cfg.anchorMode === "Bid" || cfg.anchorMode === "Both";
  return {
    init() {
      const s = { ask: [], bid: [], steps: [], vars: {}, lists: [], series: [] };
      if (showAsk)
        s.series.push(s.ask);
      if (showBid)
        s.series.push(s.bid);
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      if (showAsk) {
        s.ask[i] = {
          time: b.time,
          open: b.close,
          high: b.high + spread,
          low: b.low + spread,
          close: b.close + spread,
          color: col,
          wickColor: col,
          borderColor: col
        };
      }
      if (showBid) {
        s.bid[i] = {
          time: b.time,
          open: b.close,
          high: b.high - spread,
          low: b.low - spread,
          close: b.close - spread,
          color: col,
          wickColor: col,
          borderColor: col
        };
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        plotCandles: { ask: s.ask.slice(), bid: s.bid.slice() }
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
var TradePriceSpreadCompensatorOverlay = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  plotCandleConfig
};
export {
  TradePriceSpreadCompensatorOverlay,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
