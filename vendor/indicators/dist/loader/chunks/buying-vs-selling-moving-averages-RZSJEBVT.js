import {
  WindowSma,
  WindowVwma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/buying-vs-selling-moving-averages.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  maType: "EMA",
  buyLength: 14,
  sellLength: 14,
  showDelta: true
};
var inputConfig = [
  { id: "maType", type: "string", title: "MA Type", defval: "EMA", options: ["EMA", "SMA", "WMA", "VWMA", "HMA"] },
  { id: "buyLength", type: "int", title: "Buying Volume MA Length", defval: 14, min: 1 },
  { id: "sellLength", type: "int", title: "Selling Volume MA Length", defval: 14, min: 1 },
  { id: "showDelta", type: "bool", title: "Show Volume Histogram", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Volume Histogram", color: String(color.new(color.teal, 50)), style: "columns" },
  { id: "plot1", title: "Buying Vol MA", color: String(color.new(color.teal, 0)), lineWidth: 2 },
  { id: "plot2", title: "Selling Vol MA", color: String(color.new(color.red, 0)), lineWidth: 2 },
  { id: "plot3", title: "Buying Vol MA (fill)", color: "#2962FF", display: "none" },
  { id: "plot4", title: "Selling Vol MA (fill)", color: "#2962FF", display: "none" }
];
var metadata = {
  title: "Volume Delta MA",
  shortTitle: "Volume Delta MA",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const { maType, buyLength, sellLength, showDelta } = { ...defaultInputs, ...inputs };
  const hmaError = (len) => maType === "HMA" && Math.floor(len / 2) < 1;
  const calcMA = (len) => {
    switch (maType) {
      case "SMA": {
        const m = new WindowSma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, len), commit: () => m.commit() };
      }
      case "VWMA":
        return new WindowVwma(len);
      case "HMA": {
        if (hmaError(len))
          return { step: () => NaN, commit: () => {
          } };
        const m = taStep.hma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      default: {
        const m = taStep.ema(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
    }
  };
  const up = String(color.new(color.teal, 50));
  const down = String(color.new(color.red, 50));
  const fillUp = String(color.new(color.teal, 85));
  const fillDown = String(color.new(color.red, 85));
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const buy = calcMA(buyLength);
      const sell = calcMA(sellLength);
      const s = {
        buy,
        sell,
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        plot4: [],
        fillColors: [],
        steps: [buy, sell],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1, s.plot2, s.plot3, s.plot4, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      if (hmaError(buyLength) || hmaError(sellLength)) {
        throw new Error("Error on bar 0: Invalid value of the 'length' argument (0.0) in the 'wma' function. It must be > 0.");
      }
      const b = bars[i];
      const volume = b.volume ?? NaN;
      const candleRange = b.high - b.low;
      const buyRatio = gt(candleRange, 0) ? (b.close - b.low) / candleRange : 0.5;
      const sellRatio = gt(candleRange, 0) ? (b.high - b.close) / candleRange : 0.5;
      const buyMA = s.buy.step(volume * buyRatio, volume);
      const sellMA = s.sell.step(volume * sellRatio, volume);
      s.plot0[i] = { time: b.time, value: showDelta ? fin(volume) : NaN, color: ge(b.close, b.open) ? up : down };
      s.plot1[i] = { time: b.time, value: fin(buyMA) };
      s.plot2[i] = { time: b.time, value: fin(sellMA) };
      s.plot3[i] = { time: b.time, value: fin(buyMA) };
      s.plot4[i] = { time: b.time, value: fin(sellMA) };
      s.fillColors[i] = gt(buyMA, sellMA) ? fillUp : fillDown;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice(), plot4: s.plot4.slice() },
        hlines: [
          { value: 0, options: { title: "Zero", color: String(color.new(color.gray, 50)), linestyle: "dashed" } }
        ],
        fills: [
          { plot1: "plot3", plot2: "plot4", options: { title: "Dominance Fill" }, colors: s.fillColors.slice() }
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
var BuyingVsSellingMovingAverages = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  BuyingVsSellingMovingAverages,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
