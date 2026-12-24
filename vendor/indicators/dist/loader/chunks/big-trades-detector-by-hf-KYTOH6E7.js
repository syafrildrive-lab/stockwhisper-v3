import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/big-trades-detector-by-hf.ts
var defaultInputs = {
  btLookback: 2,
  btMult: 3,
  // input.color(color.new(color.lime, 20)) / input.color(color.new(color.red, 20)): alpha 0.8
  btBuyColor: "rgba(0, 230, 118, 0.8)",
  btSellColor: "rgba(242, 54, 69, 0.8)"
};
var inputConfig = [
  { id: "btLookback", type: "int", title: "Lookback Period", defval: 2, min: 2 },
  { id: "btMult", type: "float", title: "Sensitivity (Sigma)", defval: 3, min: 1, step: 0.1 },
  { id: "btBuyColor", type: "color", title: "Big Buy Color", defval: "rgba(0, 230, 118, 0.8)" },
  { id: "btSellColor", type: "color", title: "Big Sell Color", defval: "rgba(242, 54, 69, 0.8)" }
];
var plotConfig = [];
var metadata = {
  title: "Big Trades Detector [Volume Anomalies] By HF",
  shortTitle: "Big Trades Detector",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const m1 = cfg.btMult;
  const m2 = cfg.btMult + 1.5;
  const m3 = cfg.btMult + 3;
  return {
    init() {
      const smaBuyStep = new WindowSma(cfg.btLookback);
      const stdBuyStep = new WindowStdev(cfg.btLookback);
      const smaSellStep = new WindowSma(cfg.btLookback);
      const stdSellStep = new WindowStdev(cfg.btLookback);
      const s = {
        smaBuyStep,
        stdBuyStep,
        smaSellStep,
        stdSellStep,
        smaBuy: [],
        stdBuy: [],
        smaSell: [],
        stdSell: [],
        markers: [],
        steps: [smaBuyStep, stdBuyStep, smaSellStep, stdSellStep],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.smaBuy, s.stdBuy, s.smaSell, s.stdSell];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const vol = b.volume === void 0 || b.volume === null ? NaN : b.volume;
      const rangeSize = b.high - b.low;
      const rawBuy = eq(rangeSize, 0) ? 0 : (b.close - b.low) / rangeSize * vol;
      const rawSell = eq(rangeSize, 0) ? 0 : (b.high - b.close) / rangeSize * vol;
      s.smaBuy[i] = s.smaBuyStep.step(rawBuy);
      s.stdBuy[i] = s.stdBuyStep.step(rawBuy);
      s.smaSell[i] = s.smaSellStep.step(rawSell);
      s.stdSell[i] = s.stdSellStep.step(rawSell);
      if (i < 1)
        return;
      const t = b.time;
      const avgBuy = s.smaBuy[i - 1];
      const sdBuy = s.stdBuy[i - 1];
      const avgSell = s.smaSell[i - 1];
      const sdSell = s.stdSell[i - 1];
      const buy1 = gt(rawBuy, avgBuy + sdBuy * m1);
      const buy2 = gt(rawBuy, avgBuy + sdBuy * m2);
      const buy3 = gt(rawBuy, avgBuy + sdBuy * m3);
      const sell1 = gt(rawSell, avgSell + sdSell * m1);
      const sell2 = gt(rawSell, avgSell + sdSell * m2);
      const sell3 = gt(rawSell, avgSell + sdSell * m3);
      const posBuy = (b.close + b.low) / 2;
      const posSell = (b.close + b.high) / 2;
      const circle = (price, c, size, id) => {
        if (!isNaN(price))
          s.markers.push({ time: t, position: "atPriceMiddle", price, shape: "circle", color: c, size, id });
      };
      if (buy1 && !buy2)
        circle(posBuy, cfg.btBuyColor, "small", "shape0");
      if (buy2 && !buy3)
        circle(posBuy, cfg.btBuyColor, "normal", "shape1");
      if (buy3)
        circle(posBuy, cfg.btBuyColor, "large", "shape2");
      if (sell1 && !sell2)
        circle(posSell, cfg.btSellColor, "small", "shape3");
      if (sell2 && !sell3)
        circle(posSell, cfg.btSellColor, "normal", "shape4");
      if (sell3)
        circle(posSell, cfg.btSellColor, "large", "shape5");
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
var BigTradesDetectorByHf = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  BigTradesDetectorByHf,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
