import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/big-trades-whale-detector-by-hk.ts
var defaultInputs = {
  lookback: 5,
  mult: 3,
  // color.new(color.lime, 20) / color.new(color.red, 20) as input defaults (alpha 0.8)
  buyColor: "rgba(0, 230, 118, 0.8)",
  sellColor: "rgba(242, 54, 69, 0.8)"
};
var GROUP = "Big Trade (Whale) Settings";
var inputConfig = [
  { id: "lookback", type: "int", title: "Lookback Period", defval: 5, min: 5, group: GROUP },
  {
    id: "mult",
    type: "float",
    title: "Sensitivity (Sigma)",
    defval: 3,
    min: 1,
    step: 0.1,
    group: GROUP,
    tooltip: "2.0 = Signifikant, 4.0 = Extrem."
  },
  { id: "buyColor", type: "color", title: "Big Buy Color", defval: "rgba(0, 230, 118, 0.8)", group: GROUP },
  { id: "sellColor", type: "color", title: "Big Sell Color", defval: "rgba(242, 54, 69, 0.8)", group: GROUP }
];
var plotConfig = [];
var metadata = {
  title: "Big Trades Whale Detector [Volume Anomalies] By HK",
  shortTitle: "Big Trades Detector",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const sizes = ["small", "normal", "large"];
  const tier = (raw, avg, std) => {
    const t1 = gt(raw, avg + std * cfg.mult);
    const t2 = gt(raw, avg + std * (cfg.mult + 1.5));
    const t3 = gt(raw, avg + std * (cfg.mult + 3));
    return t3 ? 2 : t2 ? 1 : t1 ? 0 : -1;
  };
  return {
    init() {
      const smaBuy = new WindowSma(cfg.lookback);
      const stdBuy = new WindowStdev(cfg.lookback);
      const smaSell = new WindowSma(cfg.lookback);
      const stdSell = new WindowStdev(cfg.lookback);
      const s = {
        smaBuy,
        stdBuy,
        smaSell,
        stdSell,
        markers: [],
        steps: [smaBuy, stdBuy, smaSell, stdSell],
        vars: { smaBuy: NaN, stdBuy: NaN, smaSell: NaN, stdSell: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const { high, low, close, time } = bars[i];
      const volume = bars[i].volume ?? NaN;
      const range = high - low;
      const rawBuy = eq(range, 0) ? 0 : (close - low) / range * volume;
      const rawSell = eq(range, 0) ? 0 : (high - close) / range * volume;
      if (i >= 1) {
        const b = tier(rawBuy, v.smaBuy, v.stdBuy);
        const t = tier(rawSell, v.smaSell, v.stdSell);
        const posBuy = (close + low) / 2;
        const posSell = (close + high) / 2;
        if (b >= 0 && !isNaN(posBuy)) {
          s.markers.push({ time, position: "atPriceMiddle", price: posBuy, shape: "circle", color: cfg.buyColor, size: sizes[b], id: `shape${b}` });
        }
        if (t >= 0 && !isNaN(posSell)) {
          s.markers.push({ time, position: "atPriceMiddle", price: posSell, shape: "circle", color: cfg.sellColor, size: sizes[t], id: `shape${3 + t}` });
        }
      }
      v.smaBuy = s.smaBuy.step(rawBuy) ?? NaN;
      v.stdBuy = s.stdBuy.step(rawBuy) ?? NaN;
      v.smaSell = s.smaSell.step(rawSell) ?? NaN;
      v.stdSell = s.stdSell.step(rawSell) ?? NaN;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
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
var BigTradesWhaleDetector = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  BigTradesWhaleDetector,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
